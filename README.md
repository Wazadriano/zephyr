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

- `/` — Accueil
- `/l-agence` — L'agence
- `/nos-expertises` — Expertises
- `/nos-realisations` — Portfolio
- `/contact` — Formulaire de contact (CSRF + consentement RGPD)
- `/mentions-legales` — LCEN art. 6-III
- `/politique-confidentialite` — RGPD art. 13
- `/cgv` — Conditions générales de vente
- `/cgu` — Conditions générales d'utilisation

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
