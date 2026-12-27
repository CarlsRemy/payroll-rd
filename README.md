# payroll-rd

Librería TypeScript sin dependencias de ejecución para calcular aportes a la TSS, ISR y salario neto mensual en la República Dominicana.

## Instalación

```bash
npm install payroll-rd
```

## Inicio rápido

```ts
import { calculateNetSalary } from 'payroll-rd'

const breakdown = calculateNetSalary(100_000)

console.log(breakdown.net) // 81984.56
```

Los montos se expresan en pesos dominicanos (DOP). `calculateNetSalary` devuelve el salario bruto, las deducciones de AFP y SFS, la retención mensual de ISR, el total deducido y el salario neto.

## Funciones disponibles

- `calculateTSS(monthlySalary, options?)`: calcula por separado las deducciones del empleado y las contribuciones del empleador para AFP, SFS y SRL.
- `calculateISR(annualTaxableIncome, scale?)`: calcula el ISR anual sobre la base imponible anual. Acepta una escala progresiva personalizada.
- `calculateNetSalary(monthlySalary, options?)`: combina TSS e ISR y devuelve el desglose mensual.

## Horas extras en v1.1.0

La versión 1.1.0 incorpora `classifyWeeklyOvertime` para clasificar las horas extra de cada semana en las bandas del 35% y del 100%, y `calculateOvertime` para calcular su pago. Para períodos quincenales o mensuales, clasifica cada semana por separado y acumula las horas de cada banda. Consulta la [guía de horas extras](https://carlsremy.github.io/payroll-rd/docs/overtime) para ver ejemplos.

Los salarios deben ser finitos y no negativos. El salario mínimo cotizable debe ser finito y positivo. Las entradas inválidas producen un `PayRollError`.

Consulta la [guía de uso](https://carlsremy.github.io/payroll-rd/docs/guia) para conocer los parámetros y ver ejemplos completos.

> Las tasas y escalas predeterminadas reflejan los valores incluidos en esta versión. Confirma su vigencia con la TSS y la DGII para el período que vas a procesar; esta librería no sustituye asesoría contable o legal.
