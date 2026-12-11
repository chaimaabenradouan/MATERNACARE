# MaternaCare AI — plan d’implémentation et de design

## Approche

Construire une PWA React + TypeScript + Vite, mobile-first, avec deux modes de rôle accessibles immédiatement depuis l’interface : femme enceinte et sage-femme. La première version livrée est une démonstration fonctionnelle, autonome et sans secrets : elle utilise un jeu de données fictif local riche, un moteur de risque séparé et typé, la synthèse vocale du navigateur, une saisie vocale progressive avec fallback tactile, un manifeste et un service worker hors ligne. Les frontières d’intégration Supabase, Storage, Realtime, SMS et Bluetooth sont conservées dans des modules et des types faciles à brancher ensuite.

L’écran par défaut est le foyer vocal de Fatima. Un changement de mode affiche la tournée quotidienne de la sage-femme avec les mêmes données et le même carnet patient. Les interactions importantes ne reposent pas sur des formulaires longs : une question à la fois, réponses vocales ou boutons larges, et actions d’urgence très visibles.

## Structure

- `src/main.tsx` : point d’entrée React, enregistrement du service worker et montage.
- `src/App.tsx` : navigation de rôle, shell de l’application, écrans femme et sage-femme, état local de démonstration.
- `src/data/demoData.ts` : patientes, check-ins, alertes, plans d’urgence et capsules fictifs autour de Safi et de l’Atlas.
- `src/domain/riskEngine.ts` : moteur de risque pur, score 0–100, raisons et niveaux, sans dépendance UI.
- `src/domain/riskEngine.test.ts` : tests Vitest ciblés sur les règles rouge/ambre/vert et la tendance.
- `src/hooks/useVoice.ts` : synthèse vocale, SpeechRecognition optionnelle, relecture et états de microphone.
- `src/components/WovenRug.tsx` : carnet de grossesse en SVG animé avec Framer Motion.
- `src/styles.css` : tokens aubergine/rose/or et motifs discrets, responsive, RTL et reduced motion.
- `public/manifest.webmanifest`, `public/sw.js`, `public/icons/` : installation et cache hors ligne.
- `public/manus-routes.json` : routes visibles par Webdev.

## Design — « le carnet de grossesse tissé »

### Design movement

Un artisanat éditorial marocain contemporain : carnet tactile, archétypes de tapis amazigh et cadre en arc outrepassé, transposés en interface calme et premium.

### Core principles

1. La voix est le premier geste : chaque vue parle et propose Replay, sans rendre la voix obligatoire.
2. La chaleur avant la clinique : l’aubergine et le rose portent la confiance ; les couleurs de risque restent rares et sémantiques.
3. La progression est visible : le tapis grandit rang après rang et rend la continuité concrète.
4. Une action claire par moment : gros contrôles, contrastes AA, messages courts, aucune grille d’icônes générique.

### Color philosophy

L’aubergine profonde évoque le tissu teint et crée un ancrage mémorable. Le rose relie le soin à l’intime, l’or souligne les moments précieux sans devenir décoratif, et la brume garde l’interface douce sur téléphone. Vert, ambre et rouge ne servent qu’aux états de risque.

### Layout paradigm

Une composition en colonne respirante, ponctuée par un grand arc de tête et des cartes en ruban qui s’emboîtent comme des pages cousues. Sur desktop, la sage-femme obtient une toile en deux colonnes : route à gauche, dossier tissé à droite, sans sidebar administrative classique.

### Signature elements

- L’arc en fer à cheval autour de l’orbe vocale et des titres.
- Le tapis SVG en rangées tissées, avec fil de couleur lié au risque du jour.
- Un fil de progression vertical discret, comme une couture qui relie les cartes.

### Interaction and animation

Les entrées sont lentes et respirées : l’orbe pulse doucement, les cartes glissent de quelques pixels et le tapis dessine ses motifs. Les transitions restent fonctionnelles et sont désactivées sous `prefers-reduced-motion`. Les états d’alerte s’annoncent par texte, couleur, aria-live et vibration visuelle mesurée — jamais par animation agressive seule.

### Typography system

Fraunces pour les titres et les nombres importants ; Figtree pour la lecture et les boutons ; Noto Naskh Arabic pour le texte arabe ; Noto Sans Tifinagh pour l’amazigh. Les fallbacks système garantissent une lecture fiable hors ligne.

### Brand essence and voice

MaternaCare AI est le carnet vocal qui relie une maman rurale à sa sage-femme, même quand le réseau est fragile. Personnalité : enveloppante, digne, prévenante.

Exemples : « Azul Fatima, on prend une minute pour écouter comment tu vas. » et « Ton carnet avance avec toi. Aujourd’hui, on vérifie doucement. »

### Wordmark and signature color

Le mot-symbole combine une ligature simple “M” en forme d’arc et une petite couture dorée sous le nom. La couleur propriétaire est l’aubergine `#4A1738`, reprise dans l’arc et les surfaces vocales.

## Données et intégrations

Les données locales sont explicitement fictives et affichées comme telles dans le mode sage-femme. Les types reflètent les futures tables `profiles`, `patients`, `checkins`, `alerts`, `notes`, `family_contacts`, `emergency_plans`, `voice_messages`, `audio_assets` et `capsules`. Le moteur de risque expose une API pure qui pourra être déplacée côté serveur Edge Function avec les mêmes tests. L’interface réserve les extensions pour Supabase Realtime, SMS fallback, stockage audio Amazigh et Bluetooth cuff, mais ne prétend pas les exécuter sans configuration.
