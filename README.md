# MaternaCare AI

PWA mobile-first de suivi de grossesse à distance pour les villages ruraux du Maroc. L’expérience de démonstration est voice-first, bilingue/RTL dans sa structure, et propose deux rôles : femme enceinte et sage-femme.

## Lancer

```bash
pnpm install
pnpm dev
```

Puis ouvrir le Preview du projet. Les tests du moteur de risque se lancent avec `pnpm test` et la production avec `pnpm build`.

## Ce qui est inclus

La version actuelle inclut le foyer vocal de Fatima, le check-in une question à la fois, la synthèse vocale et la saisie vocale progressive, le tapis de grossesse SVG animé, le score de risque avec tendance sur trois jours, le plan d’urgence hors ligne, les capsules audio, et la tournée sage-femme avec 12 patientes fictives réparties entre Safi et l’Atlas.

Les données sont locales et fictives pour rendre le prototype immédiatement démontrable. Les types et frontières de données suivent les tables prévues (`profiles`, `patients`, `checkins`, `alerts`, `notes`, `family_contacts`, `emergency_plans`, `voice_messages`, `audio_assets`, `capsules`). Le prochain branchement pourra remplacer `src/data/demoData.ts` par Supabase (RLS par rôle, Realtime, Storage), ajouter la file IndexedDB et le SMS fallback par Edge Function, puis connecter Bluetooth et les enregistrements Amazigh.

> Screening and alert tool, not a medical diagnosis.
