import {
	COMPANY_RISK_RATES,
	ISR_SCALE_2026,
	ISRBracket,
	TSS_CAP_MULTIPLIERS,
	TSS_MINIMUM_WAGE,
	CompanyRiskLevel,
	getTSSRates
} from '@/constants/payroll.constant'
import { PayRollError } from '@/errors/payroll-error'

export interface TSSOptions {
	/** Salario mínimo cotizable utilizado para los topes. El valor predeterminado es `TSS_MINIMUM_WAGE`. */
	minimumWage?: number
	/** Nivel de riesgo para la contribución de SRL. El valor predeterminado es 'Low_risk'. */
	riskLevel?: CompanyRiskLevel
}

export interface TSSBreakdown {
	/** Withheld from the employee's salary. */
	employee: { afp: number; sfs: number; total: number }
	/** Paid by the employer on top of the salary. */
	employer: { afp: number; sfs: number; srl: number; total: number }
}

export interface NetSalaryOptions extends TSSOptions {
	/** ISR scale to apply. Defaults to `ISR_SCALE_2026`. */
	isrScale?: readonly ISRBracket[]
}

export interface NetSalaryBreakdown {
	gross: number
	afp: number
	sfs: number
	/** Monthly ISR withholding. */
	isr: number
	totalDeductions: number
	net: number
}

function round2(n: number): number {
	return Math.round(n * 100) / 100
}

function assertAmount(value: number, name: string): void {
	if (!Number.isFinite(value) || value < 0)
		throw new PayRollError(
			'PAYROLL_INVALID_AMOUNT',
			`${name} must be a finite, non-negative number.`,
		)
}

function assertOption(value: number, name: string): void {
	if (!Number.isFinite(value) || value <= 0)
		throw new PayRollError(
			'PAYROLL_INVALID_OPTION',
			`${name} must be a finite, positive number.`,
		)
}

function assertTSSOptions(value: unknown): asserts value is TSSOptions {
	if (typeof value !== 'object' || value === null || Array.isArray(value))
		throw new PayRollError(
			'PAYROLL_INVALID_OPTION',
			'options must be an object.',
		)
}

function assertRiskLevel(value: unknown): asserts value is CompanyRiskLevel {
	if (
		typeof value !== 'string'
		|| !Object.prototype.hasOwnProperty.call(COMPANY_RISK_RATES, value)
	)
		throw new PayRollError(
			'PAYROLL_INVALID_OPTION',
			'riskLevel must be Low_risk, Medium_risk, or High_risk.',
		)
}

function isISRBracket(value: unknown): value is ISRBracket {
	if (typeof value !== 'object' || value === null)
		return false
	if (!('over' in value) || !('rate' in value) || !('fixed' in value))
		return false

	return (
		typeof value.over === 'number'
		&& Number.isFinite(value.over)
		&& typeof value.rate === 'number'
		&& Number.isFinite(value.rate)
		&& typeof value.fixed === 'number'
		&& Number.isFinite(value.fixed)
	)
}

function assertISRScale(scale: unknown): asserts scale is readonly ISRBracket[] {
	if (!Array.isArray(scale) || scale.length === 0)
		throw new PayRollError(
			'PAYROLL_INVALID_OPTION',
			'isrScale must be a non-empty array of valid tax brackets.',
		)

	const brackets: unknown[] = scale
	let previousOver = -1

	for (let i = 0; i < brackets.length; i++) {
		const bracket = brackets[i]
		if (
			!isISRBracket(bracket)
			|| bracket.over < 0
			|| bracket.over <= previousOver
			|| bracket.rate < 0
			|| bracket.rate > 1
			|| bracket.fixed < 0
		)
			throw new PayRollError(
				'PAYROLL_INVALID_OPTION',
				'isrScale brackets must have ascending thresholds, rates between 0 and 1, and non-negative fixed amounts.',
			)

		previousOver = bracket.over
	}
}

/**
 * Calcula las cotizaciones mensuales a la TSS (Seguridad Social) para un salario, aplicando los
 * topes de cotización (AFP: 20×, SFS: 10×, SRL: 4× el salario mínimo contributivo).
 * @param monthlySalary {number} salario mensual bruto en DOP
 * @param options {TSSOptions} permite modificar el salario mínimo o la tasa de SRL del empleador
 * @returns {TSSBreakdown} deducciones del empleado y aportes del empleador, redondeados a centavos
 * @throws {PayRollError} si `monthlySalary` o alguna opción es un valor negativo o no finito
 */
export function calculateTSS(monthlySalary: number, config: TSSOptions = {}): TSSBreakdown {
	assertTSSOptions(config)
	const { minimumWage = TSS_MINIMUM_WAGE, riskLevel = 'Low_risk' } = config
	assertAmount(monthlySalary, 'monthlySalary')
	assertOption(minimumWage, 'minimumWage')
	assertRiskLevel(riskLevel)
	const rates = getTSSRates(riskLevel)

	const afpBase = Math.min(monthlySalary, minimumWage * TSS_CAP_MULTIPLIERS.afp)
	const sfsBase = Math.min(monthlySalary, minimumWage * TSS_CAP_MULTIPLIERS.sfs)
	const srlBase = Math.min(monthlySalary, minimumWage * TSS_CAP_MULTIPLIERS.srl)

	const employeeAfp = round2(afpBase * rates.employee.afp)
	const employeeSfs = round2(sfsBase * rates.employee.sfs)
	const employerAfp = round2(afpBase * rates.employer.afp)
	const employerSfs = round2(sfsBase * rates.employer.sfs)
	const employerSrl = round2(srlBase * rates.employer.srl)

	return {
		employee: {
			afp: employeeAfp,
			sfs: employeeSfs,
			total: round2(employeeAfp + employeeSfs),
		},
		employer: {
			afp: employerAfp,
			sfs: employerSfs,
			srl: employerSrl,
			total: round2(employerAfp + employerSfs + employerSrl),
		},
	}
}

/**
 * Calcula el impuesto sobre la renta (ISR) anual correspondiente a una base imponible anual.
 * @param annualTaxableIncome {number} base imponible anual tras las deducciones de la TSS, en DOP
 * @param scale {readonly ISRBracket[]} tramos ordenados según el valor `over`. Por defecto: `ISR_SCALE_2026`.
 * @returns {number} ISR anual redondeado a céntimos (0 si los ingresos están exentos)
 * @throws {PayRollError} si `annualTaxableIncome` es negativo o no es un número finito
 */
export function calculateISR(
	annualTaxableIncome: number,
	scale: readonly ISRBracket[] = ISR_SCALE_2026,
): number {
	assertAmount(annualTaxableIncome, 'annualTaxableIncome')
	assertISRScale(scale)

	for (let i = scale.length - 1; i >= 0; i--) {
		const bracket = scale[i]!
		if (annualTaxableIncome > bracket.over) {
			return round2(bracket.fixed + (annualTaxableIncome - bracket.over) * bracket.rate)
		}
	}
	return 0
}

/**
 * Calcula el salario neto mensual de un empleado: salario bruto menos las contribuciones a la TSS (AFP, SFS) y la retención del ISR.
 * El ISR se calcula sobre el salario anualizado tras deducir la TSS, conforme al método de retención de la DGII.
 * @param monthlySalary {number} salario bruto mensual en DOP
 * @param options {NetSalaryOptions} permite sobrescribir el salario mínimo o la escala del ISR
 * @returns {NetSalaryBreakdown} detalle de cada deducción y el salario neto, redondeado a centavos
 * @throws {PayRollError} si `monthlySalary` o alguna opción es un valor negativo o no finito
 */
export function calculateNetSalary(
	monthlySalary: number,
	options: NetSalaryOptions = {},
): NetSalaryBreakdown {
	const { employee } = calculateTSS(monthlySalary, options)
	const annualTaxable = (monthlySalary - employee.total) * 12
	const isr = round2(calculateISR(annualTaxable, options.isrScale) / 12)
	const totalDeductions = round2(employee.total + isr)

	return {
		gross: monthlySalary,
		afp: employee.afp,
		sfs: employee.sfs,
		isr,
		totalDeductions,
		net: round2(monthlySalary - totalDeductions),
	}
}
