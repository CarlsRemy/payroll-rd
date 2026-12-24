/**
 * Salario mínimo cotizable que utiliza la TSS para calcular los topes de cotización:
 * RD$23,223.00, vigente a partir del 01/02/2026 (Resolución TSS 01-2025). Proporcione el parámetro `minimumWage` para sobrescribir este valor cuando cambie.
 */
export const TSS_MINIMUM_WAGE = 23_223

export const COMPANY_RISK_RATES = {
	Low_risk: 0.011,
	Medium_risk: 0.012,
	High_risk: 0.013
} as const

export type CompanyRiskLevel = keyof typeof COMPANY_RISK_RATES 

export interface TSSRates {
	readonly employee: {  readonly afp: number; readonly sfs: number }
	readonly employer: { readonly afp: number; readonly sfs: number; readonly srl: number }
}

export function getTSSRates(riskLevel: CompanyRiskLevel = 'Low_risk'): TSSRates {
	return {
		employee: { afp: 0.0287, sfs: 0.0304 },
		employer: {
			afp: 0.071,
			sfs: 0.0709,
			srl: COMPANY_RISK_RATES[riskLevel],
		},
	}
}

/**
 * * Tasas de cotización a la TSS conforme a la Ley 87-01. AFP = pensiones (SVDS), SFS = salud, SRL = riesgos laborales.
 * La tasa de SRL a cargo del empleador depende de la clase de riesgo de la empresa (1,10 %–1,30 %); el 1,10 % es la tasa por defecto.
 */
export const TSS_RATES: TSSRates = {
	employee: { afp: 0.0287, sfs: 0.0304 },
	employer: { afp: 0.071, sfs: 0.0709, srl: COMPANY_RISK_RATES.Low_risk },
}

/** Salario Mensual Por cada Tope de Contribución `TSS_MINIMUM_WAGE`. */
export const TSS_CAP_MULTIPLIERS: { afp: number; sfs: number; srl: number } = {
	afp: 20,
	sfs: 10,
	srl: 4,
}

export interface ISRBracket {
	/** Ingreso anual sujeto a impuestos a partir del cual se aplica este tramo. */
	over: number
	/** Tasa marginal aplicada al ingreso por encima de `over`. */
	rate: number
	/** Monto fijo adeudado por los tramos inferiores a este. */
	fixed: number
}

/**
 * Impuesto sobre la renta (ISR) para individuos asalariados.
 * Escala 2026 publicada por la DGII: https://dgii.gov.do/cicloContribuyente/obligacionesTributarias/principalesImpuestos/Paginas/ImpuestoSobreRenta.aspx
 */
export const ISR_SCALE_2026: readonly ISRBracket[] = [
	{ over: 416_220.01, rate: 0.15, fixed: 0 },
	{ over: 624_329.01, rate: 0.2, fixed: 31_216 },
	{ over: 867_123.01, rate: 0.25, fixed: 79_776 },
]