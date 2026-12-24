export type PayRollErrorCode =
	| 'AMOUNT_TO_WORDS_OUT_OF_RANGE'
	| 'PAYROLL_INVALID_AMOUNT'
	| 'PAYROLL_INVALID_OPTION'
	| 'PAYROLL_INVALID_RISK_LEVEL'

export class PayRollError extends Error {
	readonly code: PayRollErrorCode

	constructor(code: PayRollErrorCode, message: string) {
		super(message)
		this.name = 'PayRollError'
		this.code = code
	}
}
