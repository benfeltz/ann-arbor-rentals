import { expect, test } from 'vitest'
import { pageText, readerFor, robotsAllow, summarize } from '../scripts/readers.js'

const read = (url, html) => summarize(readerFor(url)(html), '2026-12-20')
const unit = (plan, beds, a, b, status, date) => `{unit:"1",floorplanName:"${plan}",beds:${beds},rent1:${a},rent2:${b},status:"${status}",building:"1",date1:"2026-01-01",date2:"${date}",deal:null}`
const mckinley = (...units) => `<p>The Elm</p><p>2 beds</p><p>1 bath</p><p>1,000 sqft</p><a>Schedule Tour</a><p>Oak</p><p>2 beds</p><p>1.5 baths</p><p>1100 sqft</p><a>Schedule Tour</a><script>${units.join(',')}</script>`

test('McKinley: only open 2-bedrooms count, at their lower price', () => {
  expect(read('https://www.mckinley.com/x', mckinley(
    unit('elm', 2, 1899, 1869, 'Available Now', '2026-12-18'), unit('oak', 2, 1649, 1939, 'Available Soon', '2027-02-19'),
    unit('elm', 2, 900, 900, 'Unavailable', ''), unit('elm', 1, 1100, 1100, 'Available Now', '2026-12-18'),
  ))).toEqual({ rent_min: 1649, rent_max: 1869, sqft_min: 1000, sqft_max: 1100, availability: 'Now to Feb 19, 2027' })
})

test('opening dates read naturally', () => {
  const dates = (...ds) => read('https://www.mckinley.com/x', mckinley(...ds.map((d) => unit('elm', 2, 1500, 1500, 'Available Soon', d)))).availability
  expect(dates('2027-01-15')).toBe('Jan 15, 2027')
  expect(dates('2027-01-08', '2027-01-02')).toBe('Jan 2 to Jan 8, 2027')
  expect(dates('2026-12-28', '2027-01-02')).toBe('Dec 28, 2026 to Jan 2, 2027')
})

test('Slavik: 2-bedroom rows only, townhouses included', () => {
  const row = (...cells) => cells.map((c) => `<div>${c}</div>`).join('')
  expect(read('https://www.slavikmanagement.com/x', row('1 Bedroom', '$1300 - $1310', '540 - 540', '1')
    + row('2 Bedroom', '$1500 - $1530', '840 - 840', '1') + row('2 Bedroom Townhouse', '$2100 - $2100', '1100 - 1100', '1.5')))
    .toEqual({ rent_min: 1500, rent_max: 2100, sqft_min: 840, sqft_max: 1100 })
})

test('Arbor Landings: waitlisted plans are left out', () => {
  expect(read('https://www.arborlandingsapts.com/x', '<p>2 Bedrooms &middot; 2 Baths · 1,120 sq ft · Join Waitlist</p><p>2 Bedrooms · 2 Baths · 1,164 sq ft · Starting at $1,839/month · Available now</p>'))
    .toEqual({ rent_min: 1839, rent_max: 1839, sqft_min: 1164, sqft_max: 1164, availability: 'Now' })
})

test('The Harlan: base rents, with fees from the total', () => {
  const plan = (beds, size, total, left, base) => `<p>${beds} bed</p><p>2 bath</p><p>${size} sq. ft.</p><p>${total} /mo*</p>${left}<p>${base} Base Rent</p>`
  expect(read('https://livetheharlan.com/x', plan(2, '1005 - 1006', '$2,982.95 - $3,410.95', '', '$2,883 - $3,311')
    + plan(2, '1087', '$3,084.95', '<p>Only 1 left!</p>', '$2,985') + plan(3, '1248', '$3,488.95', '', '$3,389')))
    .toEqual({ rent_min: 2883, rent_max: 3311, sqft_min: 1005, sqft_max: 1087, required_fees: 100 })
})

test('a page without rents gives nothing, and unknown sites have no reader', () => {
  expect(read('https://www.mckinley.com/x', '<p>Sorry</p>')).toBe(null)
  expect(readerFor('https://www.zillow.com/x')).toBeUndefined()
  expect(pageText('<p>a&nbsp;b</p><style>x</style><p>&#36;1</p>')).toBe('a b | $1')
})

test('robots.txt rules for general bots are respected', () => {
  const robots = 'User-agent: Other\nDisallow: /\n\nUser-agent: *\nDisallow: /private/ # note\nAllow: /private/ok\nDisallow: /*.pdf$\nDisallow:'
  expect(['/', '/private/x', '/private/ok', '/a.pdf', '/a.pdf?x'].map((p) => robotsAllow(robots, p))).toEqual([true, false, true, false, true])
  expect(robotsAllow('User-agent: A\nUser-agent: *\nDisallow: /', '/x')).toBe(false)
  expect(robotsAllow('', '/x')).toBe(true)
})
