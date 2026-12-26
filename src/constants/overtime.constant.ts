export const MAX_WEEKLY_REGULAR_OVERTIME_HOURS = 68; // Horas extras ordinarias hasta 68h semanales (Art. 203.1)

/**
 * Escala de pago de Horas Extras conforme al Artículo 192 del Código de Trabajo de la República Dominicana.
 */
export const OVERTIME_SCALE = {
	/** Hora extra ordinaria: hasta 68 h semanales (+35 %, Art. 203.1). */
	overtime_35: 1.35,
	/** Hora extra prolongada: más de 68 h semanales (+100 %, Art. 203.2). */
	overtime_100: 2,
	/** Hora ordinaria en jornada nocturna: 9:00 p. m. a 7:00 a. m. (+15 %, Art. 204). */
	night_shift: 1.15,
	/** Hora extra ordinaria en jornada nocturna: 9:00 p. m. a 7:00 a. m. (+15 % + 35 %, Art. 204). */
	night_overtime: 1.50, // +15% nocturno + 35% extra 
	/** Trabajo en día declarado legalmente no laborable / feriado (+100 %, Art. 205). */
	holiday: 2,
	/** Trabajo en período de descanso semanal, si no se toma descanso compensatorio (+100 %, Art. 164). */
	weekly_rest: 2,
}

export interface OvertimeBreakdown {
  hourlyRate: number;
  amounts: {
    regular: number;
    excess: number;
    holiday: number;
    night: number;
    nightOvertime: number;
  };
  totalOvertimePay: number;
}

export interface WeeklyOvertimeClassification {
  overtime35: number;
  overtime100: number;
}