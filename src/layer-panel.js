import { el } from './dom.js'
import { LAYERS } from './layers.js'

/** Checkboxes for every layer, plus a bus line picker. Returns a function that updates the bus lines. */
export function createLayerPanel(box, { on, busLine, onToggle, onBusLine }) {
  const picker = el('select')
  picker.setAttribute('aria-label', 'Show one bus line')
  picker.append(new Option('All lines', ''))
  picker.addEventListener('change', () => onBusLine(picker.value))

  for (const [group, layers] of Map.groupBy(LAYERS, (l) => l.group)) {
    const set = el('fieldset', '', el('legend', '', group))
    for (const l of layers) {
      const check = el('input')
      Object.assign(check, { type: 'checkbox', value: l.id, checked: on.has(l.id) })
      const swatch = el('span', 'swatch')
      swatch.style.background = l.color
      const note = el('span', 'warn')
      const extra = el('div', 'key')
      if (l.key) {
        extra.append(...l.key.map((k) => {
          const dot = el('span', 'swatch')
          dot.style.background = k.color
          return el('div', '', dot, k.label)
        }))
      }
      if (l.id === 'bus-routes') extra.append(picker)
      extra.hidden = !check.checked

      const toggle = async () => {
        extra.hidden = !check.checked
        note.textContent = ''
        try {
          await onToggle(l.id, check.checked)
        } catch (err) {
          console.error(err)
          note.textContent = 'Couldn’t load. Try again.'
          check.checked = false
          extra.hidden = true
          onToggle(l.id, false)
        }
      }
      check.addEventListener('change', toggle)
      if (check.checked) toggle()
      set.append(el('label', '', check, swatch, l.label), note)
      if (extra.childNodes.length) set.append(extra)
    }
    box.append(set)
  }

  return function setBusLines(routes) {
    picker.append(...routes.map((r) => new Option(`${r.line} ${r.name}`, r.line)))
    picker.value = busLine
  }
}
