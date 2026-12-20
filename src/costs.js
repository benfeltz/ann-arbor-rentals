/**
 * Monthly utility amounts for a 2-bedroom apartment, in dollars, from the Michigan State
 * Housing Development Authority's Region D schedule (includes Washtenaw County), effective
 * 2025-12-02. These are averages used for housing vouchers, not a quote for any building.
 */
const ELECTRIC = 51 + 11 // lights and appliances, service charge
const GAS_SERVICE = 15
const COOKING = { gas: 4, electric: 14 }
const HOT_WATER = { gas: 10, electric: 33 }
const HEAT = { gas: 32, electric: 58 }
const WATER_SEWER_TRASH = 49 + 80 + 23

const allGas = ELECTRIC + GAS_SERVICE + COOKING.gas + HOT_WATER.gas + HEAT.gas
const allElectric = ELECTRIC + COOKING.electric + HOT_WATER.electric + HEAT.electric

/**
 * Buildings rarely say which utilities tenants pay, so this is a range. Low: gas and
 * electric only. High: all-electric, plus water, sewer and trash. When heat is included,
 * hot water often is too, so the low end leaves both out.
 */
export const utilities = (l) => l.heat_included
  ? { min: ELECTRIC + COOKING.electric, max: allElectric - HEAT.electric + WATER_SEWER_TRASH }
  : { min: allGas, max: allElectric + WATER_SEWER_TRASH }

/** Lowest rent plus known required fees and utilities, to the nearest $10. */
export function monthlyCost(l) {
  const before = l.rent_min + (l.required_fees ?? 0)
  const u = utilities(l)
  const round = (n) => Math.round(n / 10) * 10
  return { min: round(before + u.min), max: round(before + u.max) }
}
