import { useCallback, useEffect, useRef, useState } from 'react'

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

type VoiceLanguage = 'fr' | 'ar' | 'tz'
const speechLang: Record<VoiceLanguage, string> = { fr: 'fr-FR', ar: 'ar-MA', tz: 'ar-MA' }

export function useVoice(language: VoiceLanguage = 'fr') {
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [heardText, setHeardText] = useState('')
  const [micAvailable, setMicAvailable] = useState(true)
  const recognitionRef = useRef<Recognition | null>(null)
  const lastTextRef = useRef('')

  const speak = useCallback((text: string) => {
    lastTextRef.current = text
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = speechLang[language]
    utterance.rate = 0.86
    utterance.pitch = 1.04
    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    window.speechSynthesis.speak(utterance)
  }, [language])

  const replay = useCallback(() => {
    if (lastTextRef.current) speak(lastTextRef.current)
  }, [speak])

  const startListening = useCallback(() => {
    const constructor = (window as Window & { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor }).SpeechRecognition
      ?? (window as Window & { webkitSpeechRecognition?: RecognitionConstructor }).webkitSpeechRecognition
    if (!constructor) {
      setMicAvailable(false)
      setHeardText('Le micro n’est pas disponible ici. Vous pouvez répondre avec les boutons.')
      return
    }
    const recognition = new constructor()
    recognition.lang = speechLang[language]
    recognition.interimResults = false
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? ''
      setHeardText(transcript)
      setIsListening(false)
    }
    recognition.onerror = () => {
      setMicAvailable(false)
      setIsListening(false)
      setHeardText('Je n’ai pas entendu. Vous pouvez toucher une réponse.')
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
    window.speechSynthesis?.cancel()
  }, [])

  return { isListening, isSpeaking, heardText, micAvailable, speak, replay, startListening, stopListening }
}
