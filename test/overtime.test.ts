import { expect } from 'chai'
import { describe, it } from 'mocha'
import { calculateOvertime, classifyWeeklyOvertime } from '../src'

describe('calculateOvertime', () => {
	it('calculates each overtime category using its configured multiplier', () => {
		expect(calculateOvertime(19_064, {
			regular: 1,
			excess: 1,
			holiday: 1,
			night: 1,
			nightOvertime: 1,
		})).to.deep.equal({
			hourlyRate: 100,
			amounts: {
				regular: 135,
				excess: 200,
				holiday: 200,
				night: 115,
				nightOvertime: 150,
			},
			totalOvertimePay: 800,
		})
	})
})

describe('classifyWeeklyOvertime', () => {
	it('returns zero overtime below or at the ordinary weekly hours', () => {
		expect(classifyWeeklyOvertime(43, 44)).to.deep.equal({
			overtime35: 0,
			overtime100: 0,
		})
		expect(classifyWeeklyOvertime(44, 44)).to.deep.equal({
			overtime35: 0,
			overtime100: 0,
		})
	})

	it('classifies hours through 68 weekly hours at 35 percent', () => {
		expect(classifyWeeklyOvertime(50, 44)).to.deep.equal({
			overtime35: 6,
			overtime100: 0,
		})
		expect(classifyWeeklyOvertime(68, 44)).to.deep.equal({
			overtime35: 24,
			overtime100: 0,
		})
	})

	it('classifies only hours above 68 weekly hours at 100 percent', () => {
		expect(classifyWeeklyOvertime(70, 44)).to.deep.equal({
			overtime35: 24,
			overtime100: 2,
		})
	})

	it('reduces weekly classifications to calculate a pay-period total', () => {
		const weeks = [
			{ totalWeeklyHours: 50, ordinaryWeeklyHours: 44 },
			{ totalWeeklyHours: 70, ordinaryWeeklyHours: 44 },
			{ totalWeeklyHours: 42, ordinaryWeeklyHours: 44 },
		]

		const payPeriodHours = weeks.reduce(
			(totals, week) => {
				const classified = classifyWeeklyOvertime(
					week.totalWeeklyHours,
					week.ordinaryWeeklyHours,
				)

				return {
					regular: totals.regular + classified.overtime35,
					excess: totals.excess + classified.overtime100,
				}
			},
			{ regular: 0, excess: 0 },
		)

		expect(payPeriodHours).to.deep.equal({ regular: 30, excess: 2 })
		expect(calculateOvertime(19_064, payPeriodHours).totalOvertimePay).to.equal(4_450)
	})
})
