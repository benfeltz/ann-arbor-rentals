const ROBOTS = ['allowed', 'disallowed', 'none', 'unreadable', 'unchecked']
const RENTS = ['yes', 'no', 'blocked', 'unchecked']
const URLS = ['manager_url', 'site_url', 'floorplans_url']

/** Problems in the company list, as readable strings. Empty when the list is good. */
export function findProblems(companies) {
  const problems = []
  const seen = new Set()
  for (const c of companies) {
    const name = c.property || '(no name)'
    if (!c.property) problems.push('entry without a property name')
    if (seen.has(name)) problems.push(`${name}: listed twice`)
    seen.add(name)
    for (const key of URLS) {
      if (c[key] !== null && !/^https?:\/\/[^\s]+$/.test(c[key])) problems.push(`${name}: bad ${key}`)
    }
    if (typeof c.manager_confirmed !== 'boolean') problems.push(`${name}: bad manager_confirmed`)
    if (!ROBOTS.includes(c.robots)) problems.push(`${name}: bad robots`)
    if (!RENTS.includes(c.rents_in_html)) problems.push(`${name}: bad rents_in_html`)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(c.checked)) problems.push(`${name}: bad checked date`)
  }
  return problems
}

/** Companies whose building, manager or address contains the text, by building name. */
export function searchCompanies(companies, text) {
  const q = text.trim().toLowerCase()
  return companies
    .filter((c) => [c.property, c.manager, c.address].some((v) => v?.toLowerCase().includes(q)))
    .sort((a, b) => a.property.localeCompare(b.property))
}
