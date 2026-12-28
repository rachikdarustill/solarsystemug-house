import { strToU8, zipSync } from 'fflate'
import { L, type State } from './domain.js'
const ns = 'http://schemas.openxmlformats.org'
const rel = ns + '/officeDocument/2006/relationships'
const main = ns + '/spreadsheetml/2006/main'
const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.'
const xml = (s: string) =>
  s
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
export function xlsx(state: State) {
  const sheets = L.sheets(state)
  const files: Record<string, Uint8Array> = {}
  const add = (path: string, data: string) =>
    (files[path] = strToU8('<?xml version="1.0" encoding="UTF-8"?>' + data))
  const relations = (rows: string) =>
    '<Relationships xmlns="' +
    ns +
    '/package/2006/relationships">' +
    rows +
    '</Relationships>'
  add(
    '_rels/.rels',
    relations(
      '<Relationship Id="rId1" Type="' +
        rel +
        '/officeDocument" Target="xl/workbook.xml"/>',
    ),
  )
  add(
    '[Content_Types].xml',
    '<Types xmlns="' +
      ns +
      '/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="' +
      mime +
      'sheet.main+xml"/>' +
      sheets
        .map(
          (_, i) =>
            `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${mime}worksheet+xml"/>`,
        )
        .join('') +
      '</Types>',
  )
  add(
    'xl/workbook.xml',
    `<workbook xmlns="${main}" xmlns:r="${rel}"><sheets>` +
      sheets
        .map(
          (s, i) =>
            `<sheet name="${s.name}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`,
        )
        .join('') +
      '</sheets></workbook>',
  )
  add(
    'xl/_rels/workbook.xml.rels',
    relations(
      sheets
        .map(
          (_, i) =>
            `<Relationship Id="rId${i + 1}" Type="${rel}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`,
        )
        .join(''),
    ),
  )
  sheets.forEach(({ rows }, i) =>
    add(
      `xl/worksheets/sheet${i + 1}.xml`,
      `<worksheet xmlns="${main}"><sheetData>` +
        rows
          .map(
            (row) =>
              '<row>' +
              row
                .map((v) =>
                  typeof v === 'number'
                    ? '<c><v>' + v + '</v></c>'
                    : '<c t="inlineStr"><is><t xml:space="preserve">' +
                      xml(String(v ?? '')) +
                      '</t></is></c>',
                )
                .join('') +
              '</row>',
          )
          .join('') +
        '</sheetData></worksheet>',
    ),
  )
  return Buffer.from(zipSync(files))
}
