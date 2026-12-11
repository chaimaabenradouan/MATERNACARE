import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  Baby,
  Bell,
  Check,
  ChevronRight,
  CircleHelp,
  HeartPulse,
  Languages,
  MapPin,
  Menu,
  MessageCircle,
  Mic,
  Navigation,
  PhoneCall,
  Play,
  RotateCcw,
  ShieldAlert,
  Siren,
  Sparkles,
  Stethoscope,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react'
import { Area, AreaChart, CartesianGrid, Line, LineChart, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import WovenRug from './components/WovenRug'
import { audioCapsule, emergencyPlan, patients, villageOptions, type CheckIn, type Patient } from './data/demoData'
import { evaluateRisk, type RiskLevel } from './domain/riskEngine'
import { useVoice } from './hooks/useVoice'

type Role = 'woman' | 'midwife'
type WomanSection = 'home' | 'checkin' | 'rug' | 'emergency'
type Language = 'fr' | 'ar' | 'tz'

const languageLabels: Record<Language, string> = { fr: 'FR', ar: 'ع', tz: 'ⵣ' }
const sectionLabels: Record<WomanSection, string> = { home: 'Accueil', checkin: 'Aujourd’hui', rug: 'Mon carnet', emergency: 'Mon secours' }
const riskLabels: Record<RiskLevel, string> = { green: 'Repères doux', amber: 'À regarder', red: 'Urgence' }

const copy = {
  fr: {
    greeting: 'Azul Fatima, comment vas-tu aujourd’hui ?',
    shortGreeting: 'Azul Fatima',
    today: 'On prend une minute pour écouter ton corps.',
    replay: 'Réécouter',
    checkin: 'Commencer le point du jour',
    rug: 'Voir mon carnet tissé',
    emergency: 'Mon plan si j’ai besoin d’aide',
    woman: 'Femme enceinte',
    midwife: 'Sage-femme',
    voiceCaption: 'Lalla parle doucement. Tu peux répondre avec ta voix ou toucher une réponse.',
  },
  ar: {
    greeting: 'أزول فاطمة، كيف حالك اليوم؟',
    shortGreeting: 'أزول فاطمة',
    today: 'نأخذ دقيقة لنستمع إلى جسدك.',
    replay: 'إعادة الاستماع',
    checkin: 'ابدئي فحص اليوم',
    rug: 'شاهدي سجلك المنسوج',
    emergency: 'خطتي عند الحاجة للمساعدة',
    woman: 'المرأة الحامل',
    midwife: 'القابلة',
    voiceCaption: 'تتحدث لالة بهدوء. يمكنك الإجابة بصوتك أو لمس جواب.',
  },
  tz: {
    greeting: 'ⴰⵣⵓⵍ ⴼⴰⵟⵉⵎⴰ، ⵎⴰⵎⴽ ⵜⴳⴰⴷ ⴰⵙⵙⴰ?',
    shortGreeting: 'ⴰⵣⵓⵍ ⴼⴰⵟⵉⵎⴰ',
    today: 'ⵏⴽⵛⵎ ⴽⵔⴰ ⵏ ⵡⴰⴽⵓⴷ ⵏ ⵙⵎⵙⵉⵔ ⵉ ⵓⵏⴰⵡ ⵏⵎ.',
    replay: 'ⵙⵍ ⵜⵉⴽⴽⵍⵜ',
    checkin: 'ⴱⴷⵓ ⴰⵙⵙ ⵏ ⵓⵙⵎⵔⵙ',
    rug: 'ⵙⵙⵏ ⴰⵔⵔⴰⵙ ⵏⵏⴽ',
    emergency: 'ⵜⴰⵏⴰⵡⵜ ⵏ ⵓⵙⵉⵡⵍ',
    woman: 'ⵜⵎⵖⴰⵔⵜ ⵜⵙⵙⵉⵏ',
    midwife: 'ⵜⴰⵎⵙⵙⵉⵔⵜ',
    voiceCaption: 'ⵍⴰⵍⵍⴰ ⵜⵙⵙⵉⵡⵍ ⵙ ⵍⵎⵀⵍ. ⵜⵣⵎⵔⵎ ⴰⴷ ⵜⵔⴰⵔⵎ ⵙ ⵓⵎⵙⴰⵡⴰⵍ ⵏⵏⴽ.',
  },
}

function LogoMark() {
  return <div className="logo-mark" aria-hidden="true"><span>M</span><i /></div>
}

function ReplayButton({ onClick, speaking, label }: { onClick: () => void; speaking: boolean; label: string }) {
  return <button className={`replay-button ${speaking ? 'is-speaking' : ''}`} onClick={onClick} aria-label={label}><Volume2 size={16} /> <span>{label}</span></button>
}

function RiskChip({ level, compact = false }: { level: RiskLevel; compact?: boolean }) {
  return <span className={`risk-chip risk-chip--${level} ${compact ? 'risk-chip--compact' : ''}`}><i />{riskLabels[level]}</span>
}

function AppHeader({ role, setRole, language, setLanguage }: { role: Role; setRole: (role: Role) => void; language: Language; setLanguage: (language: Language) => void }) {
  const t = copy[language]
  return <header className="app-header">
    <div className="brand-lockup"><LogoMark /><div><strong>MaternaCare</strong><span>le carnet qui écoute</span></div></div>
    <div className="header-actions">
      <div className="language-switcher" aria-label="Choisir la langue">
        <Languages size={15} />
        {(Object.keys(languageLabels) as Language[]).map((item) => <button key={item} className={language === item ? 'is-active' : ''} onClick={() => setLanguage(item)} aria-label={`Langue ${item}`}>{languageLabels[item]}</button>)}
      </div>
      <div className="role-switcher" role="tablist" aria-label="Choisir le profil">
        <button className={role === 'woman' ? 'is-active' : ''} onClick={() => setRole('woman')} role="tab" aria-selected={role === 'woman'}>{t.woman}</button>
        <button className={role === 'midwife' ? 'is-active' : ''} onClick={() => setRole('midwife')} role="tab" aria-selected={role === 'midwife'}>{t.midwife}</button>
      </div>
      <button className="icon-button mobile-menu" aria-label="Ouvrir le menu"><Menu size={19} /></button>
    </div>
  </header>
}

function OfflineNote() {
  return <div className="offline-note"><WifiOff size={15} /> <span>Mode hors ligne prêt · les actions seront envoyées quand le réseau revient</span></div>
}

function RiskRing({ score, level }: { score: number; level: RiskLevel }) {
  const circumference = 2 * Math.PI * 46
  const offset = circumference - (score / 100) * circumference
  return <div className={`risk-ring risk-ring--${level}`} aria-label={`Score de risque ${score} sur 100`}>
    <svg viewBox="0 0 112 112" role="img">
      <circle className="ring-track" cx="56" cy="56" r="46" />
      <circle className="ring-progress" cx="56" cy="56" r="46" strokeDasharray={circumference} strokeDashoffset={offset} />
    </svg>
    <div className="ring-label"><strong>{score}</strong><span>/100</span></div>
  </div>
}

function VoiceOrb({ isSpeaking, isListening, onListen }: { isSpeaking: boolean; isListening: boolean; onListen: () => void }) {
  return <button className={`voice-orb ${isSpeaking ? 'is-speaking' : ''} ${isListening ? 'is-listening' : ''}`} onClick={onListen} aria-label={isListening ? 'Arrêter le microphone' : 'Parler à Lalla'}>
    <span className="orb-aura" /><span className="orb-core"><Mic size={28} strokeWidth={1.8} /></span><span className="orb-caption">{isListening ? 'J’écoute…' : isSpeaking ? 'Lalla parle' : 'Toucher pour parler'}</span>
  </button>
}

function HomeScreen({ patient, language, voice, goTo }: { patient: Patient; language: Language; voice: ReturnType<typeof useVoice>; goTo: (section: WomanSection) => void }) {
  const t = copy[language]
  const latest = patient.checkins[patient.checkins.length - 1]
  const latestRisk = evaluateRisk({ ...latest, previousReadings: patient.checkins.slice(-3).map((item) => ({ systolic: item.systolic, diastolic: item.diastolic })) })
  useEffect(() => { voice.speak(t.greeting + ' ' + t.today) }, [language])
  return <main className="woman-main">
    <OfflineNote />
    <section className="voice-hero">
      <div className="hero-copy"><span className="eyebrow"><Sparkles size={13} /> ta page d’aujourd’hui</span><h1>{t.greeting}</h1><p>{t.today}</p><ReplayButton onClick={voice.replay} speaking={voice.isSpeaking} label={t.replay} /></div>
      <div className="arch-wrap"><div className="horseshoe" /><VoiceOrb isSpeaking={voice.isSpeaking} isListening={voice.isListening} onListen={voice.isListening ? voice.stopListening : voice.startListening} /><span className="arch-tag">LALLA · {language === 'tz' ? 'ⵣ' : language === 'ar' ? 'ع' : 'FR'}</span></div>
      <p className="voice-caption"><Volume2 size={15} /> {t.voiceCaption}</p>
      {voice.heardText && <div className="heard-caption"><span>J’ai entendu</span><strong>“{voice.heardText}”</strong><button onClick={() => undefined} aria-label="Corriger la réponse"><RotateCcw size={15} /></button></div>}
    </section>
    <section className="today-strip">
      <div className="strip-stamp"><span>SEMAINE</span><strong>{patient.gestationalWeek}</strong></div>
      <div><span className="eyebrow">ton petit repère</span><strong>Chaque jour ajoute un fil.</strong><p>Ton carnet est déjà à {patient.checkins.length} rangées.</p></div>
      <button className="text-link" onClick={() => goTo('rug')}>Ouvrir <ArrowUpRight size={15} /></button>
    </section>
    <section className="home-actions">
      <button className="feature-card feature-card--primary" onClick={() => goTo('checkin')}><div className="feature-icon"><HeartPulse size={22} /></div><div><span className="eyebrow">à faire maintenant</span><h2>{t.checkin}</h2><p>Quatre petites questions, par la voix ou par le toucher.</p></div><ChevronRight size={20} /></button>
      <div className="action-pair"><button className="feature-card" onClick={() => goTo('rug')}><div className="feature-icon feature-icon--gold"><Baby size={21} /></div><div><span className="eyebrow">mon histoire</span><h3>{t.rug}</h3><p>Regarder les derniers jours.</p></div><ChevronRight size={18} /></button><button className="feature-card feature-card--emergency" onClick={() => goTo('emergency')}><div className="feature-icon feature-icon--red"><ShieldAlert size={21} /></div><div><span className="eyebrow">à garder près de soi</span><h3>{t.emergency}</h3><p>Conducteur · centre · famille</p></div><ChevronRight size={18} /></button></div>
    </section>
    <section className="home-bottom-grid"><div className={`status-card status-card--${latestRisk.level}`}><div className="status-card-heading"><span>Ton repère du jour</span><RiskChip level={latestRisk.level} compact /></div><div className="status-card-body"><RiskRing score={latestRisk.score} level={latestRisk.level} /><div><h3>{latestRisk.level === 'green' ? 'Tout doucement, ça va.' : 'On regarde ensemble.'}</h3><p>{latestRisk.reasons[0]}</p><button className="text-link" onClick={() => goTo('rug')}>Voir les détails <ArrowUpRight size={15} /></button></div></div><small>Screening and alert tool, not a medical diagnosis.</small></div><button className="capsule-card" onClick={() => voice.speak(`${audioCapsule.title}. ${audioCapsule.topic}`)}><div className="capsule-top"><span className="eyebrow">capsule du jour</span><span className="capsule-duration">{audioCapsule.duration}</span></div><div className="capsule-wave"><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /></div><h3>{audioCapsule.topic}</h3><p>{audioCapsule.language}</p><span className="play-circle"><Play size={16} fill="currentColor" /></span></button></section>
  </main>
}

function CheckinScreen({ patient, language, voice, back }: { patient: Patient; language: Language; voice: ReturnType<typeof useVoice>; back: () => void }) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const t = copy[language]
  const steps = [
    { key: 'movement', label: 'Mouvements du bébé', question: 'Est-ce que ton bébé a bougé ce matin ?', hint: 'Tu peux dire « oui », « un peu » ou toucher une réponse.', options: ['Oui, bien', 'Un peu', 'Je ne sais pas'], icon: <Baby size={24} /> },
    { key: 'headache', label: 'Tête et regard', question: 'As-tu mal à la tête ou la vue trouble ?', hint: 'Même légèrement, dis-le à Lalla.', options: ['Non, ça va', 'Mal à la tête', 'Vue trouble'], icon: <CircleHelp size={24} /> },
    { key: 'bleeding', label: 'Saignement', question: 'As-tu vu du sang aujourd’hui ?', hint: 'Cette question aide ta sage-femme à veiller sur toi.', options: ['Non', 'Oui'], icon: <ShieldAlert size={24} /> },
    { key: 'pressure', label: 'Tension', question: 'Quel chiffre vois-tu sur ton appareil ?', hint: 'Tu peux dire « 120 sur 78 » ou entrer les chiffres.', options: ['120 / 78', '140 / 90', 'Je n’ai pas mesuré'], icon: <Activity size={24} /> },
  ]
  const current = steps[step]
  useEffect(() => { voice.speak(current.question + ' ' + current.hint) }, [step, language])
  const choose = (answer: string) => { setAnswers((previous) => ({ ...previous, [current.key]: answer })); if (step < steps.length - 1) setStep(step + 1) }
  return <main className="woman-main checkin-page">
    <div className="subpage-head"><button className="back-button" onClick={back}><ArrowLeft size={18} /> Accueil</button><span className="eyebrow">point du jour · {step + 1}/{steps.length}</span><ReplayButton onClick={voice.replay} speaking={voice.isSpeaking} label={t.replay} /></div>
    <div className="progress-line"><span style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>
    <section className="checkin-card"><div className="checkin-side"><span className="step-count">0{step + 1}</span><div className="step-icon">{current.icon}</div><span className="eyebrow">{current.label}</span></div><div className="checkin-question"><p className="eyebrow">Lalla demande</p><h1>{current.question}</h1><p>{current.hint}</p><div className="checkin-actions">{current.options.map((option) => <button key={option} className={answers[current.key] === option ? 'answer-button is-selected' : 'answer-button'} onClick={() => choose(option)}><span>{option}</span><ChevronRight size={18} /></button>)}</div><div className="listen-row"><button className={`listen-button ${voice.isListening ? 'is-listening' : ''}`} onClick={voice.isListening ? voice.stopListening : voice.startListening}><Mic size={18} />{voice.isListening ? 'J’écoute…' : 'Répondre avec ma voix'}</button><span>ou touche une réponse</span></div>{voice.heardText && <p className="heard-inline"><strong>J’ai entendu :</strong> “{voice.heardText}”</p>}</div></section>
    <div className="checkin-footer"><span><WifiOff size={14} /> ta réponse reste dans le téléphone</span>{step === steps.length - 1 && <button className="primary-button" onClick={back}><Check size={17} /> Terminer le point</button>}</div>
  </main>
}

function RugScreen({ patient, voice, back }: { patient: Patient; voice: ReturnType<typeof useVoice>; back: () => void }) {
  const [selected, setSelected] = useState<CheckIn>(patient.checkins[patient.checkins.length - 1])
  const result = evaluateRisk({ ...selected, previousReadings: patient.checkins.slice(-3).map((item) => ({ systolic: item.systolic, diastolic: item.diastolic })) })
  useEffect(() => { voice.speak(`Voici ton carnet de grossesse. ${selected.dayLabel}, tension ${selected.systolic} sur ${selected.diastolic}. ${result.reasons[0]}.`) }, [selected.id])
  return <main className="woman-main rug-page"><div className="subpage-head"><button className="back-button" onClick={back}><ArrowLeft size={18} /> Accueil</button><div><span className="eyebrow">ton histoire, rangée après rangée</span><h1>Le carnet tissé</h1></div><ReplayButton onClick={voice.replay} speaking={voice.isSpeaking} label="Réécouter" /></div><div className="rug-intro"><p>Chaque ligne garde une trace de ton jour. La couleur du fil aide ta sage-femme à voir quand te rappeler.</p><span className="week-chip"><span>SEMAINE</span><strong>{patient.gestationalWeek}</strong></span></div><div className="rug-layout"><WovenRug checkins={patient.checkins} selectedId={selected.id} onSelect={setSelected} /><aside className={`reading-card reading-card--${result.level}`}><div className="reading-card-top"><span className="eyebrow">{selected.dayLabel} · semaine {selected.gestationalWeek}</span><RiskChip level={result.level} /></div><h2>{selected.systolic}<small>/{selected.diastolic}</small></h2><p className="reading-label">tension artérielle · mmHg</p><div className="reading-line"><span><Activity size={15} /> mouvements</span><strong>{selected.movements}</strong></div><div className="reason-list">{result.reasons.map((reason) => <span key={reason}>{reason}</span>)}</div>{result.trendAlert && <div className="trend-callout"><ArrowUpRight size={17} /><span><strong>On anticipe doucement.</strong> La tension monte depuis 3 jours. Lalla te conseille de parler à ta sage-femme.</span></div>}<small className="disclaimer">Screening and alert tool, not a medical diagnosis.</small></aside></div></main>
}

function EmergencyScreen({ voice, back }: { voice: ReturnType<typeof useVoice>; back: () => void }) {
  const [queued, setQueued] = useState(false)
  useEffect(() => { voice.speak('Voici ton plan de secours. Si tu as besoin, une seule action prévient ta sage-femme, ton conducteur et ta famille.') }, [])
  return <main className="woman-main emergency-page"><div className="subpage-head"><button className="back-button" onClick={back}><ArrowLeft size={18} /> Accueil</button><span className="eyebrow">préparé avec ta sage-femme</span><ReplayButton onClick={voice.replay} speaking={voice.isSpeaking} label="Réécouter" /></div><section className="emergency-hero"><div className="emergency-symbol"><Siren size={29} /></div><div><span className="eyebrow">si quelque chose t’inquiète</span><h1>Tu n’es pas seule.</h1><p>Une grande action. Trois personnes prévenues. Même si le réseau dort, le message attendra.</p></div></section><section className="emergency-grid"><div className="emergency-action-card"><span className="eyebrow">action prioritaire</span><h2>Prévenir maintenant</h2><button className="emergency-button" onClick={() => setQueued(true)}><PhoneCall size={21} /><span><strong>{queued ? 'Demande mise en file' : 'Appeler ma sage-femme'}</strong><small>{queued ? 'Le téléphone réessaiera dès que le réseau revient.' : 'GPS · conducteur · famille'}</small></span><ArrowUpRight size={19} /></button>{queued && <div className="queued-note"><Check size={16} /> Position GPS et message prêts hors ligne</div>}</div><div className="plan-detail-card"><div className="plan-detail-row"><span className="detail-icon"><Navigation size={17} /></span><div><span>Conducteur relais</span><strong>{emergencyPlan.driver}</strong><small>{emergencyPlan.driverPhone}</small></div><PhoneCall size={17} /></div><div className="plan-detail-row"><span className="detail-icon"><MapPin size={17} /></span><div><span>Centre de santé</span><strong>{emergencyPlan.center}</strong><small>{emergencyPlan.distance}</small></div><ArrowUpRight size={17} /></div><div className="plan-detail-row"><span className="detail-icon"><MessageCircle size={17} /></span><div><span>Cercle familial</span><strong>{emergencyPlan.familyCircle}</strong><small>SMS et message vocal préparés</small></div><Check size={17} /></div></div></section><div className="offline-banner"><WifiOff size={17} /><div><strong>Le réseau est fragile ici ?</strong><p>Ce plan garde les actions dans une file sécurisée. Il n’efface jamais tes coordonnées.</p></div><button onClick={() => voice.speak('Ton plan est sauvegardé dans ce téléphone.')}>Écouter</button></div></main>
}

function RouteMap({ patients: routePatients, selectedId, onSelect }: { patients: Patient[]; selectedId: string; onSelect: (patient: Patient) => void }) {
  const pinPositions = [[22, 68], [38, 39], [59, 64], [73, 29], [84, 61], [48, 80], [14, 25]]
  return <div className="route-map"><div className="map-label"><MapPin size={15} /> tournée hors ligne · Safi / Atlas</div><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-label="Carte stylisée de la tournée des villages"><path d="M0 26 C20 8 24 56 42 36 S74 12 100 28 M0 78 C22 56 38 91 57 68 S76 51 100 75" fill="none" stroke="#B03A6F" strokeOpacity=".24" strokeWidth="1.2" /><path d="M8 10 L90 88 M24 0 L76 100 M58 0 L20 100" stroke="#4A1738" strokeOpacity=".08" strokeWidth=".8" /><path d="M12 76 C30 61 40 72 52 52 S71 46 90 23" fill="none" stroke="#C9A25B" strokeDasharray="2 2" strokeWidth="1.1" /></svg>{routePatients.slice(0, 7).map((patient, index) => { const [x, y] = pinPositions[index]; const last = patient.checkins[patient.checkins.length - 1]; const risk = evaluateRisk({ ...last, previousReadings: patient.checkins.slice(-3).map((item) => ({ systolic: item.systolic, diastolic: item.diastolic })) }); return <button key={patient.id} className={`map-pin map-pin--${risk.level} ${patient.id === selectedId ? 'is-selected' : ''}`} style={{ left: `${x}%`, top: `${y}%` }} onClick={() => onSelect(patient)} aria-label={`${patient.name}, ${patient.village}`}><span>{index + 1}</span></button> })}<div className="map-scale"><span /> 5 km</div></div>
}

function MidwifeView({ language }: { language: Language }) {
  const [selectedId, setSelectedId] = useState(patients[0].id)
  const [village, setVillage] = useState(villageOptions[0])
  const [handled, setHandled] = useState<string[]>([])
  const selected = patients.find((patient) => patient.id === selectedId) ?? patients[0]
  const filtered = useMemo(() => village === villageOptions[0] ? patients : patients.filter((patient) => patient.village === village), [village])
  const levels = patients.map((patient) => evaluateRisk({ ...patient.checkins[patient.checkins.length - 1], previousReadings: patient.checkins.slice(-3).map((item) => ({ systolic: item.systolic, diastolic: item.diastolic })) }).level)
  const urgent = levels.filter((level) => level === 'red').length
  const watch = levels.filter((level) => level === 'amber').length
  const normal = levels.filter((level) => level === 'green').length
  const selectedLast = selected.checkins[selected.checkins.length - 1]
  const selectedRisk = evaluateRisk({ ...selectedLast, previousReadings: selected.checkins.slice(-3).map((item) => ({ systolic: item.systolic, diastolic: item.diastolic })) })
  useEffect(() => { if (!filtered.some((patient) => patient.id === selectedId)) setSelectedId(filtered[0]?.id ?? patients[0].id) }, [village])
  return <main className="midwife-main"><div className="midwife-heading"><div><span className="eyebrow"><Stethoscope size={14} /> tournée du jeudi · 10 décembre 2026</span><h1>Bonjour, Nadia.</h1><p>Voici les femmes à écouter aujourd’hui, dans l’ordre où elles ont besoin de toi.</p></div><div className="midwife-heading-actions"><button className="round-action" aria-label="Notifications"><Bell size={18} /><i /></button><button className="voice-message-button" onClick={() => undefined}><MessageCircle size={18} /> Envoyer un vocal</button></div></div><div className="midwife-counters"><div><span className="counter-dot counter-dot--red" /><strong>{urgent}</strong><span>urgent</span></div><div><span className="counter-dot counter-dot--amber" /><strong>{watch}</strong><span>à regarder</span></div><div><span className="counter-dot counter-dot--green" /><strong>{normal}</strong><span>repères doux</span></div><div className="counter-sync"><Activity size={16} /> Realtime · il y a 12 sec</div></div><div className="midwife-grid"><section className="round-route"><div className="section-heading"><div><span className="eyebrow">le chemin du jour</span><h2>Ta tournée</h2></div><select value={village} onChange={(event) => setVillage(event.target.value)} aria-label="Filtrer par village">{villageOptions.map((option) => <option key={option}>{option}</option>)}</select></div><RouteMap patients={filtered} selectedId={selected.id} onSelect={(patient) => setSelectedId(patient.id)} /><div className="route-list">{filtered.slice(0, 5).map((patient, index) => { const item = patient.checkins[patient.checkins.length - 1]; const risk = evaluateRisk({ ...item, previousReadings: patient.checkins.slice(-3).map((check) => ({ systolic: check.systolic, diastolic: check.diastolic })) }); const isHandled = handled.includes(patient.id); return <button className={`route-row ${patient.id === selected.id ? 'is-selected' : ''} ${isHandled ? 'is-handled' : ''}`} key={patient.id} onClick={() => setSelectedId(patient.id)}><span className="route-number">0{index + 1}</span><span className="patient-avatar" style={{ background: patient.accent }}>{patient.initials}</span><span className="route-person"><strong>{patient.name}</strong><small>{patient.village} · {patient.distance}</small></span><RiskChip level={risk.level} compact /><span className="route-status">{isHandled ? <Check size={16} /> : <ChevronRight size={18} />}</span></button> })}</div></section><section className="patient-panel"><div className="patient-panel-head"><button className="patient-identity" onClick={() => undefined}><span className="patient-avatar patient-avatar--large" style={{ background: selected.accent }}>{selected.initials}</span><span><span className="eyebrow">dossier patient</span><strong>{selected.name}</strong><small>{selected.village} · {selected.gestationalWeek} semaines</small></span></button><button className="more-button" aria-label="Fermer le dossier"><X size={17} /></button></div><div className="patient-alert"><RiskChip level={selectedRisk.level} /><div><strong>{selectedRisk.trendAlert ? 'Tendance à prévenir' : selectedRisk.level === 'green' ? 'Repères rassurants aujourd’hui' : 'Un rappel est conseillé'}</strong><span>{selectedRisk.reasons[0]}</span></div><button className="icon-button" onClick={() => setHandled((items) => items.includes(selected.id) ? items.filter((id) => id !== selected.id) : [...items, selected.id])} aria-label="Marquer comme traité">{handled.includes(selected.id) ? <Check size={17} /> : <ArrowUpRight size={17} />}</button></div><div className="trend-section"><div className="section-heading"><div><span className="eyebrow">les 10 derniers relevés</span><h2>Sa tension, au fil des jours</h2></div><span className="safe-zone"><i /> zone repère</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height={225}><LineChart data={selected.checkins.slice(-10)} margin={{ top: 14, right: 8, left: -24, bottom: 0 }}><CartesianGrid strokeDasharray="3 5" stroke="#ead9e1" vertical={false} /><ReferenceArea y1={90} y2={140} fill="#2E8B64" fillOpacity={.08} /><XAxis dataKey="dayLabel" tickLine={false} axisLine={false} tick={{ fill: '#987f8b', fontSize: 10 }} /><YAxis domain={[65, 170]} tickLine={false} axisLine={false} tick={{ fill: '#987f8b', fontSize: 10 }} /><Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #ead9e1', boxShadow: '0 8px 24px #4a17381a', fontFamily: 'Figtree' }} /><Line type="monotone" dataKey="systolic" stroke="#B03A6F" strokeWidth={3} dot={{ r: 3, fill: '#B03A6F', strokeWidth: 2, stroke: '#fff' }} /><Line type="monotone" dataKey="diastolic" stroke="#C9A25B" strokeWidth={2.5} dot={false} /></LineChart></ResponsiveContainer></div><div className="chart-legend"><span><i className="line-swatch line-swatch--rose" /> systolique</span><span><i className="line-swatch line-swatch--gold" /> diastolique</span></div></div><div className="panel-lower"><div><span className="eyebrow">note de visite</span><p>{selected.note}</p><button className="text-link" onClick={() => undefined}>Ajouter une note <ArrowUpRight size={15} /></button></div><div className="panel-actions"><button className="outline-button" onClick={() => undefined}><PhoneCall size={16} /> Appeler</button><button className="primary-button" onClick={() => undefined}><MessageCircle size={16} /> Répondre en vocal</button></div></div></section></div><div className="midwife-footnote"><ShieldAlert size={15} /> Les données affichées sont fictives pour cette démo. Les alertes en production seront protégées par les droits par rôle.</div></main>
}

function WomanNav({ active, goTo, language }: { active: WomanSection; goTo: (section: WomanSection) => void; language: Language }) {
  const items: Array<{ section: WomanSection; icon: ReactNode }> = [{ section: 'home', icon: <Sparkles size={18} /> }, { section: 'checkin', icon: <HeartPulse size={18} /> }, { section: 'rug', icon: <Baby size={18} /> }, { section: 'emergency', icon: <ShieldAlert size={18} /> }]
  return <nav className="woman-nav" aria-label="Navigation principale">{items.map(({ section, icon }) => <button key={section} className={active === section ? 'is-active' : ''} onClick={() => goTo(section)}>{icon}<span>{sectionLabels[section]}</span></button>)}</nav>
}

export default function App() {
  const [role, setRole] = useState<Role>('woman')
  const [language, setLanguage] = useState<Language>('fr')
  const [section, setSection] = useState<WomanSection>('home')
  const [selectedPatientId] = useState(patients[0].id)
  const patient = patients.find((item) => item.id === selectedPatientId) ?? patients[0]
  const voice = useVoice(language)
  const t = copy[language]
  useEffect(() => { document.documentElement.lang = language === 'ar' ? 'ar' : language === 'tz' ? 'zgh' : 'fr'; document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr' }, [language])
  const goTo = (next: WomanSection) => setSection(next)
  return <div className={`app-shell app-shell--${role} ${language === 'tz' ? 'font-tifinagh' : ''}`}>
    <AppHeader role={role} setRole={(next) => { setRole(next); if (next === 'woman') setSection('home') }} language={language} setLanguage={setLanguage} />
    {role === 'woman' ? <><div className="mobile-view-label"><span>{t.woman}</span><span>·</span><span>Fatima Zahra</span></div>{section === 'home' && <HomeScreen patient={patient} language={language} voice={voice} goTo={goTo} />}{section === 'checkin' && <CheckinScreen patient={patient} language={language} voice={voice} back={() => goTo('home')} />}{section === 'rug' && <RugScreen patient={patient} voice={voice} back={() => goTo('home')} />}{section === 'emergency' && <EmergencyScreen voice={voice} back={() => goTo('home')} />}<WomanNav active={section} goTo={goTo} language={language} /></> : <MidwifeView language={language} />}
    <footer className="app-footer"><span><LogoMark /> MaternaCare AI</span><span>Une présence, même loin.</span><span>Confidential · 09-08</span></footer>
  </div>
}
