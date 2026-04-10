# Zephyr Studio — Site vitrine conforme RGPD

Site vitrine statique pour l'agence de communication Zephyr Studio, conçu comme projet académique (Bac+3) démontrant une conformité complète au RGPD, à la LCEN, au Code de la consommation et aux recommandations CNIL.

## Stack

- **Frontend** : Astro 4 (statique, zéro JavaScript par défaut)
- **Backend** : Express.js (endpoint formulaire de contact + CSRF)
- **Reverse proxy** : Traefik (routing `/api/*` → backend, `/*` → frontend)
- **Serveur statique** : Caddy (sert le build Astro)
- **SMTP dev** : Mailpit (capture les emails sans les envoyer)
- **Orchestration** : Docker Compose

Le tout tourne sur **un seul domaine** grâce au routage Traefik.

## Lancer le projet en local

Prérequis : Docker Desktop (ou Docker + Docker Compose v2).

```bash
git clone <url-du-repo>
cd RGPD
cp .env.example .env
docker compose up --build
```

Le site est ensuite disponible sur :

- `http://localhost` — site public
- `http://localhost:8025` — interface Mailpit (pour voir les emails envoyés par le formulaire)

## Pages publiées

Le site compte 10 pages, regroupées en trois catégories : pages commerciales, pages légales obligatoires et une page de démonstration pédagogique.

### Pages commerciales

- **`/`** — **Accueil.** Vitrine principale de l'agence : hero, présentation des quatre expertises (branding, UX/UI, développement, social media), aperçu de réalisations et appel à l'action vers le formulaire de contact.
- **`/l-agence`** — **L'agence.** Présentation de Zephyr Studio : histoire, valeurs, manifeste, équipe (photos + rôles) et culture d'entreprise.
- **`/nos-expertises`** — **Nos expertises.** Détail des quatre pôles de compétences avec méthodologie, livrables, cas d'usage et technologies employées.
- **`/nos-realisations`** — **Nos réalisations.** Portfolio de projets clients (fictifs) avec fiches détaillées : contexte, problématique, solution apportée et résultats.
- **`/contact`** — **Contact.** Formulaire sécurisé avec jeton CSRF double-submit cookie, case de consentement RGPD obligatoire (non pré-cochée), rate limiting 5 requêtes / 15 min, validation côté serveur et sanitization XSS. Champ « motif de demande » pour router l'email vers la bonne expertise.

### Pages légales obligatoires

- **`/mentions-legales`** — **Mentions légales.** Conformes à la **LCEN art. 6-III** : identité complète de l'éditeur (raison sociale, RCS, SIRET, siège), directeur de la publication, hébergeur (Scaleway SAS, Paris PAR1), propriété intellectuelle, déclaration CNIL.
- **`/politique-confidentialite`** — **Politique de confidentialité.** Conforme à l'**article 13 RGPD** : finalités et bases légales de chaque traitement, durées de conservation, destinataires, transferts hors UE (aucun), droits des personnes (accès, rectification, effacement, opposition, portabilité, limitation), procédure d'exercice, délégué à la protection, droit de réclamation CNIL.
- **`/cgv`** — **Conditions générales de vente.** CGV B2B complètes : objet, commande, prix et paiement, livraison, propriété intellectuelle, garanties, responsabilité, résiliation, force majeure, médiation, juridiction compétente.
- **`/cgu`** — **Conditions générales d'utilisation.** CGU du site : accès au service, propriété intellectuelle, comportement utilisateur, liens hypertextes, cookies (renvoi vers la politique de confidentialité), limitation de responsabilité, modifications.

### Page de démonstration pédagogique

- **`/demo-analytics`** — **Démo analytics locale (noindex).** Tableau de bord en direct d'un simulateur d'analytics écrit pour le projet : chaque navigation sur le site (après consentement) et chaque changement de préférence cookies est envoyé à un collecteur Express en mémoire (anneau de 500 événements, IP anonymisées en /24 ou /48, aucune persistance disque). Permet de vérifier concrètement que :
  - Aucun `page_view` n'est enregistré tant que la catégorie analytics n'est pas acceptée (CNIL délibération 2020-091).
  - Les `consent_changed` sont systématiquement tracés, comme preuve exigée par l'art. 7(1) RGPD.
  - Aucune donnée ne quitte le serveur applicatif (pas de GA4, pas de Meta Pixel, pas de LinkedIn Insight Tag).
  La page est servie avec `noindex` car elle n'a pas vocation à être référencée. Elle rafraîchit automatiquement ses compteurs toutes les 5 secondes via un appel à `/api/analytics/stats`.

## Structure

```
.
├── frontend-astro/      # Site Astro
│   ├── src/
│   ├── public/
│   ├── Caddyfile
│   └── Dockerfile
├── backend/             # API Express (formulaire + CSRF)
│   ├── server.js
│   └── Dockerfile
├── docker-compose.yml   # Orchestration complète
├── .env.example         # Template de configuration
├── HEBERGEUR-BENCHMARK.md    # Grille comparaison hébergeurs
└── JUSTIFICATIONS-CHOIX.md   # Dossier de soutenance (16 sections)
```

## Conformité

- **RGPD** : bandeau consentement CNIL-compliant, 3 boutons équivalents, scripts analytics/marketing chargés uniquement après opt-in
- **LCEN** : mentions légales complètes (éditeur, directeur de publication, hébergeur)
- **Sécurité** : HTTPS (Let's Encrypt via Traefik), CSRF double-submit cookie, rate limiting, headers Helmet, sanitization XSS
- **Hébergement** : Scaleway SAS (Paris), 100 % juridiction française, aucun transfert hors UE pour les données du formulaire

Tous les choix sont documentés dans **`JUSTIFICATIONS-CHOIX.md`**.

## Variables d'environnement

Voir `.env.example`. Les trois variables `PUBLIC_GA4_ID`, `PUBLIC_META_PIXEL_ID`, `PUBLIC_LINKEDIN_PARTNER_ID` sont des valeurs **factices** (projet académique) — les scripts de tracking sont chargés conditionnellement au consentement, mais ne collectent rien de réel.

## Licence

Projet académique — tous droits réservés Zephyr Studio (fictif).
