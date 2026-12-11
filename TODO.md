# MaternaCare AI — TODO

## 1. Foyer vocal femme enceinte

- [ ] Afficher un foyer mobile-first sans mot de passe, avec une grande orbe vocale dans un arc outrepassé.
- [ ] Faire saluer Lalla par « Azul », afficher le prénom Fatima et proposer Replay.
- [ ] Permettre de changer de rôle entre femme enceinte et sage-femme sans sidebar générique.
- [ ] Fournir FR, العربية RTL, ⵣ Amazigh et un mode vocal Darija ; conserver toutes les chaînes dans des fichiers/objets de traduction et indiquer que l’amazigh doit être relu par un locuteur natif / IRCAM.

## 2. Check-in conversationnel et voix

- [ ] Poser une question à la fois sur mouvements du bébé, céphalées et saignements.
- [ ] Autoriser une réponse par voix ou par gros boutons pictographiques textuels.
- [ ] Accepter la tension par saisie vocale, clavier/stepper ou valeur fictive de démonstration.
- [ ] Lire chaque écran à l’ouverture avec speechSynthesis lent, proposer Replay, afficher le texte entendu et expliquer clairement si le microphone est indisponible.
- [ ] Fournir un fallback tactile complet sans dépendre de la voix.

## 3. Carnet tissé et résultat

- [ ] Afficher le carnet de grossesse sous forme de tapis SVG animé, un rang par jour, jusqu’au terme, avec couleur de fil liée au niveau de risque.
- [ ] Rendre chaque rang consultable pour voir les relevés du jour.
- [ ] Afficher un anneau de risque 0–100, une ligne de rythme cardiaque qui se dessine, des raisons en pastilles et le texte obligatoire « Screening and alert tool, not a medical diagnosis. ».
- [ ] Détecter une hausse progressive de tension sur trois jours et afficher une prévention avant le seuil.

## 4. Alerte rouge et plan d’urgence

- [ ] Appliquer : rouge si BP >= 160/110, saignement, ou céphalée sévère + vision trouble ; ambre si BP >= 140/90, symptôme isolé, moins de 10 mouvements, ou tendance ascendante de 3 jours ; vert sinon.
- [ ] Retourner un score 0–100 et les raisons ; créer un état d’alerte pour ambre/rouge dans le modèle local.
- [ ] Montrer un plan d’urgence préparé avec conductrice, centre, distance et actions d’appel/message/GPS mises en file hors ligne.
- [ ] Inclure cercle familial et capsules audio quotidiennes adaptées au trimestre.

## 5. Tournée sage-femme

- [ ] Afficher la tournée du jour avec villages, distances, urgence et ordre de visite.
- [ ] Afficher une carte de démonstration offline-friendly, des pins colorés et un filtre village.
- [ ] Permettre d’ouvrir une patiente, voir son tapis, sa tendance de tension, ses notes et envoyer une réponse vocale courte.
- [ ] Afficher alertes en temps réel simulées, son de notification, action « Marquer traité » et compteurs urgent / watch / normal.

## 6. Qualité et livraison

- [ ] Ajouter 12 patientes fictives réparties autour de Safi et de l’Atlas, avec plusieurs semaines de données.
- [ ] Rendre l’interface accessible : focus visible, aria-labels, contrastes WCAG AA, touch targets >= 48px et respect de `prefers-reduced-motion`.
- [ ] Fournir états chargement, vide et erreur compréhensibles.
- [ ] Ajouter manifeste PWA, service worker/cache et `manus-routes.json`.
- [ ] Ajouter les tests persistants du moteur de risque et exécuter le build et les tests.
- [ ] Fournir un README court décrivant lancement, portée de démo et points d’intégration Supabase.
