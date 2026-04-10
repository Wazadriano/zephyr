# Rapport Playwright — Tests visuels & UX/UI Zephyr Studio

**Date** : 2026-04-10
**Outil** : Playwright MCP
**Stack testee** : Astro 4.16 build statique servi par `astro preview` (port 4321)
**Viewports** : Desktop 1440x900, Mobile 375x812
**Pages testees** : 9/9

---

## Resume executif

| Categorie | Verdict |
|---|---|
| Design tokens (couleurs, typo, radius) | OK — match exact ANALYSIS.md |
| Structure & contenus | OK — 9 pages rendues, 0 erreur console sur les pages publiques |
| Conformite RGPD (cookie banner) | OK — fixed bottom, ordre symetrique refus/accept |
| Navigation desktop | OK — etat actif coral souligne, transitions OK |
| Pages legales | OK — contenu integral preserve |
| **Formulaire contact** | **CRITIQUE** — soumission HTML native sans JS handler |
| Favicon | MINEUR — manquant (404) |
| Preload fonts | MINEUR — Elsie 400 / Lato 400 preload sans usage immediat |

---

## Conformite design tokens (vs Figma ANALYSIS.md)

Mesure depuis `getComputedStyle(document.documentElement)` sur la home :

| Token | Figma | Site | Match |
|---|---|---|---|
| `--color-dark` | #122233 | #122233 | OK |
| `--color-coral` | #DF7E6D | #DF7E6D | OK |
| `--color-cream` | #F2ECDA | #F2ECDA | OK |
| `--color-cream-dark` | #EAE1C6 | #EAE1C6 | OK |
| `--color-blue-light` | #B6DBE5 | #B6DBE5 | OK |
| `--color-cream-light` | #F5F0E3 | #F5F0E3 | OK |
| `--font-display` | Elsie | "Elsie", Georgia, serif | OK |
| `--font-body` | Lato | "Lato", -apple-system, ... | OK |
| `--fs-display` | 96px | 96px | OK |
| `--fs-h1-xl` | 64px | 64px | OK |
| `--fs-h1` | 60px | 60px | OK |
| `--fs-h2` | 36px | 36px | OK |
| `--fs-body` | 24px | 24px | OK |
| `--radius-pill` | 25px | 25px | OK |

H1 reel mesure sur `/` : Elsie 64px, color rgb(18,34,51) — conforme.

---

## Tests par page

Toutes les pages : 200 OK, titre HTML correct, footer rendu, 0 erreur console (hors navigation form).

| # | Route | Title | h1 | Console errors | Screenshot desktop | Screenshot mobile |
|---|---|---|---|---|---|---|
| 1 | `/` | Zephyr Studio - Agence... a Nice | ZEPHYR STUDIO | 0 | desktop/01-index.png | mobile/01-index.png |
| 2 | `/l-agence` | L'agence - Zephyr Studio | Transformez vos idees... | 0 | desktop/02-l-agence.png | mobile/02-l-agence.png |
| 3 | `/nos-expertises` | Nos expertises - Zephyr Studio | Propulsez votre vision... | 0 | desktop/03-nos-expertises.png | mobile/03-nos-expertises.png |
| 4 | `/nos-realisations` | Nos realisations - Zephyr Studio | (pas de h1 hero) | 0 | desktop/04-nos-realisations.png | mobile/04-nos-realisations.png |
| 5 | `/contact` | Contact - Zephyr Studio | Parlons de votre projet | 0 | desktop/05-contact.png | mobile/05-contact.png |
| 6 | `/mentions-legales` | Mentions legales - Zephyr Studio | Mentions legales | 0 | desktop/06-mentions-legales.png | mobile/06-mentions-legales.png |
| 7 | `/politique-confidentialite` | Politique de confidentialite - Zephyr Studio | Politique de confidentialite | 0 | desktop/07-politique.png | mobile/07-politique.png |
| 8 | `/cgu` | Conditions Generales d'Utilisation (CGU) - ... | Conditions Generales d'Utilisation (CGU) | 0 | desktop/08-cgu.png | mobile/08-cgu.png |
| 9 | `/cgv` | Conditions Generales de Vente (CGV) - ... | Conditions Generales de Vente (CGV) | 0 | desktop/09-cgv.png | mobile/09-cgv.png |

---

## Confrontation Figma -> site (frames full-page)

Frames top-level Figma recuperees via REST API `/v1/images/1rnDsdMOpsRjjBgMuOqcho`
et stockees dans `tests/figma-frames/`. Comparaison cote-a-cote dans `tests/visual-compare.html`.

| # | Page | Figma frame | Taille frame | Verdict | Commentaire |
|---|------|-------------|--------------|---------|-------------|
| 1 | `/` | `1:3` landing.png | 1512×5313 | DRIFT MINEUR | Section "Le Studio" : hierarchie visuelle moins marquee que Figma (portrait moins dominant, texte plus dense). Reste des sections (hero, approche, equipe, 5 raisons) match 1:1. |
| 2 | `/l-agence` | `51:6` l-agence.png | 1512×5313 | OK | Hero (image gauche + titre droite), 3 valeurs dark, "Notre mission" avec image, 4 membres equipe, form : tout aligne. |
| 3 | `/nos-expertises` | `52:18` nos-expertises.png | 1512×4342 | OK | Hero match, "Quatre expertises" en grid 2x2 avec numeros coral identiques, form identique. |
| 4 | `/nos-realisations` | `52:30` nos-realisations.png | 1512×4521 | OK | 3 projets (Froggy Gourmet, Madrona, ConfSnap) avec meme layout image-grid + description + tags d'expertise. |
| 5 | `/contact` | `52:42` contact.png | 1512×2282 | OK VISUEL / KO FONCTIONNEL | Layout hero (texte gauche + flowers droite), form, footer : visuel conforme. Bug JS critique non lie au design. |

**Methode** : Figma REST API `GET /v1/images/{fileKey}?ids={nodeId}&format=png&scale=1`
(scale=2 a declenche un timeout render sur les plus grandes frames).

---

## Confrontation Figma -> site (assets)

Les 25 PNG `figma/_api/images/` ont ete copies dans `frontend-astro/public/img/` (1:1).
Verification HTTP — toutes les images repondent 200 :

| Asset Figma | Page(s) site | Statut |
|---|---|---|
| logo.png | toutes (Nav) | 200 OK |
| hero-nice.png | / (hero bg) | 200 OK |
| hero-landing-2/3.png | (assets dispo, non utilises actuellement) | dispo |
| section-raisons.png | / | 200 OK (utilise via CSS bg) |
| section-studio.png | / | 200 OK |
| team-yana / adriano / flavie / jeanne.png | / + /l-agence | 200 OK (lazy load OK desktop) |
| agence-1.png | /l-agence (hero) | 200 OK |
| agence-2.png | /l-agence (Notre mission) | 200 OK |
| expertises-header.png | /nos-expertises (hero) | 200 OK |
| contact-hero.png | /contact (hero) | 200 OK |
| froggy-1..8.png | /nos-realisations (Froggy Gourmet) | 200 OK |
| madrona.png | /nos-realisations | 200 OK |
| confsnap-1/2.png | /nos-realisations | 200 OK |

**Frame "Renseignements" (formulaire contact)** : present dans le Figma sur 4 pages
(`l-agence` 84:95, `nos-expertises` 84:122, `nos-realisations` 85:148, `contact` 102:11).
La duplication du `<ContactForm>` sur ces 4 pages cote site est donc **conforme au design**.

---

## Issues & severite

### CRITIQUE — Formulaire contact : pas de JS, soumission HTML native

**Symptome** : un clic sur ENVOYER fait un POST navigationnel vers `/api/contact`.
- En `astro preview` (sans backend) → page 404.
- En docker compose → la page affiche le JSON brut renvoye par le backend (`{"success":true,"message":"..."}`).

**Cause** : `ContactForm.astro` declare un `<form action="/api/contact" method="POST">` sans listener `submit`.
Le backend attend AUSSI un header `X-CSRF-Token` (recupere via `GET /api/csrf-token`),
ce qui rend la soumission native impossible meme avec le backend.

**Impact** :
- Le formulaire **ne peut PAS fonctionner en l'etat**.
- Tout envoi reel echoue avec 403 ("Jeton de securite invalide").

**Fix recommande** : ajouter un `<script>` dans `ContactForm.astro` qui :
1. Au mount : `fetch('/api/csrf-token', { credentials: 'same-origin' })` -> stocke le token
2. Sur submit : `e.preventDefault()`, `fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': token }, credentials: 'same-origin', body: JSON.stringify(form) })`
3. Affiche `success` ou `errors[]` inline (region `aria-live="polite"`)

### MINEUR — favicon.ico manquant

Console : `GET /favicon.ico 404`.
Fix : ajouter `frontend-astro/public/favicon.ico` (peut etre derive de `logo.png`).

### MINEUR — Preload fonts non utilises immediatement

```
The resource http://localhost:4321/fonts/lato-400.ttf was preloaded using link preload but not used within a few seconds...
The resource http://localhost:4321/fonts/elsie-400.ttf was preloaded using link preload but not used within a few seconds...
```

**Cause** : `Layout.astro` declare `<link rel="preload" as="font" href="...">` sans `crossorigin` et/ou pour des poids non utilises au-dessus de la ligne de flottaison.

**Fix** : ajouter `crossorigin="anonymous"` aux preloads OU ne preloader que les graisses critiques (display 900 + body 400).

### NON-BUG — Cookie banner apparait au milieu des screenshots fullPage

Verification CSS : `position: fixed; bottom: 0; z-index: 1000` — conforme.
L'apparition au milieu du fullPage est un artefact Playwright (le screenshot stitching capture les elements fixes a leur position viewport initiale).
En navigation reelle, le banner est bien colle en bas.

### NON-BUG — Images team manquantes sur certains screenshots mobiles

Verification : `loading="lazy"` actif. Les fullPage Playwright sur mobile ne declenchent pas
toutes les intersection observers pour les images en bas de page.
Un `re-screenshot` apres `img.loading = 'eager'` confirme que les images chargent bien (HTTP 200, naturalWidth 740-1284).

---

## UX checks

| Check | Resultat |
|---|---|
| Skip link "Aller au contenu" | Present, fonctionnel (`#main`) |
| Cookie banner role=dialog | OK |
| Cookie banner ordre Refuser/Accepter | Refuser a gauche (outline), Accepter a droite (coral) — OK CNIL |
| Nav burger mobile | DOM present (`button.site-nav__toggle`), aria-expanded toggle present |
| Nav active state desktop | OK — soulignement coral sur la page courante |
| Form labels associes | OK (label for=id) |
| Footer links | OK — 4 liens legales fonctionnels |
| Console errors (hors form submit) | 0 sur les 9 pages |

---

## Annexes

- Screenshots desktop : `tests/screenshots/desktop/*.png` (10 fichiers, 1 redo nos-realisations eager)
- Screenshots mobile : `tests/screenshots/mobile/*.png` (9 fichiers)
- Figma reference assets : `figma/_api/images/*.png` (25 fichiers fragments)
- Figma frames full-page : `tests/figma-frames/*.png` (5 fichiers : landing, l-agence, nos-expertises, nos-realisations, contact)
- Page de comparaison interactive : `tests/visual-compare.html` (Figma full-frame vs site cote-a-cote)
