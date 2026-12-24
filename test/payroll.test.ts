import { expect } from 'chai'
import { describe, it } from 'mocha'
import { calculateISR, calculateNetSalary, calculateTSS, PayRollError } from '../src'
import type { ISRBracket, TSSOptions } from '../src'

describe('calculateTSS', () => {
	it('calculates employee deductions and employer contributions', () => {
		expect(calculateTSS(100_000)).to.deep.equal({
			employee: { afp: 2_870, sfs: 3_040, total: 5_910 },
			employer: { afp: 7_100, sfs: 7_090, srl: 1_021.81, total: 15_211.81 },
		})
	})

	it('applies the contribution caps to high salaries', () => {
		expect(calculateTSS(1_000_000)).to.deep.equal({
			employee: { afp: 13_330, sfs: 7_059.79, total: 20_389.79 },
			employer: { afp: 32_976.66, sfs: 16_465.11, srl: 1_021.81, total: 50_463.58 },
		})
	})

	it('uses the requested employer risk rate and minimum wage', () => {
		const result = calculateTSS(10_000, {
			minimumWage: 1_000,
			riskLevel: 'High_risk',
		})

		expect(result.employer.srl).to.equal(52)
	})

	it('returns zero contributions for a zero salary', () => {
		expect(calculateTSS(0)).to.deep.equal({
			employee: { afp: 0, sfs: 0, total: 0 },
			employer: { afp: 0, sfs: 0, srl: 0, total: 0 },
		})
	})

	it('rejects negative and non-finite salaries', () => {
		for (const salary of [-1, Number.NaN, Number.POSITIVE_INFINITY]) {
			expect(() => calculateTSS(salary))
				.to.throw(PayRollError)
				.with.property('code', 'PAYROLL_INVALID_AMOUNT')
		}
	})

	it('rejects invalid minimum wages', () => {
		expect(() => calculateTSS(1_000, { minimumWage: -1 }))
			.to.throw(PayRollError)
			.with.property('code', 'PAYROLL_INVALID_OPTION')
	})

	it('rejects a zero minimum wage', () => {
		expect(() => calculateTSS(1_000, { minimumWage: 0 }))
			.to.throw(PayRollError)
			.with.property('code', 'PAYROLL_INVALID_OPTION')
	})

	it('rejects unknown risk levels from untyped callers', () => {
		const options = { riskLevel: 'Extreme_risk' } as unknown as TSSOptions

		expect(() => calculateTSS(1_000, options))
			.to.throw(PayRollError)
			.with.property('code', 'PAYROLL_INVALID_OPTION')
	})

	it('rejects non-object options from untyped callers', () => {
		const options = null as unknown as TSSOptions

		expect(() => calculateTSS(1_000, options))
			.to.throw(PayRollError)
			.with.property('code', 'PAYROLL_INVALID_OPTION')
	})
})

describe('calculateISR', () => {
	it('returns zero below and at the first taxable bracket', () => {
		expect(calculateISR(416_220)).to.equal(0)
		expect(calculateISR(416_220.01)).to.equal(0)
	})

	it('calculates progressive tax in each bracket', () => {
		expect(calculateISR(500_000)).to.equal(12_567)
		expect(calculateISR(700_000)).to.equal(46_350.2)
		expect(calculateISR(900_000)).to.equal(87_995.25)
	})

	it('uses the DGII-published fixed amounts at bracket thresholds', () => {
		expect(calculateISR(624_329.01)).to.equal(31_216.35)
		expect(calculateISR(624_329.02)).to.equal(31_216)
		expect(calculateISR(867_123.01)).to.equal(79_774.8)
		expect(calculateISR(867_123.02)).to.equal(79_776)
	})

	it('supports a custom tax scale', () => {
		expect(calculateISR(20_000, [{ over: 10_000, rate: 0.1, fixed: 500 }])).to.equal(1_500)
	})

	it('rejects empty, unsorted, or invalid custom tax scales', () => {
		const invalidScales: unknown[] = [
			[],
			[
				{ over: 100, rate: 0.1, fixed: 0 },
				{ over: 50, rate: 0.2, fixed: 0 },
			],
			[{ over: 100, rate: 1.1, fixed: 0 }],
		]

		for (const scale of invalidScales) {
			expect(() => calculateISR(1_000, scale as readonly ISRBracket[]))
				.to.throw(PayRollError)
				.with.property('code', 'PAYROLL_INVALID_OPTION')
		}
	})

	it('allows rounded fixed amounts in custom tax scales', () => {
		const scale = [
			{ over: 100, rate: 0.15, fixed: 0 },
			{ over: 200, rate: 0.2, fixed: 15 },
		]

		expect(calculateISR(250, scale)).to.equal(25)
	})

	it('rejects negative or non-finite taxable income', () => {
		for (const income of [-1, Number.NaN, Number.POSITIVE_INFINITY]) {
			expect(() => calculateISR(income))
				.to.throw(PayRollError)
				.with.property('code', 'PAYROLL_INVALID_AMOUNT')
		}
	})
})

describe('calculateNetSalary', () => {
	it('returns a complete monthly breakdown', () => {
		expect(calculateNetSalary(100_000)).to.deep.equal({
			gross: 100_000,
			afp: 2_870,
			sfs: 3_040,
			isr: 12_105.44,
			totalDeductions: 18_015.44,
			net: 81_984.56,
		})
	})

	it('returns the gross salary unchanged when no deductions apply', () => {
		expect(calculateNetSalary(0)).to.deep.equal({
			gross: 0,
			afp: 0,
			sfs: 0,
			isr: 0,
			totalDeductions: 0,
			net: 0,
		})
	})
})
