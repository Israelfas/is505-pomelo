// Regla del proyecto: porcentaje de horas usadas frente al presupuesto.
export function usedPercent(minutes, budgetHours) {
  if (!(budgetHours > 0)) return 0
  return Math.round(100 * minutes / (60 * budgetHours))
}

export function remainingMinutes(minutes, budgetHours) {
  return Math.round(60 * budgetHours) - minutes
}
