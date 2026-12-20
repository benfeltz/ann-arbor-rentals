import { expect, test } from 'vitest'
import { monthlyCost, utilities } from '../src/costs.js'

test('utilities run from gas and electric only to everything', () => {
  expect(utilities({ heat_included: false })).toEqual({ min: 123, max: 319 })
  expect(utilities({ heat_included: true })).toEqual({ min: 76, max: 261 })
})

test('the estimate starts from the lowest rent and adds known fees', () => {
  expect(monthlyCost({ rent_min: 1469, required_fees: null, heat_included: true })).toEqual({ min: 1550, max: 1730 })
  expect(monthlyCost({ rent_min: 2883, required_fees: 100, heat_included: false })).toEqual({ min: 3110, max: 3300 })
})
