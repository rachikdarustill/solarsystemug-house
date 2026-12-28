'use strict'
const $ = (s) => document.querySelector(s),
  E = (v) =>
    String(v ?? '').replace(
      /[&<>"']/g,
      (c) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        })[c],
    )
const icons = {
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  warehouse:
    '<path d="M3 21V8l9-5 9 5v13M3 21h18M7 21V11h10v10M7 15h10M7 18h10"/>',
  building:
    '<path d="M4 21V5l10-2v18M14 10h6v11M2 21h20M8 8h2M8 12h2M8 16h2M17 14h1M17 17h1"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5m4-1v5l3 2"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  box: '<path d="m12 3 9 4.5v9L12 21l-9-4.5v-9zM3 7.5l9 4.5 9-4.5M12 12v9M7.5 5.25l9 4.5"/>',
  receipt: '<path d="M3 11v9h18v-9M3 15h5l2 3h4l2-3h5M12 3v11m-4-4 4 4 4-4"/>',
  issue: '<path d="M3 11v9h18v-9M3 15h5l2 3h4l2-3h5M12 14V3m-4 4 4-4 4 4"/>',
  return: '<path d="m9 6-5 5 5 5M4 11h11a5 5 0 0 1 0 10h-3"/>',
  install:
    '<path d="M7 11 3 15l6 6 12-12-6-6-4 4M6 18l2-2M10 14l2-2M14 10l2-2"/>',
  warning: '<path d="M12 3 2 20h20zM12 9v5m0 3h.01"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  scan: '<path d="M3 7V3h4m10 0h4v4M3 17v4h4m10 0h4v-4M7 7v10m3-10v10m4-10v10m3-10v10"/>',
  team: '<circle cx="9" cy="7" r="3"/><path d="M2 21v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6m1 4a5 5 0 0 1 5 5v2"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5"/>',
  edit: '<path d="M4 20h4L21 7l-4-4L4 16zM14 6l4 4"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  panel:
    '<path d="m5 4 14 0 3 13H2zM3 12h18M10 4l-1 13m5-13 1 13M12 17v4m-5 0h10"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>',
  cable: '<path d="M3 8h7a4 4 0 0 1 0 8H8a4 4 0 1 1 0-8m6 4h7m-4-3v6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
  reverse: '<path d="M3 8h12a6 6 0 0 1 0 12H8M3 8l5-5M3 8l5 5"/>',
}
const I = (name, size = '') =>
  '<svg class="icon ' +
  size +
  '" viewBox="0 0 24 24" aria-hidden="true">' +
  (icons[name] || icons.box) +
  '</svg>'
const btn = (label, action, opts = {}) =>
  '<button type="button" class="' +
  (opts.cls || 'primary') +
  '" data-action="' +
  action +
  '"' +
  (opts.id ? ' data-id="' + E(opts.id) + '"' : '') +
  (opts.title ? ' title="' + E(opts.title) + '"' : '') +
  (opts.disabled ? ' disabled' : '') +
  '>' +
  (opts.icon ? I(opts.icon, 'sm') : '') +
  E(label) +
  '</button>'
const iconbtn = (name, action, label, id = '') =>
  '<button type="button" class="iconbtn" data-action="' +
  action +
  '" data-id="' +
  E(id) +
  '" title="' +
  E(label) +
  '" aria-label="' +
  E(label) +
  '">' +
  I(name) +
  '</button>'
const typeIcon = (t) =>
  ({
    receipt: 'receipt',
    issue: 'issue',
    return: 'return',
    install: 'install',
    loss: 'warning',
    stockloss: 'warning',
    adjustin: 'receipt',
    adjustout: 'warning',
    reverse: 'reverse',
  })[t] || 'box'
const tile = (name, style = '') =>
  '<span class="tile-icon ' + style + '">' + I(name) + '</span>'
const itemIcon = (i) =>
  i.category === L.categories[0]
    ? 'panel'
    : i.category === L.categories[1] || i.category === L.categories[2]
      ? 'bolt'
      : i.category === L.categories[5]
        ? 'cable'
        : 'box'
const photo = (i) =>
  '<span class="itemphoto">' +
  (i.photo ? '<img src="' + E(i.photo) + '" alt="">' : I(itemIcon(i), 'lg')) +
  '</span>'

let state = L.empty(),
  R = L.replay(state),
  bootError = ''

let page = 'home',
  detail = '',
  stockSearch = '',
  stockCat = 'Все',
  stockLow = false,
  stockIn = false,
  projectFilter = 'active',
  journalType = 'all',
  journalSearch = '',
  modal = null,
  toastTimer
const dateText = (d) =>
  new Date(d).toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
let revision = '',
  busy = false
async function api(path, body) {
  let res
  try {
    res = await fetch(
      '/api/' + path,
      body
        ? {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-House': '1' },
            body: JSON.stringify(body),
          }
        : {},
    )
  } catch {
    throw Error('Связь прервалась. Перед повтором обновите журнал.')
  }
  const data = await res.json()
  if (res.status === 401 && path !== 'login') {
    loginScreen()
    throw Error('Войдите в систему')
  }
  if (!res.ok) throw Error(data.message)
  return data
}
function load(data) {
  R = L.replay(data.state)
  state = data.state
  revision = data.revision
}
async function persist(kind, value) {
  const data = await api('command', { kind, value, revision })
  load(data)
}
function loginScreen() {
  endDialog()
  state = L.empty()
  R = L.replay(state)
  movementDraft = null
  revision = ''
  $('#app').innerHTML =
    '<main class="login"><form class="card stack" id="login"><img src="logo.png" alt="Солар Системс Юг"><h1>Складской учёт</h1><div class="field"><label for="login-name">Логин</label><input id="login-name" name="login" autocomplete="username" required></div><div class="field"><label for="login-password">Пароль</label><input id="login-password" name="password" type="password" autocomplete="current-password" required></div><div class="error" id="login-error" role="alert" hidden></div><button class="primary wide">Войти</button></form></main>'
  $('#login').onsubmit = async (e) => {
    e.preventDefault()
    const button = e.target.querySelector('button')
    button.disabled = true
    try {
      await api('login', Object.fromEntries(new FormData(e.target)))
      await start()
    } catch (error) {
      const box = $('#login-error')
      if (box) {
        box.hidden = false
        box.textContent = error.message
      }
    } finally {
      button.disabled = false
    }
  }
}
async function start() {
  try {
    if (!(await api('session')).authenticated) return loginScreen()
    load(await api('state'))
    nav('home')
  } catch (error) {
    if (!$('#login')) {
      loginScreen()
      toast(error.message)
    }
  }
}

function toast(message) {
  let t = $('#toast')
  t.textContent = message
  t.className = 'show'
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    t.className = ''
  }, 3800)
}
function nav(p, id = '') {
  if (p !== 'home' && (page !== p || detail !== id))
    history.pushState({ page: p, detail: id }, '')
  page = p
  detail = id
  render()
  window.scrollTo(0, 0)
}
function endDialog() {
  modal = null
  $('#modal-root').innerHTML = ''
  document.body.style.overflow = ''
}
function showDialog(title, body, foot, submit) {
  modal = { title, submit }
  $('#modal-root').innerHTML =
    '<div class="overlay"><section class="dialog" role="dialog" aria-modal="true" aria-label="' +
    E(title) +
    '"><header class="dialog-header"><h2>' +
    E(title) +
    '</h2>' +
    iconbtn('close', 'dismiss', 'Закрыть') +
    '</header><form id="dialog-form" class="dialog-body">' +
    body +
    '<div id="form-error" class="error" hidden></div></form><footer class="dialog-footer">' +
    foot +
    '</footer></section></div>'
  document.body.style.overflow = 'hidden'
}
function showError(e) {
  let el = $('#form-error')
  if (el) {
    el.hidden = false
    el.textContent = e?.message || String(e)
    el.scrollIntoView({ block: 'nearest' })
  } else toast(e?.message || String(e))
}
const formSave = (label = 'Сохранить') =>
  '<button form="dialog-form" class="primary wide" type="submit">' +
  E(label) +
  '</button>' +
  btn('Отмена', 'dismiss', { cls: 'subtle wide' })
const field = (label, name, value = '', opts = {}) =>
  '<div class="field"><label for="f-' +
  name +
  '">' +
  E(label) +
  '</label>' +
  (opts.area
    ? '<textarea id="f-' +
      name +
      '" name="' +
      name +
      '" maxlength="' +
      (opts.max || 1000) +
      '" ' +
      (opts.required ? 'required' : '') +
      ' placeholder="' +
      E(opts.placeholder || '') +
      '">' +
      E(value) +
      '</textarea>'
    : '<input id="f-' +
      name +
      '" name="' +
      name +
      '" value="' +
      E(value) +
      '" type="' +
      (opts.type || 'text') +
      '" ' +
      (opts.inputmode ? 'inputmode="' + opts.inputmode + '"' : '') +
      ' maxlength="' +
      (opts.max || 200) +
      '" ' +
      (opts.required ? 'required' : '') +
      ' placeholder="' +
      E(opts.placeholder || '') +
      '">') +
  (opts.hint ? '<small>' + E(opts.hint) + '</small>' : '') +
  '</div>'
const select = (label, name, options, value = '', required = true) =>
  '<div class="field"><label for="f-' +
  name +
  '">' +
  E(label) +
  '</label><select id="f-' +
  name +
  '" name="' +
  name +
  '" ' +
  (required ? 'required' : '') +
  '>' +
  options
    .map((o) => {
      let a = Array.isArray(o) ? o : [o, o]
      return (
        '<option value="' +
        E(a[0]) +
        '" ' +
        (a[0] === value ? 'selected' : '') +
        '>' +
        E(a[1]) +
        '</option>'
      )
    })
    .join('') +
  '</select></div>'
const empty = (name, title, desc, action, label) =>
  '<div class="empty">' +
  tile(name) +
  '<strong>' +
  E(title) +
  '</strong><p>' +
  E(desc) +
  '</p>' +
  (action ? btn(label, action, { icon: 'plus', cls: 'primary' }) : '') +
  '</div>'
const title = (h, p, action = '') =>
  '<div class="page-title"><div><h1>' +
  E(h) +
  '</h1>' +
  (p ? '<p>' + E(p) + '</p>' : '') +
  '</div>' +
  action +
  '</div>'
const section = (h, more = '') =>
  '<div class="section-head"><h2>' + E(h) + '</h2>' + more + '</div>'
const navitems = [
  ['home', 'Главная', 'home'],
  ['stock', 'Склад', 'warehouse'],
  ['projects', 'Объекты', 'building'],
  ['journal', 'Журнал', 'history'],
  ['more', 'Ещё', 'more'],
]
function render() {
  let current =
    page === 'item'
      ? 'stock'
      : page === 'project'
        ? 'projects'
        : ['teams', 'team'].includes(page)
          ? 'more'
          : page
  let body = bootError
    ? '<div class="error">' +
      E(bootError) +
      '</div>' +
      btn('Восстановить из резервной копии', 'restore', {
        icon: 'upload',
        cls: 'primary wide',
      })
    : (
        {
          home: homePage,
          stock: stockPage,
          item: itemPage,
          projects: projectsPage,
          project: projectPage,
          journal: journalPage,
          more: morePage,
          teams: teamsPage,
          team: teamPage,
        }[page] || homePage
      )()
  $('#app').innerHTML =
    '<div class="app-shell"><header class="topbar"><div class="brand"><img src="logo.png" alt="Солар Системс Юг"><small>Складской учёт</small></div><div class="head-actions">' +
    iconbtn('scan', 'scan-search', 'Сканировать штрихкод') +
    '</div></header><main class="page">' +
    body +
    '</main><nav class="nav" aria-label="Разделы">' +
    navitems
      .map(
        ([p, l, i]) =>
          '<button type="button" data-action="nav" data-id="' +
          p +
          '" class="' +
          (current === p ? 'active' : '') +
          '"><span class="navicon">' +
          I(i) +
          '</span>' +
          l +
          '</button>',
      )
      .join('') +
    '</nav></div>'
}
function quick(t, title, sub, style = '') {
  return (
    '<button class="quick" type="button" data-action="movement" data-id="' +
    t +
    '">' +
    tile(typeIcon(t), style) +
    '<div><strong>' +
    title +
    '</strong><small>' +
    sub +
    '</small></div></button>'
  )
}
function homePage() {
  let open = state.projects.filter((p) => !p.closed).length,
    available = state.items.filter((i) => R.get(i.id, L.STOCK) > 0).length,
    issued = state.items.filter(
      (i) => L.outstanding(state, i.id, R) > 0,
    ).length,
    low = state.items.filter(
      (i) => i.min > 0 && R.get(i.id, L.STOCK) < i.min,
    ).length
  return (
    title(
      'Обзор склада',
      'Контроль оборудования и объектов',
      '<span class="date">' +
        E(
          new Date().toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'long',
          }),
        ) +
        '</span>',
    ) +
    '<div class="hero"><div class="hero-top"><span class="muted">Позиции в наличии</span><span class="status"><span class="dot"></span>' +
    E('Веб-сервис') +
    '</span></div><div class="hero-total">' +
    available +
    '</div><p class="hero-total-label">из ' +
    state.items.length +
    ' позиций каталога</p><div class="hero-foot"><div><strong>' +
    issued +
    '</strong><span>Позиций на объектах</span></div><div><strong>' +
    open +
    '</strong><span>Активных объектов</span></div></div></div><section>' +
    section('Движение оборудования') +
    '<div class="grid2">' +
    quick('receipt', 'Поступление', 'На склад') +
    quick('issue', 'Выдача', 'На объект', 'slate') +
    quick('return', 'Возврат', 'От бригады', 'green') +
    quick('install', 'Монтаж', 'Подтвердить расход', 'slate') +
    '</div></section>' +
    (low
      ? '<button class="card warning" data-action="low-stock">' +
        tile('warning') +
        '<div><strong>Ниже минимального остатка · ' +
        low +
        '</strong><p>Проверьте позиции для пополнения</p></div>' +
        I('chevron') +
        '</button>'
      : '') +
    (!state.ops.length
      ? '<div class="card stack"><h2>Каталог готов</h2><p class="muted">Загружено ' +
        state.items.length +
        ' позиций. Остатки пока нулевые. Внесите фактическое количество на складе первой операцией поступления.</p>' +
        btn('Внести начальный остаток', 'movement', {
          id: 'receipt',
          icon: 'receipt',
          cls: 'primary wide',
        }) +
        '</div>'
      : '') +
    '<section>' +
    section(
      'Последние операции',
      btn('Весь журнал', 'nav', { id: 'journal', cls: 'linkbtn' }),
    ) +
    (state.ops.length
      ? '<div class="list">' +
        [...state.ops].reverse().slice(0, 4).map(opRow).join('') +
        '</div>'
      : empty(
          'history',
          'Движений пока нет',
          'Все поступления, выдачи и возвраты будут отображаться здесь.',
        )) +
    '</section>'
  )
}
function opRow(o) {
  let p = L.projectOf(state, o.project)
  return (
    '<button class="oprow" data-action="op-detail" data-id="' +
    E(o.id) +
    '">' +
    tile(
      typeIcon(o.type),
      o.type === 'return'
        ? 'green'
        : ['issue', 'install'].includes(o.type)
          ? 'slate'
          : '',
    ) +
    '<div><strong>' +
    E(L.TYPES[o.type]) +
    (R.reversed.has(o.id) ? ' · сторно' : '') +
    '</strong><small>' +
    E(p?.name || 'Склад') +
    ' · ' +
    E(dateText(o.date)) +
    '</small></div><span class="opcount">' +
    o.lines.length +
    ' поз.</span>' +
    I('chevron', 'sm') +
    '</button>'
  )
}
function stockPage() {
  return (
    title(
      'Склад',
      'Каталог и фактические остатки',
      btn('Добавить', 'new-item', { icon: 'plus' }),
    ) +
    '<div class="searchbar">' +
    I('search') +
    '<input id="stock-search" placeholder="Название, модель, артикул…" value="' +
    E(stockSearch) +
    '" aria-label="Поиск оборудования"><button type="button" data-action="scan-search" aria-label="Сканировать">' +
    I('scan') +
    '</button></div><div class="chips" id="stock-chips">' +
    [
      'Все',
      ...L.categories,
      ...state.items
        .map((i) => i.category)
        .filter((c) => !L.categories.includes(c))
        .filter((x, i, a) => a.indexOf(x) === i),
    ]
      .map(
        (c) =>
          '<button class="chip ' +
          (stockCat === c && !stockLow && !stockIn ? 'active' : '') +
          '" data-action="stock-category" data-id="' +
          E(c) +
          '">' +
          E(c) +
          '</button>',
      )
      .join('') +
    '<button class="chip ' +
    (stockIn ? 'active' : '') +
    '" data-action="in-stock">В наличии</button><button class="chip ' +
    (stockLow ? 'active' : '') +
    '" data-action="low-stock">Низкий остаток</button></div><div id="stock-list">' +
    stockList() +
    '</div>'
  )
}
function stockList() {
  let q = stockSearch.trim().toLowerCase(),
    items = state.items.filter(
      (i) =>
        (stockCat === 'Все' || i.category === stockCat || stockLow) &&
        (!stockLow || (i.min > 0 && R.get(i.id, L.STOCK) < i.min)) &&
        (!stockIn || R.get(i.id, L.STOCK) > 0) &&
        (!q ||
          [i.name, i.brand, i.model, i.sku, i.barcode, i.category]
            .join(' ')
            .toLowerCase()
            .includes(q) ||
          [...R.serials.keys()].some(
            (k) => k.startsWith(i.id + '\u0000') && k.toLowerCase().includes(q),
          )),
    )
  items.sort((a, b) => a.name.localeCompare(b.name, 'ru'))
  return (
    '<div class="section-head"><small>Найдено: ' +
    items.length +
    '</small>' +
    (stockLow ? '<span class="badge orange">Ниже минимума</span>' : '') +
    '</div>' +
    (items.length
      ? '<div class="list">' +
        items
          .map((i) => {
            let stock = R.get(i.id, L.STOCK),
              out = L.outstanding(state, i.id, R)
            return (
              '<button class="itemrow" data-action="item-detail" data-id="' +
              E(i.id) +
              '">' +
              photo(i) +
              '<div><strong>' +
              E(i.name) +
              '</strong><small>' +
              E(
                [i.brand, i.model, i.sku].filter(Boolean).join(' · ') ||
                  i.category,
              ) +
              '</small>' +
              (out
                ? '<small>На объектах: ' +
                  L.fmt(out) +
                  ' ' +
                  E(i.unit) +
                  '</small>'
                : '') +
              '</div><div class="stock ' +
              (i.min > stock ? 'low' : '') +
              '"><strong>' +
              L.fmt(stock) +
              '</strong><small>' +
              E(i.unit) +
              '</small></div>' +
              I('chevron', 'sm') +
              '</button>'
            )
          })
          .join('') +
        '</div>'
      : empty(
          'box',
          state.items.length ? 'Ничего не найдено' : 'Каталог пуст',
          state.items.length
            ? 'Попробуйте изменить поиск или фильтр.'
            : 'Создайте первую карточку оборудования, а затем внесите остаток.',
          !state.items.length ? 'new-item' : '',
          'Добавить позицию',
        ))
  )
}
function itemPage() {
  let i = L.itemOf(state, detail)
  if (!i) return stockPage()
  let stock = R.get(i.id, L.STOCK),
    out = L.outstanding(state, i.id, R),
    serials = R.serialAt(i.id, L.STOCK)
  let pp = state.projects.filter((p) => R.get(i.id, L.pLoc(p.id)) > 0)
  return (
    '<button class="backbtn" data-action="nav" data-id="stock">' +
    I('back', 'sm') +
    'Склад</button><div class="detail-heading">' +
    photo(i) +
    '<div><h1>' +
    E(i.name) +
    '</h1><p>' +
    E(i.category) +
    '</p></div>' +
    iconbtn('edit', 'edit-item', 'Редактировать', i.id) +
    '</div><div class="grid2"><div class="card"><small>На складе</small><div class="hero-total" style="font-size:32px">' +
    L.fmt(stock) +
    '</div><small>' +
    E(i.unit) +
    '</small></div><div class="card"><small>На объектах</small><div class="hero-total" style="font-size:32px">' +
    L.fmt(out) +
    '</div><small>' +
    E(i.unit) +
    '</small></div></div><div class="grid2">' +
    btn('Поступление', 'item-receipt', { id: i.id, icon: 'receipt' }) +
    btn('Выдача', 'item-issue', { id: i.id, icon: 'issue', cls: 'secondary' }) +
    '</div><div class="card"><h2>Карточка позиции</h2>' +
    [
      ['Производитель', i.brand],
      ['Модель', i.model],
      ['Артикул', i.sku],
      ['Штрихкод', i.barcode],
      ['Мин. остаток', L.fmt(i.min) + ' ' + i.unit],
      ['Серийный учёт', i.serial ? 'Включён' : 'Нет'],
    ]
      .map(
        ([l, v]) =>
          '<div class="kv"><span>' +
          E(l) +
          '</span><strong>' +
          E(v || '—') +
          '</strong></div>',
      )
      .join('') +
    '</div>' +
    (i.serial
      ? '<div class="card"><h2>Серийные номера на складе</h2><p class="muted" style="margin-top:8px;overflow-wrap:anywhere">' +
        (serials.length ? E(serials.join(', ')) : 'Нет') +
        '</p></div>'
      : '') +
    '<section>' +
    section('На объектах') +
    (pp.length
      ? '<div class="list">' +
        pp
          .map(
            (p) =>
              '<button class="oprow" data-action="project-detail" data-id="' +
              E(p.id) +
              '">' +
              tile('building', 'slate') +
              '<div><strong>' +
              E(p.name) +
              '</strong><small>' +
              E(L.teamOf(state, p.team)?.name) +
              '</small></div><span class="opcount">' +
              L.fmt(R.get(i.id, L.pLoc(p.id))) +
              ' ' +
              E(i.unit) +
              '</span>' +
              I('chevron', 'sm') +
              '</button>',
          )
          .join('') +
        '</div>'
      : empty(
          'building',
          'На объектах нет',
          'Оборудование не числится за бригадами.',
        )) +
    '</section><section>' +
    section('История позиции') +
    '<div class="list">' +
    [...state.ops]
      .reverse()
      .filter((o) => o.lines.some((l) => l.item === i.id))
      .slice(0, 10)
      .map(opRow)
      .join('') +
    '</div></section>'
  )
}
function projectsPage() {
  let active = state.projects.filter((p) => !p.closed),
    closed = state.projects.filter((p) => p.closed),
    view =
      projectFilter === 'closed'
        ? closed
        : projectFilter === 'all'
          ? state.projects
          : active
  return (
    title(
      'Объекты',
      'Переданное и использованное оборудование',
      btn('Добавить', 'new-project', { icon: 'plus' }),
    ) +
    '<div class="chips">' +
    [
      ['active', 'Активные · ' + active.length],
      ['closed', 'Закрытые · ' + closed.length],
      ['all', 'Все'],
    ]
      .map(
        ([k, v]) =>
          '<button class="chip ' +
          (projectFilter === k ? 'active' : '') +
          '" data-action="project-filter" data-id="' +
          k +
          '">' +
          E(v) +
          '</button>',
      )
      .join('') +
    '</div>' +
    (view.length
      ? '<div class="list">' +
        view
          .map((p) => {
            let n = L.projectTotals(state, p.id, R).filter(
              (x) => x.pending > 0,
            ).length
            return (
              '<button class="projectrow" data-action="project-detail" data-id="' +
              E(p.id) +
              '">' +
              tile('building', 'slate') +
              '<div><strong>' +
              E(p.name) +
              '</strong><small>' +
              E(L.teamOf(state, p.team)?.name) +
              ' · ' +
              n +
              ' поз. на объекте</small></div><span class="badge ' +
              (p.closed ? 'green' : 'orange') +
              '">' +
              (p.closed ? 'Закрыт' : 'Активен') +
              '</span>' +
              I('chevron', 'sm') +
              '</button>'
            )
          })
          .join('') +
        '</div>'
      : empty(
          'building',
          'Объектов пока нет',
          'Создайте объект и назначьте ответственную бригаду, чтобы учитывать выдачу оборудования.',
          'new-project',
          'Создать объект',
        ))
  )
}
function projectPage() {
  let p = L.projectOf(state, detail)
  if (!p) return projectsPage()
  let rows = L.projectTotals(state, p.id, R),
    pending = rows.filter((x) => x.pending > 0).length
  return (
    '<button class="backbtn" data-action="nav" data-id="projects">' +
    I('back', 'sm') +
    'Объекты</button>' +
    title(
      p.name,
      (p.address ? p.address + ' · ' : '') + L.teamOf(state, p.team).name,
      iconbtn('edit', 'edit-project', 'Редактировать', p.id),
    ) +
    '<div class="card stack"><div class="section-head" style="margin:0"><span class="badge ' +
    (p.closed ? 'green' : 'orange') +
    '">' +
    (p.closed ? 'Закрыт' : 'Активный объект') +
    '</span><small>' +
    pending +
    ' поз. требуют учёта</small></div>' +
    (p.closed
      ? btn('Открыть повторно', 'toggle-project', {
          id: p.id,
          cls: 'secondary wide',
        })
      : '<div class="grid2">' +
        btn('Выдать', 'project-issue', { id: p.id, icon: 'issue' }) +
        btn('Вернуть', 'project-return', {
          id: p.id,
          icon: 'return',
          cls: 'secondary',
        }) +
        btn('Монтаж', 'project-install', {
          id: p.id,
          icon: 'install',
          cls: 'secondary',
        }) +
        btn('Списать', 'project-loss', {
          id: p.id,
          icon: 'warning',
          cls: 'subtle',
        }) +
        '</div>' +
        btn('Закрыть объект', 'toggle-project', {
          id: p.id,
          icon: 'check',
          cls: 'subtle wide',
        }) +
        (pending
          ? '<p class="muted">Перед закрытием подтвердите монтаж, возврат или списание всего выданного оборудования.</p>'
          : '')) +
    '</div><section>' +
    section('Ведомость оборудования') +
    (rows.length
      ? '<div class="list">' +
        rows
          .map(
            (x) =>
              '<div class="card report-line"><h3>' +
              E(x.item.name) +
              ' <small>· ' +
              E(x.item.unit) +
              '</small></h3><div class="report-grid">' +
              [
                ['Выдано', x.issued],
                ['Возвращено', x.returned],
                ['На объекте', x.pending, 'pending'],
                ['Смонтировано', x.installed],
                ['Списано', x.lost],
              ]
                .map(
                  ([l, q, c]) =>
                    '<div class="' +
                    (c || '') +
                    '"><b>' +
                    L.fmt(q) +
                    '</b><small>' +
                    l +
                    '</small></div>',
                )
                .join('') +
              '</div>' +
              (x.item.serial && x.pending
                ? '<small>Серийные номера: ' +
                  E(R.serialAt(x.item.id, L.pLoc(p.id)).join(', ')) +
                  '</small>'
                : '') +
              '</div>',
          )
          .join('') +
        '</div>'
      : empty(
          'box',
          'Оборудование не выдавалось',
          'Все позиции появятся после первой выдачи.',
        )) +
    '</section><section>' +
    section('Движения по объекту') +
    '<div class="list">' +
    [...state.ops]
      .reverse()
      .filter((o) => o.project === p.id)
      .map(opRow)
      .join('') +
    '</div></section>'
  )
}
function journalPage() {
  return (
    title('Журнал', 'Полная история операций') +
    '<div class="searchbar">' +
    I('search') +
    '<input id="journal-search" value="' +
    E(journalSearch) +
    '" placeholder="Объект, позиция, примечание" aria-label="Поиск операций"></div><div class="chips">' +
    [['all', 'Все'], ...Object.entries(L.TYPES)]
      .map(
        ([k, v]) =>
          '<button class="chip ' +
          (journalType === k ? 'active' : '') +
          '" data-action="journal-filter" data-id="' +
          k +
          '">' +
          E(v) +
          '</button>',
      )
      .join('') +
    '</div><div id="journal-list">' +
    journalList() +
    '</div>'
  )
}
function journalList() {
  let q = journalSearch.toLowerCase().trim(),
    rows = [...state.ops]
      .reverse()
      .filter(
        (o) =>
          (journalType === 'all' || o.type === journalType) &&
          (!q ||
            [
              L.TYPES[o.type],
              L.projectOf(state, o.project)?.name,
              o.note,
              ...o.lines.map(
                (l) =>
                  L.itemOf(state, l.item)?.name + ' ' + l.serials.join(' '),
              ),
            ]
              .join(' ')
              .toLowerCase()
              .includes(q)),
      )
  return (
    '<small>Операций: ' +
    rows.length +
    '</small>' +
    (rows.length
      ? '<div class="list" style="margin-top:10px">' +
        rows.map(opRow).join('') +
        '</div>'
      : empty(
          'history',
          'Операций нет',
          'После проведения движения оно появится в этом разделе.',
        ))
  )
}
function menu(name, desc, ico, act, id = '') {
  return (
    '<button class="menurow" data-action="' +
    act +
    '" data-id="' +
    E(id) +
    '">' +
    tile(ico, 'slate') +
    '<div><strong>' +
    E(name) +
    '</strong><small>' +
    E(desc) +
    '</small></div>' +
    I('chevron', 'sm') +
    '</button>'
  )
}
function morePage() {
  return (
    title('Ещё', 'Справочники и данные') +
    '<section>' +
    section('Управление') +
    '<div class="list">' +
    menu('Бригады', state.teams.length + ' записей', 'team', 'nav', 'teams') +
    menu(
      'Инвентаризация',
      'Излишки и недостачи с указанием причины',
      'box',
      'inventory',
    ) +
    menu(
      'Списание со склада',
      'Повреждение, утрата или брак',
      'warning',
      'movement',
      'stockloss',
    ) +
    '</div></section><section>' +
    section('Отчёты и резервные копии') +
    '<div class="list">' +
    menu(
      'Экспорт Excel',
      'Склад, объекты и журнал · XLSX',
      'download',
      'excel',
    ) +
    menu(
      'Резервная копия',
      'Сохранить всю базу и фотографии · JSON',
      'download',
      'backup',
    ) +
    menu(
      'Восстановить из копии',
      'Заменить текущую базу данными из файла',
      'upload',
      'restore',
    ) +
    '</div></section><div class="card logo-card"><img src="logo.png" alt="Солар Системс Юг"><h2>Склад · версия 1.1.0</h2><p>Данные хранятся на сервере. Регулярно сохраняйте резервные копии на другой носитель.</p>' +
    btn('Выйти', 'logout', { cls: 'subtle wide' }) +
    '</div>'
  )
}
function teamsPage() {
  return (
    '<button class="backbtn" data-action="nav" data-id="more">' +
    I('back', 'sm') +
    'Ещё</button>' +
    title(
      'Бригады',
      'Ответственные за выданное оборудование',
      btn('Добавить', 'new-team', { icon: 'plus' }),
    ) +
    (state.teams.length
      ? '<div class="list">' +
        state.teams
          .map((t) => {
            let active = state.projects.filter(
              (p) => p.team === t.id && !p.closed,
            ).length
            return menu(
              t.name,
              [t.contact, active + ' активных объектов']
                .filter(Boolean)
                .join(' · '),
              'team',
              'team-detail',
              t.id,
            )
          })
          .join('') +
        '</div>'
      : empty(
          'team',
          'Бригады не добавлены',
          'Создайте бригаду или ответственного монтажника.',
          'new-team',
          'Добавить бригаду',
        ))
  )
}
/* Dialogs and event routing. State changes are committed only after a full ledger replay. */
let photoValue = '',
  photoBusy = false,
  movementDraft = null,
  afterTeam = ''
function done(message) {
  endDialog()
  render()
  toast(message)
}
function acknowledge(titleText, message, action, label) {
  showDialog(
    titleText,
    '<p>' + E(message) + '</p>',
    btn(label, action, { cls: 'primary wide' }) +
      btn('Отмена', 'dismiss', { cls: 'subtle wide' }),
  )
}
function itemDialog(id = '') {
  const i = L.itemOf(state, id) || {
    id: L.id(),
    name: '',
    category: L.categories[0],
    brand: '',
    model: '',
    sku: '',
    barcode: '',
    unit: 'шт.',
    min: 0,
    serial: false,
    photo: '',
  }
  const existing = !!L.itemOf(state, id),
    used = state.ops.some((o) => o.lines.some((l) => l.item === i.id))
  photoValue = i.photo || ''
  photoBusy = false
  const category =
    '<div class="field"><label for="f-category">Категория</label><input id="f-category" name="category" value="' +
    E(i.category) +
    '" list="category-options" maxlength="100" required><datalist id="category-options">' +
    [...new Set([...L.categories, ...state.items.map((x) => x.category)])]
      .map((x) => '<option value="' + E(x) + '"></option>')
      .join('') +
    '</datalist></div>'
  showDialog(
    existing ? 'Редактировать оборудование' : 'Новое оборудование',
    field('Название *', 'name', i.name, {
      required: true,
      placeholder: 'Например, LONGi Hi-MO X10 650 Вт',
    }) +
      category +
      '<div class="split">' +
      field('Производитель', 'brand', i.brand, { max: 100 }) +
      field('Модель', 'model', i.model, { max: 100 }) +
      '</div>' +
      field('Артикул', 'sku', i.sku, { max: 100 }) +
      '<div class="field"><label for="f-barcode">Штрихкод</label><div class="inline"><input name="barcode" id="f-barcode" maxlength="150" value="' +
      E(i.barcode) +
      '" placeholder="Введите или сканируйте">' +
      iconbtn('scan', 'scan-barcode', 'Сканировать') +
      '</div></div>' +
      '<div class="split">' +
      (used
        ? '<div class="field"><label>Единица измерения</label><input value="' +
          E(i.unit) +
          '" disabled></div>'
        : select('Единица измерения', 'unit', L.units, i.unit)) +
      field('Минимальный остаток', 'min', L.fmt(i.min).replace(/\s/g, ''), {
        inputmode: 'decimal',
        required: true,
        max: 20,
      }) +
      '</div>' +
      '<div class="field"><div class="check"><input id="f-serial" type="checkbox" name="serial" ' +
      (i.serial ? 'checked' : '') +
      (used ? ' disabled' : '') +
      '><label for="f-serial">Учёт по серийным номерам</label></div><small>Для инверторов и других изделий с индивидуальным номером. Одна запись на каждую штуку.</small></div>' +
      '<div class="field"><label for="f-photo">Фотография</label><div class="photo-picker" id="photo-preview">' +
      (photoValue
        ? '<img src="' + E(photoValue) + '" alt="Фото оборудования">'
        : tile('box', 'slate')) +
      '<input id="f-photo" type="file" accept="image/*"></div>' +
      btn('Убрать фото', 'remove-photo', { cls: 'linkbtn' }) +
      '</div>' +
      (used
        ? '<div class="hint">Единица и режим серийного учёта зафиксированы после первой операции.</div>'
        : ''),
    formSave(existing ? 'Сохранить изменения' : 'Создать позицию'),
    async (fd) => {
      if (photoBusy) throw Error('Дождитесь обработки фотографии.')
      let unit = used ? i.unit : fd.get('unit'),
        rawMin = String(fd.get('min') || '0')
          .replace(/\s/g, '')
          .replace(',', '.')
      let min =
        rawMin === '0' || /^0\.0{1,3}$/.test(rawMin) ? 0 : L.qty(rawMin, unit)
      await persist('items', {
        id: i.id,
        name: String(fd.get('name')).trim(),
        category: String(fd.get('category')).trim(),
        brand: String(fd.get('brand')).trim(),
        model: String(fd.get('model')).trim(),
        sku: String(fd.get('sku')).trim(),
        barcode: String(fd.get('barcode')).trim(),
        unit,
        min,
        serial: used ? i.serial : fd.get('serial') === 'on',
        photo: photoValue,
      })
      endDialog()
      nav('item', i.id)
      toast(
        existing
          ? 'Карточка обновлена'
          : 'Оборудование добавлено. Внесите остаток поступлением.',
      )
    },
  )
}
function teamDialog(id = '', fromProject = false) {
  const t = L.teamOf(state, id) || { id: L.id(), name: '', contact: '' },
    existing = !!L.teamOf(state, id)
  showDialog(
    existing ? 'Редактировать бригаду' : 'Новая бригада',
    field('Название / ФИО ответственного *', 'name', t.name, {
      required: true,
      placeholder: 'Бригада № 1 или Иван Иванов',
    }) +
      field('Контакт', 'contact', t.contact, {
        placeholder: 'Телефон или примечание',
      }),
    formSave(existing ? 'Сохранить' : 'Добавить бригаду'),
    async (fd) => {
      await persist('teams', {
        id: t.id,
        name: String(fd.get('name')).trim(),
        contact: String(fd.get('contact')).trim(),
      })
      endDialog()
      if (fromProject) {
        projectDialog('', t.id)
        toast('Бригада добавлена')
      } else {
        nav('team', t.id)
        toast('Бригада сохранена')
      }
    },
  )
}
function projectDialog(id = '', team = '') {
  const p = L.projectOf(state, id) || {
    id: L.id(),
    name: '',
    address: '',
    team: team || state.teams[0]?.id || '',
    closed: false,
  }
  if (!state.teams.length) {
    acknowledge(
      'Сначала создайте бригаду',
      'Объекту нужен ответственный монтажник или бригада.',
      'new-team-project',
      'Добавить бригаду',
    )
    return
  }
  const existing = !!L.projectOf(state, id),
    used = state.ops.some((o) => o.project === p.id)
  showDialog(
    existing ? 'Редактировать объект' : 'Новый объект',
    field('Название объекта *', 'name', p.name, {
      required: true,
      placeholder: 'Например, склад в Динской',
    }) +
      field('Адрес / заказчик', 'address', p.address, {
        max: 300,
        placeholder: 'Необязательно',
      }) +
      (used
        ? '<div class="field"><label>Ответственная бригада</label><input value="' +
          E(L.teamOf(state, p.team).name) +
          '" disabled><small>Бригада зафиксирована после первого движения.</small></div>'
        : select(
            'Ответственная бригада',
            'team',
            state.teams.map((t) => [t.id, t.name]),
            p.team,
          )) +
      (!existing
        ? '<div class="hint">Оборудование, переданное бригаде, будет учитываться отдельно по этому объекту.</div>'
        : ''),
    formSave(existing ? 'Сохранить' : 'Создать объект'),
    async (fd) => {
      await persist('projects', {
        id: p.id,
        name: String(fd.get('name')).trim(),
        address: String(fd.get('address')).trim(),
        team: used ? p.team : fd.get('team'),
        closed: p.closed,
      })
      endDialog()
      nav('project', p.id)
      toast('Объект сохранён')
    },
  )
}
function closeProjectDialog(id) {
  const p = L.projectOf(state, id)
  if (!p) return
  let pending = L.projectTotals(state, id, R).filter((x) => x.pending > 0)
  if (!p.closed && pending.length) {
    showDialog(
      'Нельзя закрыть объект',
      '<div class="hint">Сначала учтите выданное оборудование: оформите монтаж, возврат или списание.</div>' +
        pending
          .map(
            (x) =>
              '<div class="kv"><span>' +
              E(x.item.name) +
              '</span><strong>' +
              L.fmt(x.pending) +
              ' ' +
              E(x.item.unit) +
              '</strong></div>',
          )
          .join(''),
      btn('Вернуться к объекту', 'dismiss', { cls: 'primary wide' }),
    )
    return
  }
  showDialog(
    p.closed ? 'Открыть объект повторно' : 'Закрыть объект',
    '<p>' +
      E(
        p.closed
          ? 'Объект снова станет доступен для движения оборудования.'
          : 'На объекте не осталось неучтённого оборудования. Ведомость и журнал сохранятся.',
      ) +
      '</p>',
    formSave(p.closed ? 'Открыть' : 'Закрыть объект'),
    async () => {
      await persist('projects', { ...p, closed: !p.closed })
      done(p.closed ? 'Объект открыт' : 'Объект закрыт')
    },
  )
}
const instructions = {
  receipt: 'Оборудование будет прибавлено к остаткам склада.',
  issue:
    'Позиции спишутся со склада и закрепятся за выбранным объектом и бригадой.',
  return: 'Возвращённое оборудование увеличит остаток склада.',
  install: 'Подтвердите количество фактически установленного оборудования.',
  loss: 'Укажите утрату, брак или повреждение оборудования на объекте.',
  stockloss: 'Списание уменьшит фактический остаток склада.',
  adjustin: 'Зафиксируйте обнаруженный при пересчёте излишек.',
  adjustout: 'Зафиксируйте обнаруженную при пересчёте недостачу.',
}
function movement(type, project = '', preItem = '') {
  if (!L.TYPES[type] || type === 'reverse') return
  if (!state.items.length) {
    acknowledge(
      'Каталог пуст',
      'Сначала добавьте карточку оборудования.',
      'new-item',
      'Добавить позицию',
    )
    return
  }
  const open = state.projects.filter((p) => !p.closed)
  if (L.needsProject(type) && !open.length) {
    acknowledge(
      'Нет активных объектов',
      'Создайте объект и назначьте ответственную бригаду.',
      'new-project',
      'Создать объект',
    )
    return
  }
  movementDraft = {
    type,
    project: L.needsProject(type)
      ? open.some((p) => p.id === project)
        ? project
        : open[0].id
      : '',
    note: '',
    lines: [{ item: preItem, q: '', serials: '' }],
  }
  const projectField = L.needsProject(type)
    ? select(
        'Объект и бригада',
        'project',
        open.map((p) => [p.id, p.name + ' — ' + L.teamOf(state, p.team).name]),
        movementDraft.project,
      )
    : ''
  showDialog(
    L.TYPES[type],
    '<div class="hint">' +
      E(instructions[type]) +
      '</div>' +
      projectField +
      '<div id="movement-lines" class="stack"></div>' +
      btn('Добавить позицию', 'add-line', {
        icon: 'plus',
        cls: 'secondary wide',
      }) +
      field(L.reasonNeeded(type) ? 'Причина *' : 'Примечание', 'note', '', {
        area: true,
        required: L.reasonNeeded(type),
        placeholder: L.reasonNeeded(type)
          ? 'Объясните причину'
          : 'Накладная, поставщик или комментарий',
      }),
    formSave('Провести операцию'),
    async (fd) => {
      const d = movementDraft
      syncMovement()
      const lines = d.lines.map((l) => {
        const item = L.itemOf(state, l.item)
        if (!item) throw Error('Выберите оборудование в каждой строке.')
        return {
          item: item.id,
          q: L.qty(l.q, item.unit),
          serials: item.serial ? l.serials : '',
        }
      })
      await persist('ops', {
        type: d.type,
        project: d.project,
        note: String(fd.get('note') || ''),
        lines,
      })
      movementDraft = null
      done('Операция проведена')
    },
  )
  renderLines()
}
function availableFor(i) {
  const d = movementDraft
  if (!d) return 0
  let from = L.locations(d.type, d.project)[0]
  return from === L.EXTERNAL ? null : R.get(i.id, from)
}
function syncMovement() {
  if (!movementDraft || !$('#movement-lines')) return
  const d = movementDraft
  d.lines.forEach((line, k) => {
    const a = $('#line-item-' + k),
      q = $('#line-qty-' + k),
      sn = $('#line-sn-' + k)
    if (a) line.item = a.value
    if (q) line.q = q.value
    if (sn) line.serials = sn.value
  })
  if ($('#f-project')) d.project = $('#f-project').value
  d.note = $('#f-note')?.value || ''
}
function renderLines() {
  if (!movementDraft) return
  const d = movementDraft,
    from = L.locations(d.type, d.project)[0]
  $('#movement-lines').innerHTML = d.lines
    .map((line, k) => {
      let i = L.itemOf(state, line.item),
        arr = state.items
          .filter(
            (x) =>
              from === L.EXTERNAL || availableFor(x) > 0 || x.id === line.item,
          )
          .sort((a, b) => a.name.localeCompare(b.name, 'ru')),
        av = i ? availableFor(i) : null
      let sn = i?.serial && from !== L.EXTERNAL ? R.serialAt(i.id, from) : []
      return (
        '<div class="linebox"><div class="section-head" style="margin:0"><strong>Позиция ' +
        (k + 1) +
        '</strong>' +
        (d.lines.length > 1
          ? btn('Удалить', 'remove-line', { id: String(k), cls: 'linkbtn' })
          : '') +
        '</div><div class="field"><label for="line-item-' +
        k +
        '">Оборудование *</label><div class="inline"><select id="line-item-' +
        k +
        '" name="line-item-' +
        k +
        '" required><option value="">Выберите позицию</option>' +
        arr
          .map(
            (x) =>
              '<option value="' +
              E(x.id) +
              '" ' +
              (x.id === line.item ? 'selected' : '') +
              '>' +
              E(
                x.name +
                  (x.sku ? ' · ' + x.sku : '') +
                  (from === L.EXTERNAL
                    ? ''
                    : ' (' + L.fmt(availableFor(x)) + ' ' + x.unit + ')'),
              ) +
              '</option>',
          )
          .join('') +
        '</select>' +
        iconbtn('scan', 'scan-line', 'Подобрать по штрихкоду', String(k)) +
        '</div></div>' +
        '<div class="field"><label for="line-qty-' +
        k +
        '">Количество ' +
        (i ? '· ' + E(i.unit) : '') +
        ' *</label><input id="line-qty-' +
        k +
        '" name="line-qty-' +
        k +
        '" value="' +
        E(line.q) +
        '" required inputmode="decimal" maxlength="20" placeholder="0">' +
        (i && av !== null
          ? '<small class="' +
            (av === 0 ? 'danger-text' : '') +
            '">Доступно: ' +
            L.fmt(av) +
            ' ' +
            E(i.unit) +
            '</small>'
          : '') +
        '</div>' +
        (i?.serial
          ? '<div class="field"><label for="line-sn-' +
            k +
            '">Серийные номера *</label><textarea id="line-sn-' +
            k +
            '" name="line-sn-' +
            k +
            '" required placeholder="По одному номеру в строке">' +
            E(line.serials) +
            '</textarea><small>Количество номеров должно совпадать с количеством единиц.</small><div class="split">' +
            btn('Сканировать', 'scan-serial', {
              id: String(k),
              icon: 'scan',
              cls: 'secondary',
            }) +
            (sn.length
              ? btn('Все доступные', 'all-serials', {
                  id: String(k),
                  cls: 'subtle',
                })
              : '') +
            '</div>' +
            (sn.length
              ? '<small>Доступные номера: ' + E(sn.join(', ')) + '</small>'
              : '') +
            '</div>'
          : '') +
        '</div>'
      )
    })
    .join('')
}
function inventoryDialog() {
  showDialog(
    'Инвентаризация',
    '<p class="muted">Сравните фактическое количество со складским остатком. Проведите только разницу с указанием причины.</p>' +
      btn('Обнаружен излишек', 'movement', {
        id: 'adjustin',
        icon: 'receipt',
        cls: 'secondary wide',
      }) +
      btn('Обнаружена недостача', 'movement', {
        id: 'adjustout',
        icon: 'warning',
        cls: 'danger wide',
      }),
    btn('Закрыть', 'dismiss', { cls: 'subtle wide' }),
  )
}
function opDetail(id) {
  const o = state.ops.find((x) => x.id === id)
  if (!o) return
  const p = L.projectOf(state, o.project)
  showDialog(
    L.TYPES[o.type],
    '<div class="kv"><span>Дата и время</span><strong>' +
      E(new Date(o.date).toLocaleString('ru-RU')) +
      '</strong></div><div class="kv"><span>Объект</span><strong>' +
      E(p?.name || 'Склад') +
      '</strong></div>' +
      (p
        ? '<div class="kv"><span>Бригада</span><strong>' +
          E(L.teamOf(state, p.team).name) +
          '</strong></div>'
        : '') +
      (o.note ? '<div class="hint">' + E(o.note) + '</div>' : '') +
      (R.reversed.has(id)
        ? '<span class="badge red">Операция сторнирована</span>'
        : '') +
      '<section class="stack">' +
      o.lines
        .map((l) => {
          let i = L.itemOf(state, l.item)
          return (
            '<div class="card"><div class="kv"><strong>' +
            E(i.name) +
            '</strong><strong>' +
            L.fmt(l.q) +
            ' ' +
            E(i.unit) +
            '</strong></div>' +
            (l.serials.length
              ? '<p class="muted" style="overflow-wrap:anywhere">' +
                E(l.serials.join(', ')) +
                '</p>'
              : '') +
            '</div>'
          )
        })
        .join('') +
      '</section>',
    (o.type !== 'reverse' && !R.reversed.has(id)
      ? btn('Сторнировать операцию', 'reverse-op', {
          id,
          icon: 'reverse',
          cls: 'danger wide',
        })
      : '') + btn('Закрыть', 'dismiss', { cls: 'secondary wide' }),
  )
}
function reverseDialog(id) {
  showDialog(
    'Сторно операции',
    '<div class="hint">Будет создана отдельная обратная операция. Журнал сохранит исходное движение. Сторно возможно только при наличии соответствующего остатка и серийных номеров.</div>' +
      field('Причина *', 'note', '', { required: true, area: true }),
    formSave('Сторнировать'),
    async (fd) => {
      await persist('ops', {
        type: 'reverse',
        reversalOf: id,
        note: String(fd.get('note') || ''),
      })
      done('Операция сторнирована')
    },
  )
}
async function scan(cb) {
  const manual = () => {
    const v = prompt('Введите штрихкод или серийный номер')
    if (v?.trim()) cb(v.trim())
  }
  if (!window.BarcodeDetector || !navigator.mediaDevices) return manual()
  const dialog = document.createElement('dialog')
  dialog.innerHTML =
    '<video autoplay muted playsinline></video><button class="secondary wide">Ввести вручную</button><button class="subtle wide">Закрыть</button>'
  document.body.append(dialog)
  dialog.showModal()
  let stream,
    manualMode = false,
    result
  const stop = () => stream?.getTracks().forEach((t) => t.stop())
  dialog.onclose = () => {
    stop()
    dialog.remove()
    if (manualMode) manual()
    else if (result) cb(result)
  }
  dialog.querySelector('.secondary').onclick = () => {
    manualMode = true
    dialog.close()
  }
  dialog.querySelector('.subtle').onclick = () => dialog.close()
  try {
    const detector = new BarcodeDetector(),
      video = dialog.querySelector('video')
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } },
    })
    if (!dialog.open) {
      stop()
      return
    }
    video.srcObject = stream
    await video.play()
    while (dialog.open) {
      const [code] = await detector.detect(video)
      if (code?.rawValue) {
        result = code.rawValue
        dialog.close()
        return
      }
      await new Promise((r) => setTimeout(r, 200))
    }
  } catch {
    if (dialog.open) {
      manualMode = true
      dialog.close()
    }
  }
}

window.nativeBackup = function (raw) {
  let candidate, rr
  try {
    candidate = JSON.parse(raw)
    rr = L.replay(candidate)
    if (JSON.stringify(candidate).length > 48000000)
      throw Error('Слишком большая база.')
  } catch (e) {
    toast('Копия не прошла проверку: ' + e.message)
    return
  }
  showDialog(
    'Восстановить базу?',
    '<div class="hint">Текущие данные будут полностью заменены. Перед восстановлением сохраните отдельную копию текущей базы.</div><p>В файле: ' +
      candidate.items.length +
      ' позиций, ' +
      candidate.projects.length +
      ' объектов, ' +
      candidate.ops.length +
      ' операций.</p>',
    formSave('Заменить текущую базу'),
    async () => {
      await persist('restore', candidate)
      endDialog()
      nav('home')
      toast('База восстановлена')
    },
  )
}
function localDownload(name, type, data) {
  let a = document.createElement('a'),
    url = URL.createObjectURL(new Blob([data], { type }))
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
function exportBackup() {
  localDownload(
    'Солар_Системс_резервная_копия.json',
    'application/json',
    JSON.stringify(state),
  )
}
function exportExcel() {
  location.assign('/api/report')
}
async function pickPhoto(file) {
  if (!file) return
  photoBusy = true
  try {
    if (file.size > 25000000) throw Error('Выберите изображение меньше 25 МБ.')
    let url = URL.createObjectURL(file),
      img = new Image()
    try {
      await new Promise((resolve, reject) => {
        img.onload = resolve
        img.onerror = () => reject(Error('Не удалось открыть изображение.'))
        img.src = url
      })
      let ratio = Math.min(1, 640 / Math.max(img.width, img.height)),
        cv = document.createElement('canvas')
      cv.width = Math.max(1, Math.round(img.width * ratio))
      cv.height = Math.max(1, Math.round(img.height * ratio))
      let ctx = cv.getContext('2d')
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, cv.width, cv.height)
      ctx.drawImage(img, 0, 0, cv.width, cv.height)
      photoValue = cv.toDataURL('image/jpeg', 0.78)
      if (photoValue.length > 300000)
        photoValue = cv.toDataURL('image/jpeg', 0.5)
      if (photoValue.length > 300000) throw Error('Фотография слишком большая.')
      let preview = $('#photo-preview')
      if (preview)
        preview.firstElementChild.outerHTML =
          '<img src="' + E(photoValue) + '" alt="Фото оборудования">'
    } finally {
      URL.revokeObjectURL(url)
    }
  } catch (e) {
    showError(e)
  } finally {
    photoBusy = false
  }
}
function scanSearch() {
  scan((value) => {
    stockSearch = value
    stockCat = 'Все'
    stockLow = false
    stockIn = false
    endDialog()
    nav('stock')
    let match = state.items.find((i) => i.barcode === value || i.sku === value)
    if (match) nav('item', match.id)
  })
}
function handle(action, id) {
  switch (action) {
    case 'nav':
      endDialog()
      nav(id)
      break
    case 'dismiss':
      endDialog()
      movementDraft = null
      break
    case 'new-item':
      itemDialog()
      break
    case 'edit-item':
      itemDialog(id)
      break
    case 'new-team':
      teamDialog()
      break
    case 'new-team-project':
      teamDialog('', true)
      break
    case 'edit-team':
      teamDialog(id)
      break
    case 'team-detail':
      nav('team', id)
      break
    case 'new-project':
      projectDialog()
      break
    case 'edit-project':
      projectDialog(id)
      break
    case 'toggle-project':
      closeProjectDialog(id)
      break
    case 'item-detail':
      nav('item', id)
      break
    case 'project-detail':
      nav('project', id)
      break
    case 'stock-category':
      stockCat = id
      stockLow = false
      stockIn = false
      render()
      break
    case 'in-stock':
      stockIn = !stockIn
      stockLow = false
      stockCat = 'Все'
      render()
      break
    case 'low-stock':
      stockLow = !stockLow || page !== 'stock'
      stockIn = false
      stockCat = 'Все'
      nav('stock')
      break
    case 'project-filter':
      projectFilter = id
      render()
      break
    case 'journal-filter':
      journalType = id
      render()
      break
    case 'movement':
      movement(id)
      break
    case 'item-receipt':
      movement('receipt', '', id)
      break
    case 'item-issue':
      movement('issue', '', id)
      break
    case 'project-issue':
      movement('issue', id)
      break
    case 'project-return':
      movement('return', id)
      break
    case 'project-install':
      movement('install', id)
      break
    case 'project-loss':
      movement('loss', id)
      break
    case 'inventory':
      inventoryDialog()
      break
    case 'add-line':
      syncMovement()
      if (movementDraft.lines.length >= 300) {
        toast('Не более 300 позиций за одну операцию.')
        break
      }
      movementDraft.lines.push({ item: '', q: '', serials: '' })
      renderLines()
      break
    case 'remove-line':
      syncMovement()
      movementDraft.lines.splice(Number(id), 1)
      renderLines()
      break
    case 'scan-search':
      scanSearch()
      break
    case 'scan-barcode':
      scan((value) => {
        if ($('#f-barcode')) $('#f-barcode').value = value
      })
      break
    case 'scan-line':
      scan((value) => {
        syncMovement()
        let i = state.items.find((x) => x.barcode === value || x.sku === value)
        if (!i) {
          toast('Оборудование не найдено по коду ' + value)
          return
        }
        movementDraft.lines[Number(id)] = { item: i.id, q: '', serials: '' }
        renderLines()
      })
      break
    case 'scan-serial':
      scan((value) => {
        syncMovement()
        let l = movementDraft.lines[Number(id)]
        l.serials = [...new Set([...L.cleanSerials(l.serials), value])].join(
          '\n',
        )
        l.q = String(L.cleanSerials(l.serials).length)
        renderLines()
      })
      break
    case 'all-serials':
      syncMovement()
      {
        let l = movementDraft.lines[Number(id)],
          sn = R.serialAt(
            l.item,
            L.locations(movementDraft.type, movementDraft.project)[0],
          )
        l.serials = sn.join('\n')
        l.q = String(sn.length)
        renderLines()
      }
      break
    case 'remove-photo':
      photoValue = ''
      if ($('#photo-preview'))
        $('#photo-preview').firstElementChild.outerHTML = tile('box', 'slate')
      if ($('#f-photo')) $('#f-photo').value = ''
      break
    case 'op-detail':
      opDetail(id)
      break
    case 'reverse-op':
      reverseDialog(id)
      break
    case 'backup':
      exportBackup()
      break
    case 'excel':
      exportExcel()
      break
    case 'restore':
      $('#browser-import').click()
      break
    case 'logout':
      api('logout', {})
        .then(() => location.reload())
        .catch(showError)
      break
  }
}
document.addEventListener('click', (e) => {
  let target = e.target.closest('[data-action]')
  if (!target || target.disabled) return
  e.preventDefault()
  try {
    handle(target.dataset.action, target.dataset.id || '')
  } catch (error) {
    showError(error)
  }
})
document.addEventListener('submit', async (e) => {
  if (e.target.id !== 'dialog-form') return
  e.preventDefault()
  if (!modal?.submit || busy) return
  busy = true
  const el = $('#modal-root')
  el.inert = true
  try {
    await modal.submit(new FormData(e.target))
  } catch (error) {
    showError(error)
  } finally {
    el.inert = false
    busy = false
  }
})
document.addEventListener('input', (e) => {
  if (e.target.id === 'stock-search') {
    stockSearch = e.target.value
    $('#stock-list').innerHTML = stockList()
  } else if (e.target.id === 'journal-search') {
    journalSearch = e.target.value
    $('#journal-list').innerHTML = journalList()
  }
})
document.addEventListener('change', (e) => {
  if (e.target.id === 'f-photo') pickPhoto(e.target.files?.[0])
  else if (e.target.id === 'browser-import') {
    let file = e.target.files?.[0]
    if (file) {
      file
        .text()
        .then(window.nativeBackup)
        .catch((err) => toast(err.message))
      e.target.value = ''
    }
  } else if (e.target.id === 'f-project' && movementDraft) {
    syncMovement()
    renderLines()
  } else if (e.target.id.startsWith('line-item-') && movementDraft) {
    let k = Number(e.target.id.split('-').at(-1))
    syncMovement()
    movementDraft.lines[k].serials = ''
    renderLines()
  } else if (e.target.id === 'f-serial' && e.target.checked && $('#f-unit'))
    $('#f-unit').value = 'шт.'
})
window.nativeBack = function () {
  if (modal) {
    endDialog()
    movementDraft = null
    return true
  }
  if (page === 'item') {
    nav('stock')
    return true
  }
  if (page === 'project') {
    nav('projects')
    return true
  }
  if (page === 'team') {
    nav('teams')
    return true
  }
  if (page === 'teams') {
    nav('more')
    return true
  }
  if (page !== 'home') {
    nav('home')
    return true
  }
  return false
}

function teamPage() {
  const t = L.teamOf(state, detail)
  if (!t) return teamsPage()
  const projects = state.projects.filter((p) => p.team === t.id),
    totals = new Map()
  for (const p of projects)
    for (const row of L.projectTotals(state, p.id, R)) {
      const old = totals.get(row.item.id) || {
        item: row.item,
        issued: 0,
        returned: 0,
        pending: 0,
        installed: 0,
        lost: 0,
      }
      for (const k of ['issued', 'returned', 'pending', 'installed', 'lost'])
        old[k] += row[k]
      totals.set(row.item.id, old)
    }
  return (
    '<button class="backbtn" data-action="nav" data-id="teams">' +
    I('back', 'sm') +
    'Бригады</button>' +
    title(
      t.name,
      t.contact || 'Ответственная бригада',
      iconbtn('edit', 'edit-team', 'Редактировать', t.id),
    ) +
    '<div class="grid2"><div class="card"><small>Активных объектов</small><div class="hero-total" style="font-size:32px">' +
    projects.filter((p) => !p.closed).length +
    '</div></div><div class="card"><small>Позиций у бригады</small><div class="hero-total" style="font-size:32px">' +
    [...totals.values()].filter((x) => x.pending > 0).length +
    '</div></div></div><section>' +
    section('Оборудование по всем объектам') +
    (totals.size
      ? '<div class="list">' +
        [...totals.values()]
          .map(
            (x) =>
              '<div class="card report-line"><h3>' +
              E(x.item.name) +
              ' <small>· ' +
              E(x.item.unit) +
              '</small></h3><div class="report-grid">' +
              [
                ['Выдано', x.issued],
                ['Возвращено', x.returned],
                ['У бригады', x.pending, 'pending'],
                ['Смонтировано', x.installed],
                ['Списано', x.lost],
              ]
                .map(
                  ([l, q, c]) =>
                    '<div class="' +
                    (c || '') +
                    '"><b>' +
                    L.fmt(q) +
                    '</b><small>' +
                    l +
                    '</small></div>',
                )
                .join('') +
              '</div></div>',
          )
          .join('') +
        '</div>'
      : empty(
          'box',
          'Оборудование не выдавалось',
          'После выдачи появится сводная ведомость.',
        )) +
    '</section><section>' +
    section('Объекты бригады') +
    (projects.length
      ? '<div class="list">' +
        projects
          .map((p) =>
            menu(
              p.name,
              p.closed ? 'Закрыт' : 'Активен',
              'building',
              'project-detail',
              p.id,
            ),
          )
          .join('') +
        '</div>'
      : empty(
          'building',
          'Нет объектов',
          'Назначьте эту бригаду при создании объекта.',
        )) +
    '</section>'
  )
}
window.addEventListener('popstate', (e) => {
  if (!revision) return
  endDialog()
  movementDraft = null
  page = e.state?.page || 'home'
  detail = e.state?.detail || ''
  render()
})
start()
