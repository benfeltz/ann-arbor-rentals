import companies from '../data/companies.json'
import { searchCompanies } from './companies.js'

const list = document.getElementById('companies')
const count = document.getElementById('count')
const search = document.getElementById('search')

function el(tag, className, ...children) {
  const node = document.createElement(tag)
  if (className) node.className = className
  node.append(...children)
  return node
}

function link(href, text) {
  const a = el('a', '', text)
  a.href = href
  a.rel = 'noopener'
  return a
}

function item(c) {
  const links = el('div', 'links')
  if (c.floorplans_url) links.append(link(c.floorplans_url, 'Floor plans and rents'))
  if (c.site_url && c.site_url !== c.floorplans_url) links.append(link(c.site_url, 'Building site'))
  if (c.manager_url && c.manager_url !== c.site_url) links.append(link(c.manager_url, c.manager ?? 'Management company'))
  const missing = c.site_url ? [] : [el('p', 'meta', 'No confirmed building site yet')]
  const about = [c.address, c.manager && `Managed by ${c.manager}${c.manager_confirmed ? '' : ' (unconfirmed)'}`].filter(Boolean).join(' · ')
  return el('li', '', el('h3', '', c.property), el('p', '', about), ...missing, links, el('p', 'meta', `Last checked ${c.checked}`))
}

function render() {
  const found = searchCompanies(companies, search.value)
  count.textContent = `${found.length} of ${companies.length} buildings and companies`
  list.replaceChildren(...found.map(item))
}

search.addEventListener('input', render)
render()
