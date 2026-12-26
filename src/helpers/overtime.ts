import { OVERTIME_SCALE, OvertimeBreakdown, WeeklyOvertimeClassification, MAX_WEEKLY_REGULAR_OVERTIME_HOURS} from '@/constants/overtime.constant'
import { OverTimeError } from '@/errors/overtime-error'

export interface OvertimeHoursInput {
  /** Horas extras normales (+35% - hasta 68h semanales) */
  regular?: number;
  /** Horas extras que exceden las 68h semanales (+100%) */
  excess?: number;
  /** Horas trabajadas en días feriados o descanso semanal (+100%) */
  holiday?: number;
  /** Horas trabajadas en horario nocturno de 9:00 PM a 7:00 AM (+15%) */
  night?: number;
  /** Horas extras trabajadas en horario nocturno (+15% + 35%) */
  nightOvertime?: number;
}

export interface OvertimeOptions {
  /** Factor de días laborables al mes (Por defecto: 23.83 según Ministerio de Trabajo) */
  workingDaysFactor?: number;
  /** Horas de la jornada diaria (Por defecto: 8; usar 10 para trabajadores intermitentes) */
  dailyHours?: number;
}

const round2 = (num: number): number => Math.round((num + Number.EPSILON) * 100) / 100;

export function calculateOvertime(
  monthlySalary: number=0,
  hours: OvertimeHoursInput,
  options: OvertimeOptions = {}
): OvertimeBreakdown {
  if (monthlySalary <= 0 || isNaN(monthlySalary)) {
    throw new OverTimeError('OVER_TIME_INVALID_AMOUNT', 'El sueldo mensual debe ser mayor a 0.');
  }

  const workingDays = options.workingDaysFactor ?? 23.83;
  const dailyHours = options.dailyHours ?? 8;

	if (workingDays <= 0 || workingDays > 31 || isNaN(workingDays)) {
		throw new OverTimeError('OVER_TIME_INVALID_WORKING_DAYS', 'El factor de días laborables debe ser mayor a 0 y menor o igual a 31.');
	}

	if (dailyHours <= 0 || dailyHours > 12 || isNaN(dailyHours)) {
		throw new OverTimeError('OVER_TIME_INVALID_DAILY_HOURS', 'Las horas diarias deben ser mayor a 0 y menor o igual a 12.');
	}

	const rawHourlyRate = monthlySalary / workingDays / dailyHours;

  const regularPay = (hours.regular ?? 0) * rawHourlyRate * OVERTIME_SCALE.overtime_35;
  const excessPay = (hours.excess ?? 0) * rawHourlyRate * OVERTIME_SCALE.overtime_100;
  const holidayPay = (hours.holiday ?? 0) * rawHourlyRate * OVERTIME_SCALE.holiday;
  const nightPay = (hours.night ?? 0) * rawHourlyRate * OVERTIME_SCALE.night_shift;
  const nightOvertimePay = (hours.nightOvertime ?? 0) * rawHourlyRate * OVERTIME_SCALE.night_overtime;

  const total = regularPay + excessPay + holidayPay + nightPay + nightOvertimePay;

  return {
    hourlyRate: round2(rawHourlyRate),
    amounts: {
      regular: round2(regularPay),
      excess: round2(excessPay),
      holiday: round2(holidayPay),
      night: round2(nightPay),
      nightOvertime: round2(nightOvertimePay),
    },
    totalOvertimePay: round2(total),
  };
}

export function classifyWeeklyOvertime(
  totalWeeklyHours: number,
  ordinaryWeeklyHours: number, // Ejemplo: 44, si esa jornada aplica
) : WeeklyOvertimeClassification {
  const overtime35 = Math.min(
    Math.max(totalWeeklyHours - ordinaryWeeklyHours, 0),
    Math.max(MAX_WEEKLY_REGULAR_OVERTIME_HOURS - ordinaryWeeklyHours, 0),
  )

  const overtime100 = Math.max(totalWeeklyHours - MAX_WEEKLY_REGULAR_OVERTIME_HOURS, 0)

  return { overtime35, overtime100 }
}