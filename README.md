# MaternaCare AI

PWA mobile-first de suivi de grossesse à distance pour les villages ruraux du Maroc. L’expérience de démonstration est voice-first, localisée en français, arabe RTL et tifinagh/ZGH, et propose trois rôles : femme enceinte, sage-femme et administration audio.

## Lancer

```bash
pnpm install
pnpm dev
```

Puis ouvrir le Preview du projet. En production, `pnpm start` sert `dist` et les routes API. Les tests du moteur de risque se lancent avec `pnpm test` et la production avec `pnpm build`.

## Ce qui est inclus

La version actuelle inclut le foyer vocal de Fatima, le check-in une question à la fois, la synthèse vocale et la saisie vocale progressive, le tapis de grossesse SVG animé, le score de risque avec tendance sur trois jours, le plan d’urgence hors ligne, les capsules audio, la bibliothèque admin des enregistrements ZGH et la tournée sage-femme avec 12 patientes fictives réparties entre Safi et l’Atlas. Les MP3 attendus sont sous `public/audio/zgh/<screen_key>.mp3`; un fichier absent retombe sur la TTS arabe puis sur la voix du navigateur.

`POST /api/voice` accepte `{ "text": string, "language": "fr" | "ar" | "zgh" }` et renvoie strictement `{ systolic, diastolic, symptoms[], missing_fields[], follow_up_question, reply_text }`. Le LLM intégré est appelé côté serveur avec les credentials Webdev injectés ; il extrait et reformule uniquement. Les niveaux vert/ambre/rouge restent exclusivement calculés par `src/domain/riskEngine.ts`. `POST /api/tts` demande une voix arabe neurale côté serveur et renvoie un MP3 lorsque le runtime est disponible.

Les données sont locales et fictives pour rendre le prototype immédiatement démontrable. Les types et frontières de données suivent les tables prévues (`profiles`, `patients`, `checkins`, `alerts`, `notes`, `family_contacts`, `emergency_plans`, `voice_messages`, `audio_assets`, `capsules`). Le prochain branchement pourra remplacer `src/data/demoData.ts` par Supabase (RLS par rôle, Realtime, Storage), ajouter la file IndexedDB et le SMS fallback par Edge Function, puis connecter Bluetooth et les enregistrements Amazigh.

> Screening and alert tool, not a medical diagnosis.
