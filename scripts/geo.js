/** Plain geometry on [lng, lat] points and GeoJSON. Distances are straight-line miles. */
const MILES_PER_DEGREE = 69.09

const polygons = (g) => (g.type === 'MultiPolygon' ? g.coordinates : [g.coordinates])

function inRing([x, y], ring) {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

/** True inside the shape and outside its holes. */
export const contains = (geometry, point) =>
  polygons(geometry).some((rings) => rings.filter((r) => inRing(point, r)).length % 2 === 1)

function toSegment([px, py], a, b) {
  const scale = Math.cos((py * Math.PI) / 180)
  const [ax, ay, bx, by] = [(a[0] - px) * scale, a[1] - py, (b[0] - px) * scale, b[1] - py]
  const [dx, dy] = [bx - ax, by - ay]
  const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(ax + t * dx, ay + t * dy) * MILES_PER_DEGREE
}

export const milesBetween = (a, b) => toSegment(a, b, b)

/** Miles to the nearest edge, or 0 inside. */
export function milesToArea(geometry, point) {
  if (contains(geometry, point)) return 0
  let best = Infinity
  for (const ring of polygons(geometry).flat()) {
    for (let i = 1; i < ring.length; i++) best = Math.min(best, toSegment(point, ring[i - 1], ring[i]))
  }
  return best
}
