import { facts, rentText, summaryLine } from './describe.js'
import { el, link } from './dom.js'
import { miles, tierOf } from './listings.js'

function button(text, label, onClick) {
  const b = el('button', '', text)
  b.type = 'button'
  b.setAttribute('aria-label', label)
  b.addEventListener('click', onClick)
  return b
}

/** A button that sets or clears one mark, 'saved' or 'ruled_out'. */
export function markButton(l, value, { mark, onMark }) {
  const words = { saved: ['☆ Save', '★ Saved'], ruled_out: ['Rule out', 'Put back'] }[value]
  const text = words[mark === value ? 1 : 0]
  const b = button(text, `${text.replace(/^[☆★] /, '')}: ${l.name}`, () => onMark(l.name, mark === value ? null : value))
  b.dataset.action = value
  return b
}

function details(l, { point, ownSite, note, onNote, ...marks }) {
  const list = el('dl')
  for (const [term, text] of facts(l, point)) if (text) list.append(el('dt', '', term), el('dd', '', text))
  const links = el('div', 'links', link(l.price_url, `Price source: ${l.price_source}`))
  if (ownSite && ownSite !== l.price_url) links.append(link(ownSite, 'Building site'))
  const text = el('textarea')
  text.value = note
  text.rows = 2
  text.placeholder = 'Add a private note'
  text.setAttribute('aria-label', `Private note about ${l.name}`)
  text.addEventListener('input', () => onNote(l.name, text.value))
  const box = el('div', 'details', el('p', 'meta', l.address.replace(/, Ann Arbor, MI$/, '')), list)
  if (l.notes) box.append(el('p', '', l.notes))
  if (marks.mark !== 'ruled_out') links.append(markButton(l, 'ruled_out', marks))
  box.append(links, text)
  return box
}

/** A building in a few lines. `open` adds everything else; leave it out for a card that never opens. */
export function card(l, options) {
  const { open, today, point, mark, note, onName } = options
  const name = button(l.name, l.name, () => onName(l.name))
  name.className = 'name'
  if (open !== undefined) name.setAttribute('aria-expanded', String(open))
  const { rent, cost, warning } = rentText(l, today)
  const where = [l.area, point && `${miles(l, point).toFixed(1)} mi from my point`].filter(Boolean).join(' · ')
  const item = el('li', `card tier-${tierOf(l)}`,
    el('div', 'top', el('h2', '', name), markButton(l, mark === 'ruled_out' ? 'ruled_out' : 'saved', options)),
    el('p', '', el('span', 'rent', rent), cost ? el('span', 'estimate', `About ${cost}`) : ''))
  if (warning) item.append(el('p', 'warn', warning))
  item.append(el('p', 'meta', summaryLine(l)), el('p', 'meta', `${where} · Opens: ${l.availability}`))
  if (note && !open) item.append(el('p', 'note', `Note: ${note}`))
  if (open) item.append(details(l, options))
  item.dataset.name = l.name
  return item
}
