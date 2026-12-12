import { motion } from 'framer-motion'
import type { CheckIn } from '../data/demoData'
import { text, type Language } from '../i18n'

interface WovenRugProps {
  checkins: CheckIn[]
  selectedId?: string
  onSelect?: (checkin: CheckIn) => void
  compact?: boolean
  language: Language
}

const colorByRisk = { green: '#2E8B64', amber: '#D08512', red: '#CB3A3A' }

export default function WovenRug({ checkins, selectedId, onSelect, compact = false, language }: WovenRugProps) {
  const visible = compact ? checkins.slice(-10) : checkins
  const width = compact ? 430 : 620
  const rowHeight = compact ? 21 : 27
  const height = visible.length * rowHeight + 72
  return (
    <div className={`rug-frame ${compact ? 'rug-frame--compact' : ''}`}>
      <svg className="woven-rug" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={text(language, 'rug.ariaLabel')}>
        <defs>
          <pattern id="rug-weave" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M0 8 L8 0 L16 8 L8 16 Z" fill="none" stroke="#C9A25B" strokeOpacity=".22" strokeWidth="1" />
          </pattern>
          <linearGradient id="rug-edge" x1="0" x2="1">
            <stop offset="0" stopColor="#B03A6F" />
            <stop offset=".5" stopColor="#C9A25B" />
            <stop offset="1" stopColor="#B03A6F" />
          </linearGradient>
        </defs>
        <rect x="12" y="12" width={width - 24} height={height - 24} rx="22" fill="#4A1738" />
        <rect x="22" y="22" width={width - 44} height={height - 44} rx="16" fill="url(#rug-weave)" />
        <path d={`M42 46 H${width - 42}`} stroke="url(#rug-edge)" strokeWidth="4" strokeLinecap="round" />
        {visible.map((item, index) => {
          const y = 62 + index * rowHeight
          const riskColor = colorByRisk[item.level]
          const active = item.id === selectedId
          return (
            <motion.g
              key={item.id}
              initial={{ opacity: 0, pathLength: 0 }}
              animate={{ opacity: 1, pathLength: 1 }}
              transition={{ delay: Math.min(index * .025, .35), duration: .45 }}
              onClick={() => onSelect?.(item)}
              className={onSelect ? 'rug-row' : undefined}
              role={onSelect ? 'button' : undefined}
              tabIndex={onSelect ? 0 : undefined}
              aria-label={`${text(language, item.dayLabel, { count: item.dayOffset })}, ${text(language, 'common.week')} ${item.gestationalWeek}, ${item.systolic} ${text(language, 'rug.over')} ${item.diastolic}`}
            >
              <rect x="30" y={y - 12} width={width - 60} height={rowHeight - 2} rx="7" fill={active ? '#6E2A57' : 'transparent'} />
              <path d={`M44 ${y} h18 l9 -8 12 16 12 -13 13 8 h${width - 148}`} fill="none" stroke={riskColor} strokeWidth={active ? 4 : 2.5} strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={width - 45} cy={y} r="5" fill={riskColor} />
              {!compact && <text x="52" y={y + 4} fill="#F7EEF2" fontSize="10" fontFamily="Figtree" opacity=".88">{text(language, item.dayLabel, { count: item.dayOffset })}</text>}
              {!compact && <text x={width - 102} y={y + 4} textAnchor="end" fill="#F7EEF2" fontSize="10" fontFamily="Figtree" opacity=".75">{item.systolic}/{item.diastolic}</text>}
            </motion.g>
          )
        })}
        <path d={`M34 ${height - 43} H${width - 34}`} stroke="#F7EEF2" strokeOpacity=".2" strokeWidth="2" strokeDasharray="2 8" />
        <text x={width / 2} y={height - 26} textAnchor="middle" fill="#C9A25B" fontSize="10" fontFamily="Figtree" letterSpacing="2">{text(language, 'rug.term')}</text>
      </svg>
      {!compact && <div className="rug-legend"><span><i className="dot dot--green" /> {text(language, 'rug.legendGreen')}</span><span><i className="dot dot--amber" /> {text(language, 'rug.legendAmber')}</span><span><i className="dot dot--red" /> {text(language, 'rug.legendRed')}</span></div>}
    </div>
  )
}
