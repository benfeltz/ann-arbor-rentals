/** Plain-language groups for the city's codes, with their map colors. */
export const ZONING_GROUPS = [
  { id: 'houses', label: 'Houses and duplexes', color: '#f2d16b', codes: ['R1A', 'R1B', 'R1C', 'R1D', 'R1E', 'R2A', 'R2B'] },
  { id: 'apartments', label: 'Townhouses, apartments, mobile homes', color: '#e08a3c', codes: ['R3', 'R4A', 'R4B', 'R4C', 'R4D', 'R4E', 'R6'] },
  { id: 'mixed', label: 'Downtown, shops, hotels, mixed use', color: '#d1495b', codes: ['D1', 'D2', 'C1', 'C1A', 'C1A/R', 'C1B', 'C2B', 'C3', 'TC1', 'R5'] },
  { id: 'work', label: 'Offices, research, industry', color: '#7a6fb0', codes: ['O', 'RE', 'ORL', 'M1', 'M1A', 'M2'] },
  { id: 'public', label: 'Public land, farmland, parking', color: '#6fa58a', codes: ['PL', 'AG', 'P'] },
  { id: 'planned', label: 'Planned projects (PUD)', color: '#5aa9c9', codes: ['PUD'] },
  { id: 'township', label: 'Township land or unzoned', color: '#a9a9a9', codes: ['TWP', 'UNZONED'] },
]

export const PATH_GROUPS = [
  { id: 'trail', label: 'Trails and shared-use paths', color: '#2f7d32', codes: ['Trail', 'Shared Use'] },
  { id: 'protected', label: 'Protected or buffered bike lanes', color: '#b3470f', codes: ['Protected Bike', 'Buffered Bike'] },
  { id: 'lane', label: 'Bike lanes', color: '#e58a1f', codes: ['Bike Lane', 'Designated Bike'] },
  { id: 'shared', label: 'Bikes share the road', color: '#8a7a66', codes: ['Suggested Bike', 'Sharrow', 'Advisory Bike'] },
]
