import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import companies from '../data/companies.json'
import { findProblems, searchCompanies } from '../src/companies.js'

const good = {
  property: 'Elm Court', address: '1 Elm St', manager: 'Acme Homes', manager_url: null, manager_confirmed: true,
  site_url: 'https://example.com', floorplans_url: null, robots: 'allowed', rents_in_html: 'yes', checked: '2026-12-20',
}

test('the published company list has no problems', () => {
  expect(findProblems(companies)).toEqual([])
})

test('every listed building is in the company list', () => {
  const { features } = JSON.parse(readFileSync('data/listings.geojson', 'utf8'))
  const names = new Set(companies.map((c) => c.property))
  expect(features.map((f) => f.properties.name).filter((n) => !names.has(n))).toEqual([])
})

test('problems are reported by name', () => {
  expect(findProblems([good])).toEqual([])
  expect(findProblems([good, good])).toEqual(['Elm Court: listed twice'])
  expect(findProblems([{ ...good, site_url: 'javascript:alert(1)' }])).toEqual(['Elm Court: bad site_url'])
  expect(findProblems([{ ...good, robots: 'maybe', checked: 'today' }])).toHaveLength(2)
})

test('search matches building, manager and address, and sorts by building', () => {
  const ash = { ...good, property: 'Ash Place', manager: null, address: null }
  expect(searchCompanies([good, ash], '').map((c) => c.property)).toEqual(['Ash Place', 'Elm Court'])
  expect(searchCompanies([good, ash], ' ACME ')).toEqual([good])
  expect(searchCompanies([good, ash], '1 elm')).toEqual([good])
})
