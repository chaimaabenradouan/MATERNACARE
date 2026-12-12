import { useCallback, useEffect, useRef, useState } from 'react'
import { localeByLanguage, type Language, text } from '../i18n'

type RecognitionEvent = { results: ArrayLike<ArrayLike<{ transcript: string }>> }
type Recognition = {
  lang: string
  interimResults: boolean
  onresult: ((event: RecognitionEvent) => void) | null
  onend: (() => void) | null
  onerror: (() => void) | null
  start: () => void
  stop: () => void
}
type RecognitionConstructor = new () => Recognition
type AudioElement = HTMLAudioElement & { onended: (() => void) | null; onerror: (() => void) | null }

function browserSpeak(value: string, language: Language, setSpeaking: (value: boolean) => void) {
  if (!('speechSynthesis' in window)) return false
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(value)
  utterance.lang = localeByLanguage[language === 'zgh' ? 'ar' : language]
  utterance.rate = 0.86
  utterance.pitch = 1.04
  utterance.onstart = () => setSpeaking(true)
  utterance.onend = () => setSpeaking(false)
  utterance.onerror = () => setSpeaking(false)
  window.speechSynthesis.speak(utterance)
  return true
}

export function useVoice(language: Language = 'fr') {
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [heardText, setHeardText] = useState('')
  const [micAvailable, setMicAvailable] = useState(true)
  const recognitionRef = useRef<Recognition | null>(null)
  const audioRef = useRef<AudioElement | null>(null)
  const lastTextRef = useRef('')
  const lastScreenRef = useRef('home')

  const speak = useCallback(async (value: string, screenKey = 'home') => {
    lastTextRef.current = value
    lastScreenRef.current = screenKey
    audioRef.current?.pause()
    audioRef.current = null
    if (language === 'zgh') {
      const audio = new Audio(`/audio/zgh/${screenKey}.mp3`) as AudioElement
      audioRef.current = audio
      audio.onplay = () => setIsSpeaking(true)
      audio.onended = () => setIsSpeaking(false)
      audio.onerror = () => {
        audioRef.current = null
        void speakArabicTts(value, setIsSpeaking)
      }
      audio.play().catch(() => audio.onerror?.())
      return
    }
    if (language === 'ar') {
      await speakArabicTts(value, setIsSpeaking)
      return
    }
    browserSpeak(value, language, setIsSpeaking)
  }, [language])

  const replay = useCallback(() => {
    if (lastTextRef.current) void speak(lastTextRef.current, lastScreenRef.current)
  }, [speak])

  const startListening = useCallback(() => {
    const constructor = (window as Window & { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor }).SpeechRecognition
      ?? (window as Window & { webkitSpeechRecognition?: RecognitionConstructor }).webkitSpeechRecognition
    if (!constructor) {
      setMicAvailable(false)
      setHeardText(text(language, 'voice.micUnavailable'))
      return
    }
    const recognition = new constructor()
    recognition.lang = localeByLanguage[language === 'zgh' ? 'ar' : language]
    recognition.interimResults = false
    recognition.onresult = (event) => {
      setHeardText(event.results[0]?.[0]?.transcript ?? '')
      setIsListening(false)
    }
    recognition.onerror = () => {
      setMicAvailable(false)
      setIsListening(false)
      setHeardText(text(language, 'voice.notHeard'))
    }
    recognition.onend = () => setIsListening(false)
    recognitionRef.current = recognition
    setMicAvailable(true)
    setIsListening(true)
    recognition.start()
  }, [language])

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop()
    setIsListening(false)
  }, [])

  useEffect(() => () => {
    recognitionRef.current?.stop()
    audioRef.current?.pause()
    window.speechSynthesis?.cancel()
  }, [])

  return { isListening, isSpeaking, heardText, micAvailable, speak, replay, startListening, stopListening }
}

async function speakArabicTts(value: string, setSpeaking: (value: boolean) => void) {
  try {
    const response = await fetch('/api/tts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: value, language: 'ar' }) })
    if (!response.ok) throw new Error('tts unavailable')
    const blob = await response.blob()
    const url = URL.createObjectURL(blob)
    const audio = new Audio(url) as AudioElement
    audio.onplay = () => setSpeaking(true)
    audio.onended = () => { setSpeaking(false); URL.revokeObjectURL(url) }
    audio.onerror = () => { setSpeaking(false); URL.revokeObjectURL(url); browserSpeak(value, 'ar', setSpeaking) }
    await audio.play()
  } catch {
    browserSpeak(value, 'ar', setSpeaking)
  }
}
