import { expect, test } from 'vitest'
import { inView, parseShortlist, update } from '../src/shortlist.js'

const listings = [{ name: 'Ash' }, { name: 'Elm' }, { name: 'Oak' }]
const list = { Ash: { mark: 'saved', note: 'called' }, Elm: { mark: 'ruled_out', note: '' } }
const names = (show) => inView(listings, list, show).map((l) => l.name)

test('each view shows the right buildings', () => {
  expect(names('open')).toEqual(['Ash', 'Oak'])
  expect(names('saved')).toEqual(['Ash'])
  expect(names('ruled_out')).toEqual(['Elm'])
})

test('changing a mark keeps the note, and empty entries are dropped', () => {
  expect(update(list, 'Ash', { mark: 'ruled_out' }).Ash).toEqual({ mark: 'ruled_out', note: 'called' })
  expect(update(list, 'Ash', { mark: null }).Ash).toEqual({ mark: null, note: 'called' })
  expect(update(list, 'Elm', { mark: null })).toEqual({ Ash: list.Ash })
  expect(update({}, 'Oak', { note: '  ' })).toEqual({})
  expect(list.Ash.mark).toBe('saved')
})

test('stored text survives a round trip, and bad text is ignored', () => {
  expect(parseShortlist(JSON.stringify(list))).toEqual(list)
  for (const bad of [null, '', '{', '[]', '3', '{"Ash":{"mark":"maybe","note":5}}', '{"Ash":null}']) expect(parseShortlist(bad), bad).toEqual({})
})
