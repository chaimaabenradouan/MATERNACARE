import { evaluateRisk, type RiskLevel } from '../domain/riskEngine'

export interface CheckIn {
  id: string
  date: string
  dayLabel: string
  gestationalWeek: number
  systolic: number
  diastolic: number
  movements: number
  headache: boolean
  blurredVision: boolean
  bleeding: boolean
  level: RiskLevel
  score: number
  reasons: string[]
}

export interface Patient {
  id: string
  name: string
  village: string
  gestationalWeek: number
  dueDate: string
  distance: string
  phone: string
  initials: string
  accent: string
  lastSeen: string
  checkins: CheckIn[]
  note: string
}

export interface EmergencyPlan {
  driver: string
  driverPhone: string
  center: string
  distance: string
  familyCircle: string
}

const villages = ['Sidi Bouzid', 'Lalla Haya', 'Tamanar', 'Ait Daoud', 'Imintanoute', 'Chichaoua']
const names = ['Fatima Zahra', 'Amina El Idrissi', 'Khadija Amrani', 'Samira Naciri', 'Noura Bennis', 'Meryem Alaoui', 'Salma Rachidi', 'Hajar Essafi', 'Sanae El Khatib', 'Imane Bennani', 'Houda Tazi', 'Najat Azzouzi']
const accents = ['#B03A6F', '#C9A25B', '#6F4A83', '#A74C5C', '#536B74', '#915B46']

function buildHistory(seed: number, week: number, baseSystolic: number): CheckIn[] {
  return Array.from({ length: 21 }, (_, index) => {
    const isLatest = index >= 18
    const rising = seed === 0 && isLatest
    const systolic = baseSystolic + ((index * 7 + seed * 3) % 7) - 3 + (rising ? (index - 17) * 6 : 0)
    const diastolic = 74 + ((index * 5 + seed) % 6) + (rising ? index - 17 : 0)
    const movements = 11 + ((index + seed) % 5) - (seed === 2 && index === 20 ? 3 : 0)
    const headache = seed === 4 && index === 20
    const result = evaluateRisk({ systolic, diastolic, movements, headache, previousReadings: [] })
    return {
      id: `checkin-${seed}-${index}`,
      date: `2026-12-${String(10 - (20 - index)).padStart(2, '0')}`,
      dayLabel: index === 20 ? "Aujourd’hui" : `J-${20 - index}`,
      gestationalWeek: week - Math.floor((20 - index) / 7),
      systolic,
      diastolic,
      movements,
      headache,
      blurredVision: false,
      bleeding: false,
      level: result.level,
      score: result.score,
      reasons: result.reasons,
    }
  }).map((checkin, index, history) => {
    const trend = evaluateRisk({ systolic: checkin.systolic, diastolic: checkin.diastolic, movements: checkin.movements, previousReadings: history.slice(Math.max(0, index - 2), index + 1).map((item) => ({ systolic: item.systolic, diastolic: item.diastolic })) })
    return { ...checkin, level: trend.level, score: trend.score, reasons: trend.reasons }
  })
}

export const patients: Patient[] = names.map((name, index) => {
  const week = 25 + (index % 10)
  const checkins = buildHistory(index, week, index === 0 ? 119 : 116 + (index % 4) * 4)
  return {
    id: `patient-${index + 1}`,
    name,
    village: villages[index % villages.length],
    gestationalWeek: week,
    dueDate: `2027-${String(1 + (index % 3)).padStart(2, '0')}-${String(8 + index).padStart(2, '0')}`,
    distance: `${4 + (index * 7) % 32} km`,
    phone: `+212 6 4${String(index).padStart(2, '0')} 18 2${index} 4${index}`,
    initials: name.split(' ').map((part) => part[0]).slice(0, 2).join(''),
    accent: accents[index % accents.length],
    lastSeen: index === 0 ? 'il y a 12 min' : `${index + 1} h`,
    checkins,
    note: index === 0 ? 'Prévenir doucement : tension en hausse sur les trois derniers relevés.' : 'Suivi régulier, prochaine visite à confirmer.',
  }
})

export const emergencyPlan: EmergencyPlan = {
  driver: 'Youssef, chauffeur relais',
  driverPhone: '+212 6 61 22 74 10',
  center: 'Centre de santé Sidi Bouzid',
  distance: '18 km · environ 27 min',
  familyCircle: 'Maman Zahra + Hamid',
}

export const audioCapsule = {
  title: 'Une minute avec Lalla',
  topic: 'Les signes à écouter cette semaine',
  duration: '01:04',
  language: 'Darija · 3e trimestre',
}

export const villageOptions = ['Tous les villages', ...villages]
