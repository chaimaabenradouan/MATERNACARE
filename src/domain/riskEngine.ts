export type RiskLevel = 'green' | 'amber' | 'red'

export interface RiskInput {
  systolic: number
  diastolic: number
  headache?: boolean
  blurredVision?: boolean
  bleeding?: boolean
  movements?: number
  previousReadings?: Array<{ systolic: number; diastolic: number }>
}

export interface RiskResult {
  level: RiskLevel
  score: number
  reasons: string[]
  trendAlert: boolean
}

export function hasRisingThreeDayTrend(readings: Array<{ systolic: number; diastolic: number }>): boolean {
  if (readings.length < 3) return false
  const lastThree = readings.slice(-3)
  const systolicRises = lastThree[0].systolic < lastThree[1].systolic && lastThree[1].systolic < lastThree[2].systolic
  const diastolicRises = lastThree[0].diastolic <= lastThree[1].diastolic && lastThree[1].diastolic <= lastThree[2].diastolic
  const meaningfulChange = lastThree[2].systolic - lastThree[0].systolic >= 8 || lastThree[2].diastolic - lastThree[0].diastolic >= 5
  return (systolicRises || diastolicRises) && meaningfulChange
}

export function evaluateRisk(input: RiskInput): RiskResult {
  const reasons: string[] = []
  const redByPressure = input.systolic >= 160 || input.diastolic >= 110
  const redBySymptoms = Boolean(input.bleeding) || Boolean(input.headache && input.blurredVision)
  const trendAlert = hasRisingThreeDayTrend(input.previousReadings ?? [])

  if (redByPressure) reasons.push('Tension très élevée')
  if (input.bleeding) reasons.push('Saignement signalé')
  if (input.headache && input.blurredVision) reasons.push('Céphalée avec vision trouble')
  if (input.headache && !input.blurredVision) reasons.push('Céphalée signalée')
  if (input.blurredVision && !input.headache) reasons.push('Vision trouble signalée')
  if (typeof input.movements === 'number' && input.movements < 10) reasons.push('Moins de 10 mouvements')
  if (input.systolic >= 140 || input.diastolic >= 90) reasons.push('Tension au-dessus de 140/90')
  if (trendAlert) reasons.push('Tendance à la hausse depuis 3 jours')

  if (redByPressure || redBySymptoms) {
    return { level: 'red', score: 94, reasons, trendAlert }
  }

  const amber = input.systolic >= 140 || input.diastolic >= 90 || Boolean(input.headache || input.blurredVision || input.bleeding) || (typeof input.movements === 'number' && input.movements < 10) || trendAlert
  if (amber) {
    return { level: 'amber', score: trendAlert && input.systolic < 140 ? 61 : 72, reasons, trendAlert }
  }

  return { level: 'green', score: 18, reasons: ['Les repères du jour sont rassurants'], trendAlert: false }
}
