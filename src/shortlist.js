/**
 * The private shortlist: {[building]: {mark: 'saved' | 'ruled_out' | null, note: string}}.
 * It lives only in this browser's storage and never goes in the link.
 */
const MARKS = ['saved', 'ruled_out']

/** Reads stored text, dropping anything malformed. */
export function parseShortlist(text) {
  let data
  try {
    data = JSON.parse(text)
  } catch {
    return {}
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return {}
  return Object.entries(data).reduce((list, [name, entry]) => update(list, name, {
    mark: MARKS.includes(entry?.mark) ? entry.mark : null,
    note: typeof entry?.note === 'string' ? entry.note : '',
  }), {})
}

/** A copy with one building changed. Buildings with no mark and no note are dropped. */
export function update(list, name, change) {
  const { [name]: old, ...rest } = list
  const entry = { mark: null, note: '', ...old, ...change }
  return entry.mark || entry.note.trim() ? { ...rest, [name]: entry } : rest
}

/** 'open' is everything not ruled out; 'saved' and 'ruled_out' show just those. */
export const inView = (listings, list, show) => listings.filter((l) => {
  const mark = list[l.name]?.mark ?? null
  return show === 'open' ? mark !== 'ruled_out' : mark === show
})
