/* Warehouse ledger: immutable journal, integer thousandths, replay validations. */
'use strict';
(function(root){
 const categories=['Солнечные панели','Инверторы','Аккумуляторы','Монтажные профили','Крепёж и фурнитура','Кабельная продукция','Автоматика и защита','Расходные материалы','Прочее'];
 const units=['шт.','м','кг','компл.','упак.'];
 const TYPES={receipt:'Поступление',issue:'Выдача',return:'Возврат',install:'Монтаж',loss:'Списание с объекта',stockloss:'Списание со склада',adjustin:'Излишек при инвентаризации',adjustout:'Недостача при инвентаризации',reverse:'Сторно'};
 const STOCK='stock', EXTERNAL='external';
 const id=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
 const empty=()=>({version:1,items:[],teams:[],projects:[],ops:[]});
 const fail=m=>{throw new Error(m)};
 const str=(v,n=500)=>typeof v==='string'&&v.length<=n;
 const nonempty=(v,n=500)=>str(v,n)&&v.trim().length>0;
 const int=v=>Number.isSafeInteger(v)&&v>=0&&v<=1000000000000;
 const qty=(v,unit)=>{let s=String(v).trim().replace(',','.');if(!/^\d+(\.\d{1,3})?$/.test(s))fail('Введите положительное количество (не более 3 знаков после запятой).');let q=Math.round(Number(s)*1000);if(!int(q)||q<=0)fail('Некорректное количество.');if(['шт.','компл.','упак.'].includes(unit)&&q%1000)fail('Для этой единицы нужны целые количества.');return q};
 const fmt=q=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:3}).format(q/1000);
 const pLoc=p=>'project:'+p, iLoc=p=>'installed:'+p, lossLoc=p=>'loss:'+p;
 const itemOf=(s,i)=>s.items.find(x=>x.id===i);
 const teamOf=(s,i)=>s.teams.find(x=>x.id===i);
 const projectOf=(s,i)=>s.projects.find(x=>x.id===i);
 const locations=(type,p)=>({
  receipt:[EXTERNAL,STOCK],issue:[STOCK,pLoc(p)],return:[pLoc(p),STOCK],install:[pLoc(p),iLoc(p)],loss:[pLoc(p),lossLoc(p)],stockloss:[STOCK,'loss:stock'],adjustin:[EXTERNAL,STOCK],adjustout:[STOCK,'loss:inventory']
 })[type];
 const needsProject=t=>['issue','return','install','loss'].includes(t);
 const reasonNeeded=t=>['loss','stockloss','adjustin','adjustout','reverse'].includes(t);
 const cleanSerials=v=>Array.isArray(v)?v.map(x=>String(x).trim()).filter(Boolean):String(v||'').split(/[\n;,]+/).map(x=>x.trim()).filter(Boolean);
 function replay(s){
  if(!s||s.version!==1||!Array.isArray(s.items)||!Array.isArray(s.teams)||!Array.isArray(s.projects)||!Array.isArray(s.ops))fail('Неподдерживаемый формат базы.');
  let balances=new Map(), serials=new Map(), byOp=new Map(), reversed=new Set();
  for(const [arr,limit] of [[s.items,20000],[s.teams,10000],[s.projects,20000],[s.ops,200000]]){if(arr.length>limit)fail('Слишком большая база.');let ids=new Set();for(const x of arr){if(!x||!nonempty(x.id,100)||!/^[A-Za-z0-9_-]+$/.test(x.id)||ids.has(x.id))fail('Повторяющийся или неверный идентификатор.');ids.add(x.id)}}
  let items=new Map(s.items.map(x=>[x.id,x])), teams=new Map(s.teams.map(x=>[x.id,x])), projects=new Map(s.projects.map(x=>[x.id,x]));
  for(const x of s.items){if(!nonempty(x.name,200)||!nonempty(x.category,100)||!units.includes(x.unit)||!int(x.min)||typeof x.serial!=='boolean'||!str(x.sku||'',100)||!str(x.barcode||'',150)||!str(x.brand||'',100)||!str(x.model||'',100)||!str(x.photo||'',300000))fail('Некорректная карточка товара.');if(x.photo&&!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x.photo))fail('Неверное изображение.');if(x.serial&&x.unit!=='шт.')fail('Серийный учёт возможен только в штуках.');if(['шт.','компл.','упак.'].includes(x.unit)&&x.min%1000)fail('Некорректный минимальный остаток.')}
  let skus=new Set(),barcodes=new Set();for(const x of s.items){let sku=(x.sku||'').toLowerCase(),barcode=x.barcode||'';if(sku&&skus.has(sku))fail('Повторяющийся артикул.');if(barcode&&barcodes.has(barcode))fail('Повторяющийся штрихкод.');if(sku)skus.add(sku);if(barcode)barcodes.add(barcode)}
  for(const x of s.teams)if(!nonempty(x.name,200)||!str(x.contact||'',200))fail('Некорректная бригада.');
  for(const x of s.projects)if(!nonempty(x.name,200)||!teams.has(x.team)||!str(x.address||'',300)||typeof x.closed!=='boolean')fail('Некорректный объект.');
  const key=(i,l)=>i+'\u0000'+l, get=(i,l)=>balances.get(key(i,l))||0;
  const change=(i,l,d)=>{if(l===EXTERNAL)return;let next=get(i,l)+d;if(!int(next))fail(d<0?'Недостаточно оборудования: '+items.get(i).name:'Количество превышает допустимое.');balances.set(key(i,l),next)};
  for(const op of s.ops){
   if(!Object.prototype.hasOwnProperty.call(TYPES,op.type)||!nonempty(op.date,50)||!Number.isFinite(Date.parse(op.date))||!str(op.note||'',1000)||!Array.isArray(op.lines)||!op.lines.length||op.lines.length>300)fail('Некорректная операция.');
   if(reasonNeeded(op.type)&&!nonempty(op.note,1000))fail('Укажите причину операции.');
   let from,to,original;
   if(op.type==='reverse'){original=byOp.get(op.reversalOf);if(!original||original.type==='reverse'||reversed.has(original.id))fail('Эта операция уже отменена или не существует.');if(op.project!==original.project||JSON.stringify(op.lines)!==JSON.stringify(original.lines))fail('Неверные данные сторно.');[to,from]=locations(original.type,original.project);reversed.add(original.id)}
   else{if(needsProject(op.type)&&!projects.has(op.project))fail('Выберите объект.');if(!needsProject(op.type)&&op.project)fail('Для этой операции объект не нужен.');[from,to]=locations(op.type,op.project)}
   let seen=new Set();
   for(const line of op.lines){let item=items.get(line.item);if(!item||!int(line.q)||line.q<=0||seen.has(line.item)||!Array.isArray(line.serials))fail('Некорректная или повторная позиция операции.');seen.add(line.item);
    if(['шт.','компл.','упак.'].includes(item.unit)&&line.q%1000)fail('Для '+item.name+' нужны целые количества.');
    if(item.serial){if(line.q%1000||line.serials.length!==line.q/1000)fail('Укажите серийный номер каждой единицы: '+item.name);let a=new Set();for(const sn of line.serials){if(!nonempty(sn,150)||sn!==sn.trim()||sn.includes('\u0000')||a.has(sn))fail('Некорректные или повторные серийные номера.');a.add(sn);let k=key(item.id,sn),current=serials.get(k);if(from===EXTERNAL){if(current&&current!==EXTERNAL)fail('Серийный номер уже зарегистрирован: '+sn)}else if(current!==from)fail('Серийный номер не находится в месте выдачи: '+sn);serials.set(k,to)}}
    else if(line.serials.length)fail('Серийный учёт не включён.');
    change(line.item,from,-line.q);change(line.item,to,line.q);
   }
   byOp.set(op.id,op);
  }
  for(const p of s.projects)if(p.closed&&s.items.some(i=>get(i.id,pLoc(p.id))>0))fail('Закрытый объект содержит неучтённое оборудование.');
  const serialAt=(i,l)=>[...serials].filter(([k,v])=>k.startsWith(i+'\u0000')&&v===l).map(([k])=>k.split('\u0000')[1]);
  return {get,serialAt,reversed,byOp,balances,serials};
 }
 function clone(s){return JSON.parse(JSON.stringify(s))}
 function addOperation(s,{type,project='',note='',lines,reversalOf=''}){
  let next=clone(s);
  if(type!=='reverse'&&needsProject(type)&&(!projectOf(s,project)||projectOf(s,project).closed))fail('Объект закрыт или не выбран.');
  if(type==='reverse'){let original=s.ops.find(x=>x.id===reversalOf);if(!original)fail('Операция не найдена.');project=original.project;if(project&&projectOf(s,project)?.closed)fail('Сначала откройте объект заново.');lines=clone(original.lines)}
  const op={id:id(),type,project,date:new Date().toISOString(),note:note.trim(),lines:lines.map(l=>({item:l.item,q:l.q,serials:cleanSerials(l.serials)}))};
  if(type==='reverse')op.reversalOf=reversalOf;
  next.ops.push(op);replay(next);return next;
 }
 function saveItem(s,item){let next=clone(s);let old=itemOf(s,item.id);if(old&&s.ops.some(o=>o.lines.some(l=>l.item===item.id))&&(old.unit!==item.unit||old.serial!==item.serial))fail('Единицу и серийный учёт нельзя менять после первой операции.');if(next.items.some(i=>i.id!==item.id&&item.sku&&(i.sku||'').toLowerCase()===item.sku.toLowerCase()))fail('Артикул уже используется.');if(next.items.some(i=>i.id!==item.id&&item.barcode&&i.barcode===item.barcode))fail('Штрихкод уже используется.');if(old)next.items[next.items.findIndex(x=>x.id===item.id)]=item;else next.items.push(item);replay(next);return next}
 function saveTeam(s,team){let next=clone(s),i=next.teams.findIndex(x=>x.id===team.id);if(i>=0)next.teams[i]=team;else next.teams.push(team);replay(next);return next}
 function saveProject(s,p){let next=clone(s),i=next.projects.findIndex(x=>x.id===p.id);if(i>=0){if(s.ops.some(o=>o.project===p.id)&&next.projects[i].team!==p.team)fail('Бригаду нельзя менять после движения оборудования.');next.projects[i]=p}else next.projects.push(p);replay(next);return next}
 function projectTotals(s,p,r=replay(s)){return s.items.map(i=>{let issued=0,returned=0;for(const o of s.ops){if(o.project!==p||r.reversed.has(o.id)||o.type==='reverse')continue;let q=o.lines.find(l=>l.item===i.id)?.q||0;if(o.type==='issue')issued+=q;if(o.type==='return')returned+=q}return {item:i,issued,returned,pending:r.get(i.id,pLoc(p)),installed:r.get(i.id,iLoc(p)),lost:r.get(i.id,lossLoc(p))}}).filter(x=>x.issued||x.returned||x.pending||x.installed||x.lost)}
 function outstanding(s,i,r=replay(s)){return s.projects.reduce((a,p)=>a+r.get(i,pLoc(p.id)),0)}
 function sheets(s){const r=replay(s);return [
  {name:'Склад',rows:[['Категория','Название','Производитель','Модель','Артикул','Штрихкод','Ед.','На складе','На объектах','Мин. остаток','Серийные номера на складе'],...s.items.map(i=>[i.category,i.name,i.brand||'',i.model||'',i.sku||'',i.barcode||'',i.unit,r.get(i.id,STOCK)/1000,outstanding(s,i.id,r)/1000,i.min/1000,r.serialAt(i.id,STOCK).join('; ')])]},
  {name:'Объекты',rows:[['Объект','Бригада','Статус','Позиция','Ед.','Выдано','Возвращено','На объекте','Смонтировано','Списано'],...s.projects.flatMap(p=>projectTotals(s,p.id,r).map(x=>[p.name,teamOf(s,p.team).name,p.closed?'Закрыт':'Открыт',x.item.name,x.item.unit,x.issued/1000,x.returned/1000,x.pending/1000,x.installed/1000,x.lost/1000]))]},
  {name:'Журнал',rows:[['Дата','Операция','Объект','Бригада','Позиция','Ед.','Количество','Серийные номера','Примечание','Статус','ID'],...s.ops.flatMap(o=>o.lines.map(l=>[new Date(o.date).toLocaleString('ru-RU'),TYPES[o.type],projectOf(s,o.project)?.name||'',teamOf(s,projectOf(s,o.project)?.team)?.name||'',itemOf(s,l.item).name,itemOf(s,l.item).unit,l.q/1000,l.serials.join('; '),o.note,r.reversed.has(o.id)?'Сторнировано':'',o.id]))]}
 ]}
 function mergeCatalog(s,catalog,version){
  if(s.catalogVersion===version)return s;
  let next=clone(s);const normalize=v=>String(v||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  let unique=new Map(),names=new Map();for(const c of catalog){let k=normalize(c.model),n=normalize(c.name);if(k)unique.set(k,(unique.get(k)||0)+1);names.set(n,(names.get(n)||0)+1)}
  for(const c of catalog){
   let code=normalize(c.sku),model=normalize(c.model),name=normalize(c.name);
   const same=next.items.some(i=>i.id===c.id||(code&&normalize(i.sku)===code)||(i.unit===c.unit&&i.category===c.category&&((model&&unique.get(model)===1&&normalize(i.model)===model)||((!model||!normalize(i.model))&&names.get(name)===1&&normalize(i.name)===name))));
   if(!same)next.items.push(clone(c));
  }
  next.catalogVersion=version;replay(next);return next;
 }
 const api={categories,units,TYPES,STOCK,EXTERNAL,id,empty,qty,fmt,pLoc,iLoc,locations,needsProject,reasonNeeded,itemOf,teamOf,projectOf,cleanSerials,replay,addOperation,saveItem,saveTeam,saveProject,projectTotals,outstanding,sheets,mergeCatalog};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.L=api;
})(globalThis);
