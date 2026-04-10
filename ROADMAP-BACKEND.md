# Zephyr Studio — Roadmap backend v2

> Ce document explique **ce qui serait fait pour le backend** si le projet passait du cadre académique à une mise en production réelle. La version livrée est volontairement minimale (Express 230 lignes, pas de base de données, emails via Mailpit/SMTP) parce qu'elle remplit le cahier des charges pédagogique. Mais elle présente plusieurs **limites UX et RGPD** qu'il faut nommer et savoir corriger.
>
> **Portée :** description concrète, chiffrée autant que possible, de la v2 backend. Ce document est versionné dans git parce qu'il fait partie de la soutenance — il démontre la capacité à penser au-delà du livrable.
>
> **Statut de la v1 :** livrée, fonctionnelle, évaluée.
> **Statut de la v2 :** décrite ici, non implémentée (hors périmètre académique).

---

## Table des matières

1. [Limites de la v1 — audit honnête](#1-limites-de-la-v1--audit-honnête)
2. [Objectifs v2](#2-objectifs-v2)
3. [Architecture cible](#3-architecture-cible)
4. [Persistance — pourquoi une base et laquelle](#4-persistance--pourquoi-une-base-et-laquelle)
5. [UX/UI — améliorations concrètes du formulaire](#5-uxui--améliorations-concrètes-du-formulaire)
6. [RGPD — passage au niveau production](#6-rgpd--passage-au-niveau-production)
7. [Sécurité — durcissement](#7-sécurité--durcissement)
8. [Observabilité et ops](#8-observabilité-et-ops)
9. [Ce qu'on n'ajoute PAS et pourquoi](#9-ce-quon-najoute-pas-et-pourquoi)
10. [Plan de migration v1 → v2](#10-plan-de-migration-v1--v2)
11. [Coût additionnel estimé](#11-coût-additionnel-estimé)

---

## 1. Limites de la v1 — audit honnête

### 1.1 Limites UX / UI

| # | Limite | Impact utilisateur |
|---|---|---|
| UX-1 | Validation uniquement côté navigateur (`required`, `minlength`) | Messages d'erreur génériques en anglais sur certains navigateurs, non stylés, non traduits |
| UX-2 | Pas de feedback inline sur les champs | L'utilisateur ne sait qu'à la soumission quels champs sont faux |
| UX-3 | Message de succès générique | Pas de référence de demande, pas de délai précis, pas d'email de confirmation |
| UX-4 | Pas d'email de confirmation au demandeur | L'utilisateur ne sait pas si son message est bien arrivé |
| UX-5 | Pas de pièce jointe possible | Les prospects qui veulent joindre un brief PDF / un cahier des charges doivent passer par email manuel |
| UX-6 | Pas de sauvegarde du formulaire en cas de perte de connexion | Un utilisateur qui rafraîchit perd ses 10 min de rédaction |
| UX-7 | Accessibilité partielle | Labels présents, mais pas de `aria-invalid`, pas d'annonce d'erreur pour lecteurs d'écran, focus management basique |
| UX-8 | Pas de compteur de caractères sur le `<textarea>` | L'utilisateur découvre la limite 2000 caractères seulement à la soumission |
| UX-9 | Pas d'auto-complétion intelligente | Uniquement les `autocomplete="name"` et `"email"` basiques |
| UX-10 | Pas de mode sombre respecté | Ignore `prefers-color-scheme` — non bloquant mais manque de soin |

### 1.2 Limites RGPD / juridiques

| # | Limite | Risque |
|---|---|---|
| GDPR-1 | **Pas de base de données** — les demandes ne vivent que dans la boîte email du destinataire | Impossible d'honorer un droit d'accès/rectification/effacement de manière systématique (art. 15-17 RGPD) |
| GDPR-2 | **Pas de preuve de consentement** — le booléen « consentement=true » est envoyé en email mais aucun horodatage signé, aucune version de politique, aucune trace d'IP/user agent | En cas de réclamation CNIL, Zephyr Studio ne peut pas démontrer que le consentement a bien été recueilli selon les art. 7 et 24 RGPD |
| GDPR-3 | **Pas de purge automatique** — les emails restent dans la boîte du destinataire jusqu'à suppression manuelle | La durée de conservation (3 ans) annoncée en politique n'est pas techniquement garantie |
| GDPR-4 | **Pas de registre des traitements** — art. 30 RGPD | Obligatoire dès 250 salariés, mais recommandé en deçà pour toute entité qui traite des données personnelles |
| GDPR-5 | **Pas de portail d'exercice des droits** — tout passe par `contact@zephyr-studio.fr` et un traitement humain | Acceptable pour une TPE mais non scalable ; risque de dépasser le délai d'un mois (art. 12(3)) |
| GDPR-6 | **Journaux serveur non anonymisés** — Traefik/Caddy loggent les IP complètes par défaut | Non conforme à la recommandation CNIL (anonymisation IP après 6 à 13 mois) |
| GDPR-7 | **Pas de distinction DPO vs contact général** — un seul email `contact@` | Si un DPO était désigné, il faudrait un point d'entrée dédié (non obligatoire ici mais bonne pratique) |
| GDPR-8 | **Rate limit par IP uniquement** (5 req / 15 min) | Un attaquant avec un pool d'IP peut saturer ; pas de rate limit par adresse email soumise |

### 1.3 Limites sécurité

| # | Limite | Risque |
|---|---|---|
| SEC-1 | **Pas de CAPTCHA** | Vulnérable aux bots basiques qui contournent le rate limit via IP rotation |
| SEC-2 | **Pas de détection de spam par contenu** | Pas de filtre sur des mots-clés, URLs, patterns de spam |
| SEC-3 | **SMTP configuré via variables d'environnement** mais pas de rotation automatique | Une clé SMTP exposée reste valide jusqu'à rotation manuelle |
| SEC-4 | **Pas de secrets manager** | Les secrets vivent dans `.env` plutôt que dans un vault chiffré |
| SEC-5 | **Pas de monitoring d'intrusion** | Aucune alerte en cas de tentative massive d'envoi ou d'accès anormal |

### 1.4 Limites ops / maintenance

| # | Limite | Risque |
|---|---|---|
| OPS-1 | Pas de health check actif côté infra (seulement endpoint `/api/health`) | Traefik ne sait pas redémarrer un backend qui répond 200 mais ne traite plus les mails |
| OPS-2 | Pas de backup | Même sans base, les logs Traefik sont précieux en cas d'incident ; aucune stratégie de sauvegarde n'est définie |
| OPS-3 | Pas de plan de reprise d'activité | Redéploiement est manuel |
| OPS-4 | Pas de tests automatisés backend | Le code Express n'a ni unit tests ni tests d'intégration |

---

## 2. Objectifs v2

La v2 backend doit résoudre ces 27 limites tout en restant **fidèle aux engagements initiaux** :

- 100 % européen (pas de sous-traitant US imposé)
- Mono-domaine (même routage Traefik)
- Coût annuel total sous 150 €/an
- Stack raisonnable maintenable par une équipe de 1-2 développeurs

---

## 3. Architecture cible

```
Internet
    ↓ HTTPS (443)
    ↓
┌──────────────────────────────────────────────────────────────┐
│  Traefik — reverse proxy + ACME + health checks actifs       │
│  Routes :                                                     │
│    /api/*            → Express (backend:3000)                 │
│    /api/captcha/*    → Friendly Captcha (vérif serveur)       │
│    /api/admin/*      → Express (auth JWT, portail RGPD)       │
│    /*                → Caddy (frontend:80)                    │
└──────────────────────────────────────────────────────────────┘
       │                          │                    │
       ↓                          ↓                    ↓
┌──────────────┐        ┌─────────────────────┐   ┌─────────┐
│  Express v2  │        │  Caddy              │   │  Astro  │
│  ├─ routes   │        │  Headers sécurité   │   │  build  │
│  ├─ zod      │        │  CSP stricte        │   └─────────┘
│  ├─ pino log │        │  HSTS preload       │
│  └─ prisma   │        └─────────────────────┘
└──────┬───────┘
       │
       ↓
┌──────────────────────────────────────────────────────────────┐
│  PostgreSQL 16 (container Docker, volume chiffré)            │
│  Tables :                                                     │
│    contact_requests                                          │
│    consent_ledger                                            │
│    rights_requests                                           │
│    audit_log                                                 │
└──────────────────────────────────────────────────────────────┘
       │
       ↓
┌──────────────┐        ┌─────────────────┐       ┌──────────┐
│  Mailpit dev │  XOR   │  Brevo SMTP     │       │  Uptime  │
│  (local)     │        │  (prod, Paris)  │       │  Kuma    │
└──────────────┘        └─────────────────┘       └──────────┘
```

Trois **nouveaux services** dans `docker-compose.yml` :
- `postgres` — base de données
- `uptime-kuma` — monitoring open source
- `backup-job` — cron job de dump PostgreSQL vers volume chiffré

---

## 4. Persistance — pourquoi une base et laquelle

### 4.1 Pourquoi une base devient nécessaire

La v1 envoie les demandes par email et c'est tout. Cela fonctionne, mais **brise 4 obligations RGPD** :

1. **Droit d'accès** (art. 15) : si un prospect demande « quelles données avez-vous sur moi ? », il faut pouvoir aller chercher dans un stockage structuré. Fouiller dans une boîte email n'est ni fiable ni exhaustif.
2. **Droit à l'effacement** (art. 17) : idem. Supprimer des emails manuellement laisse des traces (corbeille, backup, logs IMAP).
3. **Preuve du consentement** (art. 7(1)) : il faut pouvoir **prouver** que le consentement a été recueilli, avec date, version de la politique en vigueur, et moyen.
4. **Limitation de conservation** (art. 5(1)(e)) : il faut pouvoir purger automatiquement les données au bout de 3 ans.

Une base structurée résout les quatre d'un coup.

### 4.2 PostgreSQL 16

| Critère | PostgreSQL | MySQL | SQLite |
|---|---|---|---|
| Conformité RGPD (chiffrement at rest) | `pgcrypto` + FDE OS | OK | Plus limité |
| Types JSON natifs | oui (`jsonb`) | limité | oui |
| Open source sans ambiguïté | oui (PostgreSQL License) | Oracle-owned | oui |
| Volume réaliste pour une TPE | surdimensionné mais gratuit | idem | parfait |
| Backup simple | `pg_dump` | `mysqldump` | copie de fichier |
| Migrations versionnées | Prisma Migrate mature | idem | idem |

**Choix : PostgreSQL 16.** Surdimensionné pour notre volume (qq dizaines de demandes/mois), mais le jour où la TPE devient PME l'archi n'a pas à bouger. Budget disque : ~500 Mo hors backup.

**Alternative défendable : SQLite** pour rester ultra-léger. Écartée parce qu'elle complique la sauvegarde live et ne supporte pas bien la concurrence d'écriture (cas d'un backup simultané à une soumission).

### 4.3 Schéma SQL proposé

```sql
-- Demandes de contact
CREATE TABLE contact_requests (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ref             TEXT NOT NULL UNIQUE,         -- "ZS-2026-000042" affiché a l'utilisateur
  nom             TEXT NOT NULL,
  email           TEXT NOT NULL,
  telephone       TEXT,
  sujet           TEXT NOT NULL,
  message         TEXT NOT NULL,
  ip_anonymized   INET,                         -- /24 pour IPv4, /48 pour IPv6
  user_agent      TEXT,
  locale          TEXT,
  status          TEXT NOT NULL DEFAULT 'new',  -- new | in_review | closed | purged
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_interaction_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  purge_at        TIMESTAMPTZ NOT NULL          -- created_at + interval '3 years'
);

-- Registre des consentements (art. 7(1) RGPD : pouvoir prouver le consentement)
CREATE TABLE consent_ledger (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_request_id UUID REFERENCES contact_requests(id) ON DELETE CASCADE,
  policy_version  TEXT NOT NULL,                -- "2026-04-01" par exemple
  consent_text    TEXT NOT NULL,                -- texte exact presente a l'utilisateur
  granted         BOOLEAN NOT NULL,
  granted_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  ip_anonymized   INET,
  user_agent      TEXT,
  proof_hash      TEXT NOT NULL                 -- SHA-256(consent_text || granted_at || ip) — inviolable
);

-- Demandes d'exercice de droits (art. 15-22)
CREATE TABLE rights_requests (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           TEXT NOT NULL,
  right_type      TEXT NOT NULL,                -- access | rectification | erasure | portability | restriction | objection
  status          TEXT NOT NULL DEFAULT 'pending', -- pending | verified | fulfilled | rejected
  verification_token TEXT,                       -- envoye par email pour valider l'identite
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  fulfilled_at    TIMESTAMPTZ,
  notes           TEXT
);

-- Journal d'audit (traçabilité)
CREATE TABLE audit_log (
  id              BIGSERIAL PRIMARY KEY,
  event_type      TEXT NOT NULL,                -- contact_submitted | rights_exercised | data_purged | ...
  entity_id       UUID,
  actor           TEXT,                         -- 'user' | 'admin' | 'system'
  metadata        JSONB,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index pour les requetes frequentes
CREATE INDEX idx_contact_email ON contact_requests(email);
CREATE INDEX idx_contact_purge ON contact_requests(purge_at) WHERE status != 'purged';
CREATE INDEX idx_consent_contact ON consent_ledger(contact_request_id);
```

### 4.4 Job de purge automatique

Un cron quotidien (container léger `node` + `node-cron` ou directement `pg_cron`) :

```sql
-- Purge des demandes expirees (duree de conservation art. 5(1)(e))
UPDATE contact_requests
   SET nom = 'REDACTED',
       email = 'redacted@purged.local',
       telephone = NULL,
       message = 'REDACTED',
       status = 'purged'
 WHERE purge_at < now()
   AND status != 'purged';

-- Journal l'evenement
INSERT INTO audit_log (event_type, actor, metadata)
SELECT 'data_purged', 'system', jsonb_build_object('count', changes())
FROM ...;
```

**La ligne est conservée** avec `status='purged'` pour garder la traçabilité statistique, mais les champs personnels sont effacés. Cette technique s'appelle **anonymisation irréversible** et est acceptée par la CNIL pour respecter l'art. 17 tout en gardant un historique non nominatif.

---

## 5. UX / UI — améliorations concrètes du formulaire

### 5.1 Validation inline en temps réel

Rester sur une island Astro minimaliste (pas besoin de React). Validation côté client avec **Valibot** (plus léger que Zod côté client, ~1.5 kB gzip) :

```ts
import { object, string, email, minLength, maxLength, safeParse } from 'valibot';

const ContactSchema = object({
  nom: string([minLength(2), maxLength(100)]),
  email: string([email(), maxLength(255)]),
  telephone: string([maxLength(30)]),
  sujet: string([minLength(1)]),
  message: string([minLength(10), maxLength(2000)]),
  consentement: boolean(),
});

// Validation à chaque blur — feedback inline
input.addEventListener('blur', () => {
  const result = safeParse(ContactSchema, data);
  if (!result.success) {
    showFieldError(field, result.issues[0].message);
  }
});
```

**Gains UX** :
- Messages d'erreur **en français, contextuels** ("Le message doit contenir au moins 10 caractères, il en contient 7")
- `aria-invalid="true"` + `aria-describedby="field-error"` pour les lecteurs d'écran
- Compteur de caractères live sur le `<textarea>`
- État `in-progress`, `valid`, `invalid`, `disabled` stylé proprement

### 5.2 Page de confirmation avec référence

Au lieu d'un message inline « votre demande a bien été envoyée », on redirige vers `/contact/confirmation?ref=ZS-2026-000042`. La page affiche :

- Numéro de référence formaté et copiable
- Récap des informations soumises (en lecture seule)
- Délai de réponse annoncé (ex : « Nous vous répondrons sous 48 h ouvrées »)
- CTA secondaire : « Modifier ma demande » / « Nouvelle demande »

**Gain RGPD** : l'utilisateur peut citer la référence en cas de droit d'accès ultérieur.

### 5.3 Email de confirmation au demandeur

Envoi d'un email transactionnel au demandeur dès validation backend :

```
Objet : [Zephyr Studio] Demande reçue — ZS-2026-000042

Bonjour {nom},

Nous avons bien reçu votre demande du {date} à {heure}.

Récapitulatif :
  Motif   : {sujet}
  Message : {extrait 200 caractères...}

Nous vous répondrons sous 48 heures ouvrées.

Vous pouvez exercer vos droits RGPD (accès, rectification, effacement,
portabilité) à tout moment en répondant à ce message ou en écrivant à
contact@zephyr-studio.fr en citant la référence ZS-2026-000042.

Politique de confidentialité : https://zephyr-studio.fr/politique-confidentialite
```

**Gain UX** : rassurant, l'utilisateur a une trace écrite.
**Gain RGPD** : satisfait l'art. 13 (information du demandeur) de manière pro-active, pas seulement en renvoyant à la politique.

### 5.4 Pièce jointe (brief PDF, cahier des charges)

Ajout d'un champ `<input type="file">` avec :
- Taille max 10 Mo
- Formats acceptés : PDF, DOCX, ODT, ZIP, images
- Upload vers S3-compatible européen (Scaleway Object Storage ou Wasabi Frankfurt)
- URL signée courte durée dans l'email interne

**Gains** : les prospects n'ont plus besoin d'envoyer un email séparé avec leur brief.

### 5.5 Honeypot anti-bot

Ajout d'un champ `<input type="text" name="website" tabindex="-1">` caché en CSS (`display:none` ou `position:absolute; left:-9999px`). Les bots remplissent tout, les humains ne le voient pas. Si ce champ est rempli à la soumission, le backend rejette silencieusement.

**Coût : 0 €, 3 lignes de code, 90 % des bots basiques éliminés.**

### 5.6 CAPTCHA européen : Friendly Captcha

**Pourquoi pas reCAPTCHA** : Google, États-Unis, envoie des données comportementales à Google, incompatible avec le narratif 100 % européen.

**Friendly Captcha** (friendlycaptcha.com) : société allemande, proof-of-work côté client (l'utilisateur ne voit aucune énigme), conforme RGPD sans consentement (pas de tracking), gratuit jusqu'à 1 000 validations/mois.

Intégration :

```html
<div class="frc-captcha" data-sitekey="..."></div>
```

Backend : appel serveur-à-serveur vers l'API Friendly Captcha pour valider le token.

### 5.7 Sauvegarde locale en cours de saisie

`localStorage` pour sauvegarder les champs toutes les 2 secondes. Si l'utilisateur rafraîchit accidentellement, un bandeau propose : « Vous avez une saisie en cours, la restaurer ? ».

**Attention RGPD** : le `localStorage` est du stockage technique exempté de consentement (même régime que le cookie `zephyr_consent`) tant qu'il est limité au formulaire en cours et vidé à la soumission.

### 5.8 Accessibilité WCAG 2.1 AA

Audit complet :
- Contraste min 4.5:1 sur tous les textes
- Focus visible sur tous les interactifs (actuel : manque sur certains boutons)
- Navigation au clavier testée
- Lecteurs d'écran : NVDA + VoiceOver
- Annonce des erreurs via `role="alert"` dynamique
- Tests automatiques avec `axe-core` en CI

---

## 6. RGPD — passage au niveau production

### 6.1 Registre des traitements (art. 30)

Fichier Markdown versionné dans `docs/registre-traitements.md`, exportable en PDF. Un traitement par section, avec les 9 champs obligatoires de l'art. 30(1) :

1. Nom et coordonnées du responsable
2. Finalités du traitement
3. Catégories de personnes concernées
4. Catégories de données personnelles
5. Catégories de destinataires
6. Transferts hors UE
7. Durées de conservation
8. Mesures de sécurité (référence à la politique de sécurité)
9. (Optionnel) DPO si désigné

**Traitements identifiés pour Zephyr Studio** :
- T1 : gestion des demandes de contact (formulaire)
- T2 : mesure d'audience (si consenti)
- T3 : publicité ciblée (si consentie)
- T4 : journalisation technique (logs serveur)
- T5 : exercice des droits RGPD

### 6.2 Portail d'exercice des droits

Une page `/mes-donnees` accessible via double opt-in :

1. L'utilisateur entre son email.
2. Un token signé est envoyé par email avec un lien valide 1 heure.
3. Après clic, il accède à une vue read-only de toutes ses données stockées.
4. Il peut **télécharger en JSON** (droit de portabilité art. 20) ou **demander l'effacement** (art. 17) d'un clic.

Cela automatise 80 % des demandes courantes et soulage le traitement humain.

### 6.3 Preuve de consentement horodatée

À chaque soumission, insertion dans `consent_ledger` avec :
- Texte **exact** du consentement tel qu'affiché (pas une référence qui peut changer)
- Horodatage serveur
- IP anonymisée (`/24` IPv4 ou `/48` IPv6 — suffisamment précis pour l'audit, sans garder l'IP complète)
- User agent
- **Hash SHA-256** de `(consent_text || granted_at || ip)` — rend toute altération ultérieure détectable

En cas de contrôle CNIL, on peut exporter ce registre et prouver que chaque consentement a bien été donné, à telle date, sur telle version de la politique, avec tel texte.

### 6.4 Anonymisation des logs

Logs Traefik/Caddy configurés pour **hasher immédiatement** l'IP avec un sel rotatif :

```yaml
# traefik.yml
accessLog:
  filters:
    statusCodes: ["400-599"]
  fields:
    headers:
      names:
        X-Forwarded-For: "drop"
```

Pour Caddy :
```
log {
  format filter {
    wrap json
    fields {
      request>remote_ip ip_mask 24 56
    }
  }
}
```

**Résultat** : les logs gardent une granularité réseau exploitable (bloc /24) sans jamais stocker d'IP identifiante individuellement. Conforme à la recommandation CNIL sur les logs applicatifs.

### 6.5 DPIA (analyse d'impact) légère

Même si aucun traitement ne déclenche l'obligation formelle d'une DPIA (art. 35 — uniquement si risque élevé), on rédige une **DPIA volontaire** synthétique en annexe du registre des traitements. Cela démontre la démarche « privacy by design » (art. 25) au jury et à toute autorité de contrôle.

Contenu minimal :
- Description du traitement (formulaire + analytics)
- Évaluation de la nécessité et de la proportionnalité
- Évaluation des risques (faibles pour les demandes de contact, modérés pour les cookies marketing)
- Mesures de réduction des risques (consentement, minimisation, chiffrement, purge)

---

## 7. Sécurité — durcissement

### 7.1 Gestion des secrets

- `.env` abandonné en prod au profit de **Docker Secrets** (via `docker-compose`) ou **SOPS** (Mozilla) pour chiffrer les secrets au repos dans git.
- Rotation automatique trimestrielle des clés SMTP (script `rotate-smtp.sh`).
- Principe **« aucun secret en clair dans git »** appliqué par un pre-commit hook (`detect-secrets`).

### 7.2 CSP (Content-Security-Policy) stricte

Configurée dans Caddy :

```
header Content-Security-Policy "
  default-src 'self';
  script-src 'self' 'nonce-{random}' https://www.googletagmanager.com;
  connect-src 'self' https://www.google-analytics.com;
  img-src 'self' data: https:;
  font-src 'self';
  style-src 'self' 'unsafe-inline';
  frame-ancestors 'none';
  base-uri 'self';
  form-action 'self';
"
```

Nonces générés par page pour éviter le `'unsafe-inline'` sur les scripts. Test de la politique avec `csp-evaluator.withgoogle.com`.

### 7.3 HSTS preload

```
header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload"
```

Puis soumission à la [liste de preload Chromium](https://hstspreload.org/) pour forcer HTTPS au niveau du navigateur, sans jamais tolérer de premier accès HTTP.

### 7.4 Fail2ban au niveau hôte

Sur la VM Scaleway, installation de `fail2ban` qui scanne les logs Traefik et bannit automatiquement (pour 24 h) les IP qui dépassent 20 requêtes 4xx ou 5xx en 5 minutes.

### 7.5 Validation par Zod côté serveur

Remplacement de la validation manuelle par **Zod** (ou Valibot côté serveur) pour une cohérence parfaite entre validation client et serveur :

```ts
import { z } from 'zod';

const ContactSchema = z.object({
  nom: z.string().min(2).max(100),
  email: z.string().email().max(255),
  telephone: z.string().max(30).optional(),
  sujet: z.enum(['branding', 'uxui', 'dev', 'social', 'autre']),
  message: z.string().min(10).max(2000),
  consentement: z.literal(true),
});

app.post('/api/contact', (req, res) => {
  const parsed = ContactSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ errors: parsed.error.flatten() });
  }
  // ... traitement
});
```

**Gain** : un seul schéma partagé entre front et back, erreurs typées, impossible d'oublier un champ.

### 7.6 Journal d'audit signé

Toute opération sensible (création de demande, exercice de droit, purge) est loggée dans `audit_log` avec un hash chaîné (chaque entrée contient le hash de la précédente). Technique **blockchain-light** qui rend l'altération détectable sans l'overhead d'une vraie blockchain.

---

## 8. Observabilité et ops

### 8.1 Uptime Kuma

Container Docker open source, interface web de monitoring. Configuré pour :
- Ping `/api/health` toutes les 60 secondes
- Vérifier le certificat TLS 7 jours avant expiration
- Alerter par email (relai SMTP interne) en cas d'incident

**Coût : 0 € (self-hosted).**

### 8.2 Pino pour les logs applicatifs

Remplacement de `console.log` par **Pino** (`pino` + `pino-pretty` en dev) :
- Logs JSON structurés en prod, lisibles par Grafana Loki si besoin plus tard
- Niveau configurable (`LOG_LEVEL=info` par défaut, `debug` en dev)
- Redaction automatique des champs sensibles (`password`, `token`, `authorization`)

### 8.3 Backups PostgreSQL

Cron quotidien qui lance `pg_dump` compressé vers un volume Docker monté. Rotation : garder 7 dumps journaliers + 4 hebdomadaires + 3 mensuels = 14 backups max.

Envoi **optionnel** vers un bucket Scaleway Object Storage (Paris) avec chiffrement côté client (SOPS) — pour une vraie DR, pas hors périmètre Scaleway.

### 8.4 Tests automatisés

**Backend** : Vitest + Supertest :
- Unit tests : `validateContact()`, `sanitize()`, logique CSRF, purge job
- Tests d'intégration : scénarios complets (submit → DB → email) contre un Postgres éphémère
- Couverture cible : 80 % sur le backend (les sanity checks suffisent, pas besoin de 100 %)

**Frontend** : Playwright :
- Scénario happy path (formulaire rempli, submit, page confirmation)
- Scénario erreur (CSRF invalide, rate limit, champ manquant)
- Scénario accessibilité (`axe-core` sur chaque page)

### 8.5 CI/CD minimale

GitHub Actions (ou Forgejo Actions si on veut rester hors US) :
1. Lint (`eslint`, `prettier --check`)
2. Tests (`npm test` backend + Playwright)
3. Build Docker
4. Push sur registry Scaleway Container Registry
5. Déploiement SSH vers la VM prod (via Ansible ou script simple)

---

## 9. Ce qu'on n'ajoute PAS et pourquoi

Liste des tentations qu'on **refuse** pour rester dans l'esprit minimaliste du projet :

| Non ajouté | Pourquoi |
|---|---|
| Authentification OAuth / comptes utilisateurs | Hors périmètre — site vitrine, pas d'espace client |
| CMS type Strapi / Payload pour éditer les pages | Les pages sont figées, un dev pousse une MR quand il faut changer |
| Recherche full-text | Site de 9 pages, inutile |
| Chat en direct / support | Hors périmètre commercial |
| Multi-langue (i18n) | Site francophone uniquement |
| A/B testing | Pas de volume, pas de sens statistique |
| Paiement en ligne | Zephyr Studio vend par devis signé, pas d'e-commerce |
| Newsletter / marketing automation | Hors périmètre, et ajouterait une nouvelle base légale à gérer |
| CRM intégré | Un vrai CRM externe (Hubspot EU ou Axonaut) est plus raisonnable qu'un CRM maison |
| Analytics interne custom | Matomo pourrait remplacer GA4 mais ajoute un service à maintenir |

**Principe** : *YAGNI* (You Aren't Gonna Need It). Chaque service ajouté est une dette technique et une surface d'attaque supplémentaire.

---

## 10. Plan de migration v1 → v2

Ordre de priorité décroissante. Chaque étape est indépendante et apporte de la valeur, on peut s'arrêter à n'importe quel numéro si le budget ou le temps se tend.

### Priorité 1 — RGPD critique
1. **Ajout PostgreSQL + persistance des demandes** (GDPR-1, GDPR-3)
2. **Consent ledger avec preuve horodatée** (GDPR-2)
3. **Job de purge automatique à 3 ans** (GDPR-3)
4. **Anonymisation des logs IP** (GDPR-6)

### Priorité 2 — UX critique
5. **Page de confirmation + référence** (UX-3)
6. **Email de confirmation au demandeur** (UX-4)
7. **Validation inline avec Valibot** (UX-1, UX-2, UX-7)
8. **Compteur de caractères textarea** (UX-8)

### Priorité 3 — Sécurité
9. **Friendly Captcha** (SEC-1)
10. **CSP stricte + HSTS preload** (durcissement)
11. **Fail2ban sur la VM** (SEC-5)
12. **Secrets via SOPS ou Docker Secrets** (SEC-3, SEC-4)

### Priorité 4 — Ops
13. **Uptime Kuma + alertes email** (OPS-1)
14. **Backups PostgreSQL automatiques** (OPS-2)
15. **Tests Vitest + Playwright** (OPS-4)
16. **CI/CD GitHub Actions** (OPS-3)

### Priorité 5 — RGPD nice-to-have
17. **Portail d'exercice des droits** (GDPR-5)
18. **Registre des traitements versionné** (GDPR-4)
19. **DPIA légère rédigée** (privacy by design)

### Priorité 6 — UX nice-to-have
20. **Pièce jointe dans le formulaire** (UX-5)
21. **Sauvegarde localStorage** (UX-6)
22. **Audit accessibilité WCAG 2.1 AA** (UX-7)

---

## 11. Coût additionnel estimé

Sur la base des choix ci-dessus, en gardant Scaleway comme hébergeur et en restant 100 % européen :

| Poste | Coût / mois | Coût / an | Note |
|---|---|---|---|
| VM Scaleway DEV1-S (existante) | 5,90 € | 70,80 € | déjà dans la v1 |
| Upgrade vers PRO2-XS (2 vCPU, 4 Go, 40 Go) | +4,10 € | +49,20 € | marge pour PostgreSQL + monitoring |
| Scaleway Object Storage (backups + pièces jointes) | ~1,00 € | ~12,00 € | 75 Go inclus gratuits, puis 0,012 €/Go |
| Friendly Captcha | 0 € | 0 € | plan gratuit suffit (1000/mois) |
| Brevo SMTP (ex-Sendinblue, FR) | 0 € | 0 € | plan gratuit 300 emails/jour |
| Uptime Kuma | 0 € | 0 € | self-hosted sur la même VM |
| Nom de domaine `.fr` | ~0,60 € | ~7,00 € | Gandi / OVH / Scaleway domains |
| Certificat TLS | 0 € | 0 € | Let's Encrypt via Traefik |
| **Total v2** | **~12 €** | **~140 €/an** | |

**Écart avec la v1 : +5 €/mois soit +60 €/an.** Cet écart finance la **conformité RGPD de niveau production**, le monitoring, les backups et les tests automatisés. Défendable.

---

## Conclusion

La v1 livrée en cours académique est **fonctionnelle et conforme au minimum légal**. Elle démontre la maîtrise des concepts (CSRF, consentement CNIL, mentions légales, architecture Docker mono-domaine).

La v2 décrite dans ce document montre que l'équipe **sait aller plus loin** : elle identifie précisément les 27 limites de la v1, propose des correctifs concrets et chiffrés, et respecte les engagements initiaux (100 % européen, mono-domaine, coût maîtrisé).

Dans une vraie mise en production pour un vrai client, **les priorités 1 à 4 sont obligatoires** avant toute ouverture publique. Les priorités 5 et 6 peuvent être étalées sur plusieurs mois.

Ce document ne décrit **pas** un vœu pieux. Chaque choix est motivé, chaque brique existe déjà en open source, chaque coût est vérifié. Une équipe junior peut livrer la v2 en 6 à 10 semaines de travail effectif.

---

*Pour toute question ou pour discuter d'une priorité différente, voir `JUSTIFICATIONS-CHOIX.md` qui contient le raisonnement juridique sous-jacent, et `HEBERGEUR-BENCHMARK.md` qui justifie le choix infrastructure.*
