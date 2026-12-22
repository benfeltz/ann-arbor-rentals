import { monthlyCost } from './costs.js'
import { miles, priceStatus } from './listings.js'

const LAUNDRY = { yes: 'In unit', no: 'Shared', some: 'In some units', unknown: 'Not listed' }
const number = (n) => n.toLocaleString('en-US')
const range = (min, max, format) => (min === max ? format(min) : `${format(min)} to ${format(max)}`)

export const money = (n) => `$${number(n)}`
export const day = (iso) => new Date(`${iso}T12:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

/** A pin's few characters. An out-of-date rent isn't shown. */
export const pinLabel = (l, today) =>
  priceStatus(l.price_date, today) === 'expired' ? 'Ask' : `$${(l.rent_min / 1000).toFixed(1)}k`

/** The rent as text, with a warning when it's old. */
export function rentText(l, today) {
  const status = priceStatus(l.price_date, today)
  if (status === 'expired') return { rent: 'Rent out of date', cost: null, warning: `Last seen ${day(l.price_date)}. Check with the building.` }
  const cost = monthlyCost(l)
  return {
    rent: range(l.rent_min, l.rent_max, money),
    cost: `${range(cost.min, cost.max, money)} with ${l.required_fees ? 'fees and utilities' : 'utilities'}`,
    warning: status === 'old' ? 'This price is over 30 days old.' : null,
  }
}

/** One line for a closed card. */
export const summaryLine = (l) => [
  l.sqft_min ? `${range(l.sqft_min, l.sqft_max, number)} sq ft` : 'Size not listed',
  { yes: 'Laundry in unit', no: 'Shared laundry', some: 'Laundry in some units', unknown: 'Laundry not listed' }[l.laundry],
].join(' · ')

/** Everything known about a building as [term, text] pairs. Text is null when there's nothing to say. */
export const facts = (l, point) => [
  ['Fees', l.rent_basis === 'total' ? 'Required fees included'
    : l.required_fees ? `Required fees add ${money(l.required_fees)} a month` : 'Base rent; required fees unknown'],
  ['Size', l.sqft_min ? `${range(l.sqft_min, l.sqft_max, number)} sq ft` : 'Not listed'],
  ['Baths', l.baths_min ? range(l.baths_min, l.baths_max, number) : 'Not listed'],
  ['Laundry', LAUNDRY[l.laundry]],
  ['Heat', l.heat_included ? 'Included in rent' : null],
  ['Parking', l.parking],
  ['Available', l.availability],
  ['My point', point ? `${miles(l, point).toFixed(1)} mi` : null],
  ['Area', l.in_city ? l.neighborhood : 'Outside city limits'],
  ['Bus', `${l.bus_stop_mi} mi to ${l.bus_stop}${l.bus_lines.length ? ` · ${l.bus_lines.length === 1 ? 'line' : 'lines'} ${l.bus_lines.join(', ')}` : ''}`],
  ['Park', `${l.park_mi} mi to ${l.park}`],
  ['Shopping', Object.entries(l.shops_mi).map(([shop, mi]) => `${shop} ${mi} mi`).join(' · ')],
  ['Flooding', l.in_floodplain ? 'The pin is in a mapped floodplain' : null],
  ['Offer', l.special],
  ['Price from', `${l.price_source}, ${day(l.price_date)}`],
]
