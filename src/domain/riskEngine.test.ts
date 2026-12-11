import { describe, expect, it } from 'vitest'
import { evaluateRisk, hasRisingThreeDayTrend } from './riskEngine'

describe('risk engine', () => {
  it('marks severe blood pressure red', () => {
    const result = evaluateRisk({ systolic: 160, diastolic: 110, movements: 12 })
    expect(result.level).toBe('red')
    expect(result.score).toBeGreaterThan(90)
  })

  it('marks bleeding red even when pressure is normal', () => {
    expect(evaluateRisk({ systolic: 120, diastolic: 76, bleeding: true }).level).toBe('red')
  })

  it('marks a single symptom amber', () => {
    const result = evaluateRisk({ systolic: 122, diastolic: 78, headache: true, movements: 12 })
    expect(result.level).toBe('amber')
    expect(result.reasons).toContain('Céphalée signalée')
  })

  it('detects an early three-day rise before threshold', () => {
    const readings = [{ systolic: 118, diastolic: 74 }, { systolic: 124, diastolic: 76 }, { systolic: 130, diastolic: 78 }]
    expect(hasRisingThreeDayTrend(readings)).toBe(true)
    expect(evaluateRisk({ ...readings[2], movements: 12, previousReadings: readings }).trendAlert).toBe(true)
  })

  it('keeps reassuring readings green', () => {
    const result = evaluateRisk({ systolic: 119, diastolic: 75, movements: 13 })
    expect(result.level).toBe('green')
    expect(result.reasons[0]).toMatch(/rassurants/)
  })
})
