export type OverTimeErrorCode =
	| 'OVER_TIME_INVALID_WORKING_DAYS'
	| 'OVER_TIME_INVALID_DAILY_HOURS'
	| 'OVER_TIME_INVALID_AMOUNT'
	| 'OVER_TIME_INVALID_OPTION'

export class OverTimeError extends Error {
	readonly code: OverTimeErrorCode

	constructor(code: OverTimeErrorCode, message: string) {
		super(message)
		this.name = 'OverTimeError'
		this.code = code
	}
}
