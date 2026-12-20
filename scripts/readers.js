/**
 * Reads 2-bedroom rents from the building sites that put them in the page itself.
 * Each reader takes the page's HTML and returns homes: {min, max, sqft: [], date?, fees?}.
 * date is 'now' or YYYY-MM-DD.
 */
const NAMED = { amp: '&', nbsp: ' ', middot: '·', ndash: '–', mdash: '—', quot: '"', lt: '<', gt: '>' }

/** Visible text, with ' | ' between elements. */
export const pageText = (html) => html
  .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<[^>]+>/g, '\n')
  .replace(/&#(x?)([\da-f]+);/gi, (_, hex, n) => String.fromCodePoint(parseInt(n, hex ? 16 : 10)))
  .replace(/&(\w+);/g, (all, name) => NAMED[name] ?? all)
  .split('\n').map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | ')

const num = (s) => Number(s.replace(/[$,]/g, ''))

function mckinley(html) {
  // Sizes are only on the plan cards; homes name their plan.
  const sizes = {}
  for (const card of pageText(html).split('Schedule Tour')) {
    const sqft = card.match(/\| 2 beds \| [\d.]+ baths? \| ([\d,]+) sqft/)
    if (!sqft) continue
    for (const part of card.split(' | ')) sizes[part.toLowerCase().replace(/^the /, '')] = num(sqft[1])
  }
  return [...html.matchAll(/\{unit:"[^"]*",floorplanName:"([^"]*)",beds:2,rent1:(\d+),rent2:(\d+),status:"([^"]*)"[^}]*?date2:"([\d-]*)"/g)]
    .filter(([, , , , status]) => status.startsWith('Available'))
    .map(([, plan, a, b, status, date]) => {
      const rent = Math.min(a, b)
      return { min: rent, max: rent, sqft: sizes[plan] ? [sizes[plan]] : [], date: status === 'Available Now' ? 'now' : date }
    })
}

const slavik = (html) => [...pageText(html)
  .matchAll(/2 Bedroom[^|]*\| (\$[\d,]+) - (\$[\d,]+) \| ([\d,]+) - ([\d,]+) \|/g)]
  .map(([, min, max, small, large]) => ({ min: num(min), max: num(max), sqft: [num(small), num(large)] }))

const arborLandings = (html) => [...pageText(html)
  .matchAll(/2 Bedrooms · [\d.]+ Baths? · ([\d,]+) sq ft · Starting at (\$[\d,]+)\/month · Available now/g)]
  .map(([, sqft, rent]) => ({ min: num(rent), max: num(rent), sqft: [num(sqft)], date: 'now' }))

const harlan = (html) => [...pageText(html)
  .matchAll(/2 bed \| [\d.]+ bath \| ([\d,]+)(?: - ([\d,]+))? sq\. ft\. \| (\$[\d,.]+)[^|]*\/mo\* \| (?:Only \d+ left! \| )?(\$[\d,]+)(?: - (\$[\d,]+))? Base Rent/g)]
  .map(([, small, large, total, min, max]) => ({
    min: num(min), max: num(max ?? min), sqft: [num(small), num(large ?? small)], fees: Math.round(num(total) - num(min)),
  }))

const READERS = {
  'www.mckinley.com': mckinley,
  'www.slavikmanagement.com': slavik,
  'www.arborlandingsapts.com': arborLandings,
  'livetheharlan.com': harlan,
}
export const readerFor = (url) => READERS[new URL(url).host]

const day = (date, year) => new Date(`${date}T12:00:00Z`)
  .toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(year && { year: 'numeric' }), timeZone: 'UTC' })

function availability(homes, today) {
  const dates = homes.map((h) => (!h.date || h.date <= today ? 'now' : h.date)).sort()
  const last = dates.filter((d) => d !== 'now').at(-1)
  if (!last) return 'Now'
  if (dates.includes('now')) return `Now to ${day(last, true)}`
  return dates[0] === last ? day(last, true) : `${day(dates[0], dates[0].slice(0, 4) !== last.slice(0, 4))} to ${day(last, true)}`
}

/** Listing fields as they stand on the page. Null when no 2-bedroom rents were found. */
export function summarize(homes, today) {
  if (!homes.length) return null
  const result = { rent_min: Math.min(...homes.map((h) => h.min)), rent_max: Math.max(...homes.map((h) => h.max)) }
  const sizes = homes.flatMap((h) => h.sqft)
  if (homes.every((h) => h.sqft.length)) Object.assign(result, { sqft_min: Math.min(...sizes), sqft_max: Math.max(...sizes) })
  if (homes.every((h) => h.date)) result.availability = availability(homes, today)
  if (homes.every((h) => h.fees > 0)) result.required_fees = Math.max(...homes.map((h) => h.fees))
  return result
}

/** Whether robots.txt lets a general bot read a path. The longest matching rule wins; ties allow. */
export function robotsAllow(robots, path) {
  const rules = []
  let agents = []
  let inRules = false
  for (const line of robots.split(/\r?\n/)) {
    const [, key, value] = line.replace(/#.*/, '').match(/^\s*([\w-]+)\s*:\s*(.*?)\s*$/) ?? []
    if (/^user-agent$/i.test(key)) {
      if (inRules) agents = []
      inRules = false
      agents.push(value)
    } else if (/^(dis)?allow$/i.test(key)) {
      inRules = true
      if (value && agents.includes('*')) rules.push({ allow: /^allow$/i.test(key), value })
    }
  }
  const matches = ({ value }) => new RegExp(`^${value.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\$(?!$)/g, '\\$')}`).test(path)
  const [best] = rules.filter(matches).sort((a, b) => b.value.length - a.value.length || b.allow - a.allow)
  return best?.allow ?? true
}
