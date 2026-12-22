/**
 * Moves overlapping boxes apart. Boxes are {x, y, w, h} by their centers.
 * Returns how far to move each one, as {dx, dy}. The same boxes always give the same answer.
 */
export function spread(boxes, gap = 2) {
  const at = boxes.map((b) => ({ x: b.x, y: b.y }))
  for (let pass = 0; pass < 200; pass++) {
    let moved = false
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const dx = at[j].x - at[i].x
        const dy = at[j].y - at[i].y
        const overX = (boxes[i].w + boxes[j].w) / 2 + gap - Math.abs(dx)
        const overY = (boxes[i].h + boxes[j].h) / 2 + gap - Math.abs(dy)
        if (overX <= 0.01 || overY <= 0.01) continue
        moved = true
        // Push along the shorter way out, half each.
        const [axis, push] = overX < overY ? ['x', (dx < 0 ? -overX : overX) / 2] : ['y', (dy < 0 ? -overY : overY) / 2]
        at[i][axis] -= push
        at[j][axis] += push
      }
    }
    if (!moved) break
  }
  return at.map((p, i) => ({ dx: p.x - boxes[i].x, dy: p.y - boxes[i].y }))
}
