import { facts, rentText } from './describe.js'
import { el, link } from './dom.js'

/** Table rows as [term, one text per building]. Rows nobody has anything for are left out. */
export function compareRows(listings, { today, point, noteOf }) {
  const columns = listings.map((l) => {
    const { rent, cost, warning } = rentText(l, today)
    return [
      ['Rent', [rent, warning].filter(Boolean).join('. ')],
      ['Estimated cost', cost],
      ...facts(l, point),
      ['About', l.notes],
      ['My note', noteOf(l.name)],
    ]
  })
  return (columns[0] ?? [])
    .map(([term], i) => [term, columns.map((c) => c[i][1] || null)])
    .filter(([, texts]) => texts.some(Boolean))
}

export function compareTable(listings, options) {
  const head = el('tr', '', el('td'))
  for (const l of listings) {
    const remove = el('button', '', 'Remove')
    remove.type = 'button'
    remove.setAttribute('aria-label', `Remove from saved: ${l.name}`)
    remove.addEventListener('click', () => options.onRemove(l.name))
    const name = el('th', '', link(l.price_url, l.name), remove)
    name.scope = 'col'
    head.append(name)
  }
  const body = el('tbody')
  for (const [term, texts] of compareRows(listings, options)) {
    const label = el('th', '', term)
    label.scope = 'row'
    body.append(el('tr', '', label, ...texts.map((t) => el('td', '', t ?? '–'))))
  }
  return el('table', '', el('thead', '', head), body)
}
