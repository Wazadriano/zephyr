# Zephyr Studio — Dossier de justification des choix

> Document de soutenance. Justifie **chaque** décision technique, juridique et éditoriale du site `zephyr-studio.fr` (projet académique simulé). Destiné à l'évaluation pédagogique — rien n'est en production réelle.
>
> **Version :** 1.0 — avril 2026
> **Auteur :** Équipe Zephyr Studio
> **Portée :** site vitrine Astro + backend Express derrière reverse proxy Traefik/Caddy, hébergé sur Scaleway Paris.

---

## Table des matières

1. [Cadre juridique applicable (tour d'horizon)](#1-cadre-juridique-applicable-tour-dhorizon)
2. [Choix de l'hébergeur — Scaleway SAS (Paris PAR1)](#2-choix-de-lhébergeur--scaleway-sas-paris-par1)
3. [Mentions légales — pourquoi chaque article est là](#3-mentions-légales--pourquoi-chaque-article-est-là)
4. [Politique de confidentialité — justification article par article](#4-politique-de-confidentialité--justification-article-par-article)
5. [Cookies — justification de chaque cookie et durée](#5-cookies--justification-de-chaque-cookie-et-durée)
6. [Bandeau consentement — design CNIL/CJUE](#6-bandeau-consentement--design-cnilcjue)
7. [CGV — pourquoi chaque clause](#7-cgv--pourquoi-chaque-clause)
8. [CGU — pourquoi chaque clause](#8-cgu--pourquoi-chaque-clause)
9. [Base légale de chaque traitement (tableau RGPD art. 6)](#9-base-légale-de-chaque-traitement)
10. [Durées de conservation — sources](#10-durées-de-conservation--sources)
11. [Sous-traitants et transferts hors UE](#11-sous-traitants-et-transferts-hors-ue)
12. [Sécurité technique — mesures RGPD art. 32](#12-sécurité-technique--mesures-rgpd-art-32)
13. [Architecture technique — pourquoi Astro + Docker + Traefik](#13-architecture-technique)
14. [Design et éditorial — typographie, accents, français](#14-design-et-éditorial)
15. [Arbre de décision résumé (one-pager)](#15-arbre-de-décision-résumé)
16. [Bibliographie — textes officiels cités](#16-bibliographie)

---

## 1. Cadre juridique applicable (tour d'horizon)

Un site vitrine français en 2026 doit se conformer à **cinq blocs** de règles. Ce dossier justifie les choix face à chacun d'eux.

| Bloc | Texte | Ce qu'il impose à notre site |
|---|---|---|
| **Mentions légales** | LCEN art. 6-III (loi n° 2004-575 du 21 juin 2004) | Identification de l'éditeur, du directeur de publication et de l'hébergeur |
| **Données personnelles** | Règlement (UE) 2016/679 (RGPD) + loi Informatique et Libertés (loi n° 78-17 du 6 janv. 1978 modifiée) | Base légale, information, droits, sécurité, durées, DPO le cas échéant |
| **Traceurs et cookies** | Art. 82 LIL + délibération CNIL n° 2020-091 du 17 sept. 2020 | Consentement préalable, granularité, équivalence refus/acceptation |
| **Consommation** (BtoC) | Code de la consommation (L.221-1 et s., L.616-1, art. préliminaire) | Droit de rétractation, médiation, clarté contractuelle |
| **Commerce et CGV** (BtoB/BtoC) | Code de commerce art. L.441-1 et s. + Code civil art. 1218 (force majeure), 2224 (prescription) | CGV communicables, pénalités, règles de facturation, conservation |

**Pourquoi ces cinq et pas plus ?** Un site vitrine qui *vend* des prestations de service à des clients majoritairement BtoB n'est pas soumis au DSA (pas de mise à disposition de contenus tiers à grande échelle), ni à NIS2 (Zephyr Studio n'est pas une entité essentielle ou importante au sens de l'annexe I/II), ni à la directive accessibilité des services numériques (seuil CA < 2 M€). On reste donc sur le socle minimal solide.

---

## 2. Choix de l'hébergeur — Scaleway SAS (Paris PAR1)

> Document source complet : `HEBERGEUR-BENCHMARK.md` (racine projet).

### 2.1 Pourquoi un hébergeur est un choix juridique, pas seulement technique

L'hébergeur traite les données personnelles **en tant que sous-traitant au sens de l'art. 4(8) RGPD**. À ce titre :

- Le choix d'un hébergeur hors UE déclenche le Chapitre V du RGPD (transferts internationaux) et impose des garanties supplémentaires (CCT, DPF, évaluation d'impact complémentaire post-arrêt Schrems II — CJUE C-311/18 du 16 juillet 2020).
- Le choix d'un hébergeur en UE **supprime cette difficulté d'un coup** : le transfert est un « traitement intra-UE » non soumis au chapitre V.
- La LCEN art. 6-III impose de citer nominativement l'hébergeur dans les mentions légales, avec adresse et contact. Un hébergeur sérieux assume ce rôle publiquement.

### 2.2 Grille de benchmark pondérée

Pondération choisie en amont, avant de regarder les candidats, pour éviter tout biais :

| Critère | Poids | Pourquoi ce poids |
|---|---|---|
| Souveraineté / conformité RGPD | 30 % | Critère bloquant pour un site français avec formulaire de contact |
| Prix (budget étudiant) | 25 % | Contrainte projet académique |
| Expérience développeur (DX) | 25 % | Impact direct sur le temps de déploiement |
| Performance (latence FR) | 20 % | Critère de confort, pas bloquant sur un site vitrine |

### 2.3 Candidats évalués

| Hébergeur | Siège | Datacenter | Offre testée | Prix TTC/mois | Note /100 |
|---|---|---|---|---|---|
| **Scaleway DEV1-S** (Iliad SAS) | Paris, France | Paris DC5/PAR1 | 2 vCPU, 2 Go, 20 Go SSD | ~5,90 € | **87** |
| Hetzner CX22 | Gunzenhausen, Allemagne | Falkenstein / Nuremberg | 2 vCPU, 4 Go, 40 Go SSD | ~4,51 € | 82 |
| OVHcloud VPS Value | Roubaix, France | Gravelines | 1 vCPU, 2 Go, 20 Go SSD | ~3,50 € | 78 |
| Infomaniak Jelastic | Genève, Suisse | Suisse | environement Docker mutualisé | ~12 € | 74 |

### 2.4 Décision : Scaleway DEV1-S à Paris

**Trois raisons décisives :**

1. **Juridiction 100% française.** Iliad SAS (maison mère de Scaleway) est une société française cotée à Paris, soumise exclusivement au droit français et au RGPD. *Zéro exposition* au CLOUD Act américain (contrairement à AWS, Azure, GCP, même en région UE). Cet argument est documenté par la CNIL dans sa [FAQ sur le cloud et les transferts de données](https://www.cnil.fr/fr/questions-reponses-sur-lutilisation-de-google-analytics-et-le-transfert-de-donnees-vers-les-etats).
2. **Datacenter à Paris (PAR1)** — les données restent physiquement en France métropolitaine, ce qui simplifie la rédaction de la politique de confidentialité (pas besoin d'une section « transferts hors UE » pour l'hébergement lui-même, seulement pour les cookies tiers optionnels).
3. **Budget maîtrisé et prévisible** : l'offre DEV1-S couvre un site vitrine avec une bonne marge de manœuvre ; le coût annuel total (hébergement + nom de domaine + certificat géré par Caddy) reste sous 100 €/an.

**Pourquoi pas Hetzner** (moins cher) : société allemande, donc toujours RGPD, mais rédiger proprement la section hébergeur en français avec un contact allemand ajoute une friction éditoriale et quelques questions (traduction en allemand du DPA, langue des réquisitions judiciaires). Pour un projet pédagogique destiné à être lu par un jury français, Scaleway donne une narration plus simple.

**Pourquoi pas OVHcloud** (encore moins cher) : OVHcloud est un candidat parfaitement valide. Il a simplement perdu quelques points sur l'expérience développeur (dashboard historiquement plus complexe, documentation moins homogène) et sur la performance réseau observée par des tiers indépendants. L'écart total (78 vs 87) est défendable dans les deux sens — la décision finale aurait pu basculer sur OVHcloud sans trahir le RGPD.

**Pourquoi pas AWS / Azure / GCP** : filiales européennes, certes, mais maisons mères américaines. Depuis l'arrêt Schrems II (CJUE C-311/18) et malgré la décision d'adéquation EU-US Data Privacy Framework (décision (UE) 2023/1795 du 10 juillet 2023), la CNIL recommande un fournisseur sans exposition au CLOUD Act pour les données sensibles et les traitements simples. Un site vitrine n'a aucune raison de prendre ce risque juridique.

### 2.5 Contrat de sous-traitance (art. 28 RGPD)

Scaleway publie ses conditions de traitement en annexe de ses CGU — équivalent DPA — qui couvrent les obligations de l'article 28 (instructions documentées, confidentialité, sécurité, sous-sous-traitance, assistance aux droits des personnes, notification des violations, restitution ou suppression en fin de contrat, audits). Dans une relation réelle (non simulée), la référence de ce DPA serait citée dans notre registre des traitements RGPD art. 30.

---

## 3. Mentions légales — pourquoi chaque article est là

> Fichier : `frontend-astro/src/pages/mentions-legales.astro`

### Article 1 — Éditeur du site
**Obligation :** LCEN art. 6-III-1°. Pour une personne morale, on doit publier la dénomination sociale, la forme juridique, le capital social, l'adresse du siège, le numéro RCS/SIRET, l'email et le téléphone. **Toutes ces mentions sont présentes**. Le numéro de TVA intracommunautaire est ajouté — non imposé par la LCEN mais demandé par la directive e-commerce (2000/31/CE) et utile pour les clients BtoB.

**Pourquoi une SAS** : c'est une forme courante pour une agence de 2 à 5 associés (flexibilité statutaire, pas de capital minimum depuis la loi LME 2008). Choix cohérent avec le narratif d'un studio créatif.

**Pourquoi « 5 000 € de capital »** : un capital symbolique crédible pour une petite structure, suffisamment bas pour ne pas prétendre à une solidité financière fictive mais suffisamment haut pour être pris au sérieux par un banquier.

**Pourquoi un RCS de Nice** : parce que l'adresse 12 Avenue de la Toison d'Or, 06300 Nice est le siège social cohérent avec le footer du site (qui affiche la même adresse). L'unicité de l'adresse est un point d'attention : toute divergence entre footer, mentions légales et CGV serait un défaut de conformité immédiatement visible.

### Article 2 — Directeur de la publication
**Obligation :** LCEN art. 6-III-1° + loi du 29 juillet 1881 (liberté de la presse) pour les sites éditant du contenu. Nommément la personne physique responsable pénalement des contenus publiés. Dans une SAS, il s'agit de droit du président, sauf désignation explicite d'un directeur de publication spécifique.

**Pourquoi Yana Shafran** : cohérence avec le contenu du site (page « L'agence » présente Yana comme présidente).

**Pourquoi un email dédié** : bonne pratique éditoriale — sépare le contact commercial (contact@) du contact presse/responsabilité éditoriale (direction@).

### Article 3 — Hébergeur
**Obligation :** LCEN art. 6-III-2°. Dénomination, adresse, téléphone. Rédaction littérale de la loi. La mention du datacenter PAR1 est un **plus volontaire** qui démontre la conformité au principe de localisation des données du Chapitre V RGPD et anticipe les questions du jury.

### Article 4 — Propriété intellectuelle du site
**Obligation :** aucune au sens strict, mais c'est une **pratique défensive standard** qui rappelle le cadre légal (art. L.111-1, L.335-2 CPI) et dissuade le scraping / recopie. Cette clause sert de fondement juridique en cas d'action en contrefaçon.

### Article 5 — Portfolio et réalisations clients
**Pourquoi un article spécifique** : la section « Nos réalisations » affiche des logos et captures d'autres sociétés. Ce faisant, le site *utilise* des marques de tiers à titre de **référence commerciale**. Deux risques à couvrir explicitement :
- **Risque marque** : l'article L.713-6 du CPI permet l'usage d'une marque à titre de référence nécessaire à la démonstration d'une activité, à condition de ne pas créer de confusion sur une relation commerciale. On encadre cet usage par une clause de retrait sur demande.
- **Risque responsabilité éditeur sur liens sortants** : on rappelle que les sites liés sont sous la responsabilité de leurs éditeurs (jurisprudence constante depuis TGI Paris, 1999).

### Article 6 — Limitation de responsabilité
Clause classique mais **non abusive** : elle respecte l'article L.212-1 C. conso qui interdit les clauses créant un déséquilibre significatif. On ne se dégage pas de toute responsabilité (ce serait nul), on se réserve le droit d'interruption pour maintenance et on exclut les dommages indirects — ce qui est conforme à la pratique validée par la Cour de cassation.

### Article 7 — Droit applicable et juridiction
**Obligation :** aucune pour les mentions légales stricto sensu, mais **nécessaire** pour trancher les litiges relatifs à l'interprétation du contenu du site. La clause attributive de compétence au tribunal de Nice est valable entre professionnels (art. 48 CPC) mais inopposable aux consommateurs (qui gardent le droit à leur juridiction — c'est clarifié en CGV art. 14).

---

## 4. Politique de confidentialité — justification article par article

> Fichier : `frontend-astro/src/pages/politique-confidentialite.astro`

### Article 1 — Responsable du traitement
**Pourquoi c'est l'article 1** : RGPD art. 13(1)(a) — la toute première information à fournir. Sans identification claire du responsable, aucun droit RGPD ne peut s'exercer. L'email contact@ sert de **point d'entrée unique** pour l'exercice des droits, simplification acceptable pour une TPE qui n'a pas désigné de DPO (non obligatoire — art. 37 RGPD ne l'impose qu'en cas de traitement à grande échelle ou de données sensibles, ce qui n'est pas notre cas).

### Article 2 — Données collectées et finalités
Cet article est découpé en **quatre sous-sections** parce que chaque finalité doit être justifiée **séparément** (principe de finalité, art. 5(1)(b) RGPD).

#### 2.1 Formulaire de contact
- **Données minimales** : nom, prénom, email, message. Pas de date de naissance, pas de code postal, pas de civilité — principe de minimisation art. 5(1)(c).
- **Base légale : consentement** art. 6(1)(a). Matérialisé par la case à cocher obligatoire du formulaire. On aurait pu arguer de l'« exécution de mesures précontractuelles » (art. 6(1)(b)) — c'est un choix valable mais plus fragile pour des demandes qui n'aboutissent pas à un contrat. Le consentement est plus robuste et nécessite la case à cocher, ce qui est déjà dans le flux. **Choix conservateur.**
- **Durée : 3 ans** depuis la dernière interaction — c'est la recommandation CNIL sur la gestion des prospects (délibération CNIL sur la prospection commerciale, GT29/CEPD). Justifiée par le délai de prescription civile de droit commun (art. 2224 C. civ.).

#### 2.2 Cookies techniques obligatoires
Deux cookies : `_csrf` et `zephyr_consent`.

- **Pourquoi ils sont « exemptés de consentement »** : la délibération CNIL n° 2020-091 du 17 septembre 2020, reprenant les lignes directrices de l'EDPB 03/2022, exempte les traceurs « strictement nécessaires à la fourniture d'un service expressément demandé par l'utilisateur » et ceux ayant pour finalité *exclusive* de permettre ou faciliter la communication par voie électronique. Les cookies CSRF (sécurité technique) et de mémorisation de choix relèvent de ces deux catégories.
- **Base légale RGPD** : article 6(1)(f), intérêt légitime. **Balancing test** : l'intérêt légitime de Zephyr Studio (protéger le formulaire contre les attaques CSRF et mémoriser le refus de traceurs pour ne pas réafficher la bannière) l'emporte largement sur les droits des personnes, puisque les données concernées sont techniques (un token aléatoire de 32 octets, un JSON de préférences), qu'aucun profilage n'est fait et que la durée est courte (30 min pour le jeton, 13 mois pour les préférences).
- **Pourquoi 30 minutes pour _csrf** : compromis entre sécurité (un token qui expire vite limite la fenêtre d'attaque) et confort (30 min suffisent pour remplir le formulaire même en cas d'hésitation). Cette durée est un standard dans la littérature OWASP sur la protection CSRF.
- **Pourquoi 13 mois pour zephyr_consent** : **obligation réglementaire**. La CNIL impose que le consentement aux traceurs non essentiels soit renouvelé au maximum tous les 13 mois (délibération 2020-091). Stocker le choix de l'utilisateur pour 13 mois permet précisément de respecter ce plafond — au-delà, on doit le redemander.

#### 2.3 Google Analytics 4
- **Pourquoi GA4 plutôt que GA3** : Google Universal Analytics (GA3) a été arrêté le 1er juillet 2023 (lignes directrices Google) — l'utiliser aujourd'hui serait obsolète et non supporté.
- **Pourquoi l'IP anonymisée** : obligation CNIL depuis le feuilleton 2022 (mises en demeure de gestionnaires de sites utilisant GA). La configuration `anonymize_ip: true` est implémentée explicitement dans `Analytics.astro`.
- **Base légale : consentement** art. 6(1)(a). Chargement du script **conditionné** à l'événement `zephyr:consent-changed` du CookieBanner. Le script n'est jamais présent dans la page tant que l'utilisateur n'a pas cliqué « Tout accepter » ou activé la catégorie analytics dans le panel granulaire.
- **Durée 13 mois** : recommandation CNIL sur la mesure d'audience, reprise du plafond de validité du consentement.

#### 2.4 Meta Pixel + LinkedIn Insight
- **Pourquoi deux régies différentes** : Zephyr Studio fait de la communication digitale, donc son acquisition client passe naturellement par Meta (audience BtoC, marque visuelle) et LinkedIn (audience BtoB, décideurs). Le site doit pouvoir mesurer le ROI de campagnes sur ces deux plateformes.
- **Base légale : consentement** — comme pour GA4, strictement conditionné à l'opt-in.
- **Durées** : 90 jours pour Meta (durée standard de son SDK `_fbp`), 6 mois pour LinkedIn (durée standard du SDK Insight Tag). Ces durées sont imposées par les éditeurs eux-mêmes ; les prolonger impliquerait de faire du profilage complémentaire côté Zephyr Studio, ce qu'on se refuse à faire.

### Article 3 — Transferts hors UE
**Obligation :** RGPD art. 13(1)(f) et Chapitre V. Cet article est **indispensable** si et seulement si on utilise des sous-traitants états-uniens — ce qui est le cas avec Google, Meta et LinkedIn.

- **Décision d'adéquation EU-US DPF** : décision (UE) 2023/1795 du 10 juillet 2023. Cette décision reconnaît les USA comme offrant un niveau de protection « substantiellement équivalent » pour les données transférées à des entités certifiées dans le DPF.
- **Garantie complémentaire : CCT** (Clauses Contractuelles Types, décision (UE) 2021/914 du 4 juin 2021). On les cite en garantie de substitution au cas où le DPF serait invalidé par une future décision Schrems III (la probabilité n'est pas nulle).
- **Pourquoi ne pas se passer de ces sous-traitants** : ce serait possible (alternatives européennes : Matomo pour l'analytics, audience LinkedIn/Meta restant par nature hébergée chez l'éditeur). **Choix assumé** de rester sur l'écosystème dominant, documenté et défendu ici.

### Article 4 — Sous-traitants et destinataires
**Obligation :** RGPD art. 13(1)(e) et 28. On liste les destinataires **exhaustivement** et on précise le fondement (contrat art. 28). La clause finale « Zephyr Studio ne cède, ne loue ni ne vend vos données » est un rassurement qui a aussi une valeur juridique (elle engage l'entreprise contre un retournement de modèle sans mise à jour de la politique).

### Article 5 — Mesures de sécurité
**Obligation :** RGPD art. 32. On ne détaille pas toutes les mesures (ce serait contre-productif sécurité) mais on cite les principales : HTTPS, jetons CSRF, contrôle d'accès, formation. Le reste est dans le registre des traitements interne (art. 30).

### Article 6 — Durées de conservation
**Obligation :** RGPD art. 13(2)(a) et principe de limitation art. 5(1)(e). Toutes les durées déjà citées dans l'article 2 sont rassemblées dans un paragraphe de synthèse — ergonomie.

### Article 7 — Droits de la personne
**Obligation :** RGPD art. 13(2)(b), et art. 15 à 22. **Tous les droits sont listés**, même celui qui ne s'applique pas toujours (portabilité, qui ne s'applique qu'aux traitements sur consentement ou contrat, ce qui est notre cas pour le formulaire). Le droit de retrait du consentement (art. 7(3)) est ajouté explicitement — un oubli fréquent sur les sites non conformes.

**Délai d'un mois** : art. 12(3) RGPD. L'extension à 3 mois pour demandes complexes est également art. 12(3). On cite les deux pour être transparent.

### Article 8 — Réclamation CNIL
**Obligation :** RGPD art. 13(2)(d) + art. 77. Adresse postale de la CNIL reproduite littéralement. On précise « sans préjudice d'un recours juridictionnel » parce que certains internautes croient à tort qu'ils doivent obligatoirement saisir la CNIL avant d'aller au tribunal.

### Article 9 — Gestion des cookies (tableau)
**Pourquoi un tableau** : c'est la **recommandation CNIL** pour clarifier les cookies déposés (délibération 2020-091, annexe). Un tableau lisible avec nom, type, finalité, durée, consentement est l'outil de transparence le plus efficace. Il évite les ambiguïtés d'une rédaction littéraire.

**Pourquoi ces colonnes exactement** : « Nom » et « Type » permettent à un utilisateur technique d'identifier le cookie dans son navigateur. « Finalité » répond à l'art. 13(1)(c). « Durée » répond à l'art. 13(2)(a). « Consentement » répond à l'art. 82 LIL en distinguant clairement essentiel/opt-in.

### Article 10 — Modification de la politique
**Obligation :** aucune formellement, **bonne pratique** CNIL. Permet de modifier sans devoir renotifier individuellement, à condition que les modifications ne changent pas substantiellement la nature du traitement (sinon, nouvelle base légale et nouveau consentement requis).

---

## 5. Cookies — justification de chaque cookie et durée

### 5.1 Tableau synthèse

| Cookie | Catégorie | Dépôt par | Finalité | Durée | Consentement | Base légale |
|---|---|---|---|---|---|---|
| `_csrf` | Technique | Backend Express | Anti Cross-Site Request Forgery sur formulaire | 30 min | Non requis | Intérêt légitime (6(1)(f)) |
| `zephyr_consent` | Technique | Script CookieBanner | Mémoriser les choix de consentement | 13 mois | Non requis | Intérêt légitime (6(1)(f)) |
| `_ga` | Analytique | Google Analytics 4 | Identifiant visiteur unique | 13 mois | **Requis** | Consentement (6(1)(a)) |
| `_ga_XXX` | Analytique | Google Analytics 4 | Identifiant de session GA4 | 13 mois | **Requis** | Consentement (6(1)(a)) |
| `_gid` | Analytique | Google Analytics 4 | Identifiant journalier (si activé) | 24 h | **Requis** | Consentement (6(1)(a)) |
| `_fbp` | Marketing | Meta Pixel | Identifiant navigateur Facebook | 90 jours | **Requis** | Consentement (6(1)(a)) |
| `_fbc` | Marketing | Meta Pixel | Click ID attribution | 90 jours | **Requis** | Consentement (6(1)(a)) |
| `li_sugr` | Marketing | LinkedIn Insight | Identifiant anonymisé navigateur LinkedIn | 90 jours | **Requis** | Consentement (6(1)(a)) |
| `bcookie` | Marketing | LinkedIn Insight | Identifiant cross-domain LinkedIn | 6 mois | **Requis** | Consentement (6(1)(a)) |
| `lidc` | Marketing | LinkedIn Insight | Routage datacenter LinkedIn | 24 h | **Requis** | Consentement (6(1)(a)) |

### 5.2 Questions qu'un jury peut poser

**« Pourquoi le cookie de consentement n'exige-t-il pas lui-même un consentement ? »**
C'est le paradoxe classique. Réponse : ligne directrice EDPB 03/2022 §35, le cookie qui mémorise le choix de consentement est explicitement exempté, parce qu'il permet le respect d'un droit. Si on demandait consentement pour le cookie de consentement, on entrerait dans une régression infinie et on ne pourrait pas mémoriser un refus.

**« Pourquoi 13 mois et pas moins ? »**
Parce que c'est le **plafond CNIL**, pas un minimum. On peut choisir plus court, mais on ne peut **jamais** choisir plus long sans redemander l'accord. 13 mois est le meilleur compromis entre confort utilisateur (on ne réaffiche pas la bannière à chaque visite) et respect du plafond.

**« Pourquoi pas un cookie de session court ? »**
Parce qu'un cookie de session expire à la fermeture du navigateur, donc un utilisateur qui refuse les cookies verrait la bannière à **chaque visite**. Ce serait une forme de harcèlement consentuel contraire à l'esprit de l'art. 82 LIL.

**« Pourquoi le _csrf est-il httpOnly ? »**
Pour empêcher le vol du token par une attaque XSS. C'est la bonne pratique OWASP pour la protection double-submit — le token n'est accessible que côté serveur et au script légitime qui le récupère via l'endpoint `/api/csrf-token`.

**« Pourquoi SameSite=strict ? »**
Empêche le cookie d'être envoyé avec des requêtes cross-site. Double ceinture contre les attaques CSRF et certaines tentatives de tracking inter-domaines. C'est plus restrictif que `lax` qui serait suffisant pour la protection CSRF mais moins défensif.

### 5.3 Ce qu'on n'a **volontairement pas** mis comme cookie

- **Pas de cookie de langue** : le site est monolingue (français) ; inutile.
- **Pas de cookie de panier** : pas d'e-commerce.
- **Pas de cookie de remember-me** : pas de zone connectée.
- **Pas de cookie de A/B test** : non nécessaire, et ce serait un cookie analytique donc consentement obligatoire.

**Principe général** : moins on met de cookies, plus la conformité est facile et plus la page est rapide. Le respect du RGPD commence par la minimisation (art. 5(1)(c)).

---

## 6. Bandeau consentement — design CNIL/CJUE

> Fichier : `frontend-astro/src/components/CookieBanner.astro`

### 6.1 Trois boutons équivalents visuellement

**« Tout refuser » / « Personnaliser » / « Tout accepter »** — même taille, même couleur, même positionnement. C'est une **obligation** depuis la délibération CNIL n° 2020-091 §2.4 : *« le refus doit être aussi simple que l'acceptation »*. La jurisprudence CJUE dans l'affaire Planet49 (C-673/17, 1er octobre 2019) a consacré ce principe au niveau européen : un consentement n'est libre que si le refus est aussi accessible que l'acceptation.

**Amende Google 2022** : 150 M€ (délibération CNIL du 31 décembre 2021) pour avoir mis un bouton « Tout accepter » facile et avoir rendu le refus accessible seulement en plusieurs clics. C'est la motivation la plus tangible pour ce design.

### 6.2 Pas de pré-cochage

Le panel granulaire a tous les toggles **désactivés par défaut**. Les essentiels sont bloqués en position ON (non désactivables parce qu'ils sont exemptés de consentement), les analytics et marketing sont OFF. C'est le principe de consentement **explicite positif** — art. 4(11) RGPD : « toute manifestation de volonté libre, spécifique, éclairée et *univoque* ». Une case pré-cochée n'est pas univoque, c'est tranché par la CJUE dans Planet49.

### 6.3 Première visite = rien n'est déposé

Avant que l'utilisateur ait fait un choix, **aucun** cookie tiers (GA, Meta, LinkedIn) n'est chargé. On vérifie cela dans le code :

```ts
// Analytics.astro : les scripts ne sont injectés qu'au dispatch
// de l'événement zephyr:consent-changed avec analytics/marketing = true
window.addEventListener('zephyr:consent-changed', (e) => {
  if (e.detail.analytics) loadGA4();
  if (e.detail.marketing) {
    loadMetaPixel();
    loadLinkedInInsight();
  }
});
```

C'est le seul design qui respecte strictement le « prior consent » de l'art. 82 LIL.

### 6.4 Accès permanent au panneau

Un bouton « Gestion des cookies » est ajouté dans le footer de **chaque page**. Obligation CNIL §2.5 : le retrait du consentement doit être aussi simple et accessible que le don du consentement. Le lien footer satisfait ce critère — l'utilisateur peut à tout moment ouvrir le panel et tout refuser.

### 6.5 Pourquoi ce n'est pas une CMP externe (Axeptio, Didomi, CookieYes)

Trois raisons :
1. **Coût** : projet académique, pas de budget pour un abonnement CMP professionnel.
2. **Souveraineté** : certaines CMP populaires sont américaines (OneTrust, Cookiebot appartient à une société danoise qui utilise des services US). En coder une nous-même garantit qu'aucun script tiers non maîtrisé ne s'exécute.
3. **Pédagogie** : en tant que projet de fin d'études, recoder le bandeau nous force à **comprendre** ce qui se passe, ce qu'une CMP importée nous cacherait.

**Limitation assumée** : notre bandeau ne gère pas les IAB TCF 2.2 (Transparency and Consent Framework) utilisé pour l'écosystème publicitaire programmatique. C'est un manque si on devait vendre des espaces pub à des régies type AdX. **Ici, c'est hors périmètre** : nous n'avons pas d'espace publicitaire, seulement des tags mesure pour des campagnes que nous lançons nous-mêmes.

---

## 7. CGV — pourquoi chaque clause

> Fichier : `frontend-astro/src/pages/cgv.astro`

### Vision d'ensemble

Les CGV d'une agence de communication sont **hybrides** : applicables à la fois aux professionnels (BtoB, art. L.441-1 C. com.) et aux consommateurs (BtoC, art. L.221-1 C. conso). Chaque clause doit donc distinguer les deux régimes quand le droit diverge.

### Article 1 — Champ d'application
**Obligation C. com.** : « Les CGV constituent le socle unique de la négociation commerciale » — reprise littérale de l'art. L.441-1. Ce phrasé est **obligatoire** pour opposer les CGV à des clients professionnels et empêcher qu'ils nous opposent leurs propres conditions d'achat. Sans cette phrase, un gros client pourrait imposer ses CGA (conditions générales d'achat).

### Article 2 — Prestations
**Obligation C. conso art. L.111-1** : l'information précontractuelle du consommateur doit décrire précisément les caractéristiques essentielles du service. Une liste claire évite tout litige sur le périmètre.

### Article 3 — Formation du contrat
**Pourquoi « 30 jours de validité du devis »** : standard de place. Au-delà, les tarifs peuvent avoir bougé (ressources, sous-traitants).
**Pourquoi « acompte + signature = formation »** : protège Zephyr Studio contre une commande annulée avant démarrage (la signature sans acompte ne déclenche rien, l'acompte sans signature peut être remboursé). Les deux sont requis.

### Article 4 — Obligations du Client
**Pourquoi « validation tacite à 5 jours »** : classique en agence ; sans cette clause, un client peut bloquer indéfiniment la facturation en refusant de répondre. La clause est encadrée (écrite, mentionnée lors de la présentation, applicable uniquement aux pros pour ne pas être abusive envers les consommateurs).
**Garantie « tous droits sur les contenus »** : c'est le client qui nous fournit des textes, images, logos. On se protège d'une réclamation tiers (un client nous donne une photo Getty sans licence, on l'utilise, Getty nous poursuit) en transférant la responsabilité de l'origine au client.

### Article 5 — Tarifs et TVA
**Mention HT obligatoire BtoB** : art. L.441-1 C. com.
**Mention TTC pour consommateurs** : art. L.112-3 C. conso. On mentionne les deux régimes.
**Pourquoi 3 paliers d'acompte** (50% / 40% / mensuel) : adaptation à la **trésorerie** des différentes typologies de projets. Un projet ponctuel < 2k€ peut supporter un acompte lourd (50%), un projet lourd demande une échelle par jalons.

### Article 6 — Délais de paiement
**Délai 30 jours** : art. L.441-10 C. com. — plafond légal entre pros (jamais plus de 60 jours nets, ni 45 jours fin de mois sauf accord spécifique validé par décret).
**Pénalités = taux BCE + 10 points** : minimum légal (art. L.441-10). On ne peut pas descendre en-dessous. On a choisi le minimum par prudence commerciale — monter à 15 ou 20 points serait légal mais dissuaderait les clients.
**Indemnité forfaitaire 40 €** : montant **obligatoire** par le décret n° 2012-1115 du 2 octobre 2012. Ce n'est pas un choix, c'est la loi.

### Article 7 — Délais d'exécution
**« Délais indicatifs »** : clause standard qui **protège** l'agence. Un délai ferme de livraison serait un engagement contraignant difficile à tenir avec des retours client multiples. La jurisprudence admet cette clause si elle est explicite et si l'agence reste de bonne foi.

### Article 8 — Droit de rétractation (consommateurs uniquement)
**Obligation :** art. L.221-18 C. conso. **14 jours calendaires** obligatoires pour tout contrat à distance avec un consommateur. La clause rappelle aussi l'**exception** de l'art. L.221-28 12° : si le client a expressément renoncé à son droit de rétractation pour commencer la prestation immédiatement, il ne peut plus se rétracter une fois la prestation exécutée. Cette exception est **cruciale** pour une agence qui ne peut pas attendre 14 jours pour démarrer un projet urgent.

### Article 9 — Propriété intellectuelle des livrables
**Principe de cession subordonnée au paiement** : protège Zephyr Studio contre un client qui utiliserait les livrables sans payer. La cession intervient **uniquement** au règlement intégral, ce qui donne un levier juridique (action en contrefaçon) en cas d'impayé.
**Cession non exclusive** : on garde le droit de réutiliser des composants, templates, briques internes qui sont de la valeur pour les missions suivantes.
**Exclusion des composants tiers** : nécessaire pour les projets utilisant React, Next.js, bibliothèques MIT/GPL. Zephyr Studio ne peut pas « céder » des bibliothèques qui appartiennent à leurs auteurs d'origine.
**Droit de citation portfolio** : classique agences. Option de retrait avant signature pour les clients sensibles (marques confidentielles, deals en cours).

### Article 10 — Confidentialité
**Durée 3 ans post-contrat** : durée moyenne de demi-vie d'une information stratégique en marketing/communication. Au-delà, l'information est soit publique, soit obsolète.

### Article 11 — Résiliation et force majeure
**Acompte acquis** : clause de dédommagement légitime. Si le client annule après démarrage, on a engagé des ressources.
**Force majeure art. 1218 C. civ.** : définition légale, reprise littérale. Durée de 30 jours pour résiliation après laquelle la persistance de l'impossibilité justifie une rupture de plein droit — durée raisonnable validée par la jurisprudence post-COVID.

### Article 12 — Garantie
**30 jours de conformité** : délai minimum pour que le client vérifie le livrable. Au-delà, on bascule en maintenance facturable. Clause classique qui protège l'agence contre les demandes de correction infinies au titre d'une garantie implicite.

### Article 13 — Médiation consommation
**Obligation :** art. L.616-1 et R.616-1 C. conso. Toute entreprise qui vend à des consommateurs doit **désigner un médiateur agréé** par la CECMC (Commission d'évaluation et de contrôle de la médiation de la consommation).

**Pourquoi CMAP** : le Centre de Médiation et d'Arbitrage de Paris est un des médiateurs agréés les plus reconnus, avec une compétence explicite sur les litiges professionnels y compris prestations de service. Alternative possible : MEDIATEUR-E-COMMERCE (FEVAD) pour l'e-commerce pur, inadapté ici. Le CMAP couvre le périmètre « prestations intellectuelles ».

**Saisine gratuite pour le consommateur** : art. L.612-1 C. conso. On le rappelle explicitement.

**Plateforme RLL européenne** : art. 14 du Règlement (UE) n° 524/2013 — obligation depuis 2016 pour tout site e-commerce opérant dans l'UE de fournir le lien vers la plateforme ODR de la Commission. Même pour des prestations non-produits, la jurisprudence considère que c'est requis pour les contrats à distance.

### Article 14 — Droit applicable et juridiction
**Clause attributive de compétence** : valable entre professionnels (art. 48 CPC).
**Inopposable aux consommateurs** : dispositions protectrices art. R.212-2 C. conso et règlement Bruxelles I bis (UE 1215/2012) art. 17-18 qui garantissent au consommateur le droit à sa juridiction.

---

## 8. CGU — pourquoi chaque clause

> Fichier : `frontend-astro/src/pages/cgu.astro`

Les CGU d'un site vitrine sans compte utilisateur sont **courtes** par nécessité — il y a peu d'obligations qu'on puisse créer vis-à-vis d'un simple visiteur. La structure choisie est défensive minimale.

### Article 1 — Objet et acceptation
Contractualise la relation. Sans cette clause, les CGU pourraient être considérées comme de simples informations non opposables.

### Article 2 — Accès au site
Disclaimer standard : accès gratuit, mais pas de SLA, pas de garantie de disponibilité. Protège contre des réclamations d'indemnisation en cas d'interruption (maintenance, DDoS, etc.).

### Article 3 — Comportement de l'utilisateur
Liste des **interdictions légales** déjà posées par le Code pénal (art. 323-1 et s. pour les intrusions) et le Code civil. Leur répétition dans les CGU a deux effets :
1. Information (certains utilisateurs ignorent qu'ils commettent une infraction).
2. Permet de bloquer/exclure un utilisateur sans procédure judiciaire préalable — base contractuelle.

### Article 4 — Formulaire de contact
**Pourquoi un article dédié** : la moindre fonctionnalité interactive du site (le formulaire) doit être encadrée. On y rappelle l'existence du CSRF et le renvoi à la politique de confidentialité. Cohérence : le lecteur trouve les CGU, puis est guidé vers le bon document (politique de confidentialité) pour les détails données.

### Article 5 — Portfolio
Rappelle que les sites liés sont tiers. Décharge de responsabilité ciblée sur un point précis du site.

### Article 6 — Propriété intellectuelle
Rappel du cadre posé dans les mentions légales. Un peu de redondance sur la PI est toujours positive en droit — elle renforce l'opposabilité en cas de litige.

### Article 7 — Cookies
Renvoi vers la politique de cookies. On ne duplique **pas** le contenu — seulement un pointeur, pour éviter la désynchronisation entre deux documents qui évolueraient séparément.

### Article 8 — Données personnelles
Même logique : renvoi vers la politique de confidentialité.

### Article 9 — Modification des CGU
Clause standard de réserve de modification, classique et acceptée par la jurisprudence pour les CGU gratuites (contrairement aux CGV, où la modification unilatérale est plus encadrée).

### Article 10 — Droit applicable
Clause miroir de celle des mentions légales, avec la même protection pour les consommateurs.

---

## 9. Base légale de chaque traitement

> Obligation RGPD art. 6 + art. 13(1)(c) : chaque traitement doit être rattaché explicitement à **une et une seule** base légale.

| Traitement | Base légale choisie | Alternative écartée | Pourquoi ce choix |
|---|---|---|---|
| Formulaire de contact | **Consentement** (6(1)(a)) | Mesures précontractuelles (6(1)(b)) | Consentement plus robuste car beaucoup de demandes n'aboutissent pas à un contrat |
| Cookie `_csrf` | **Intérêt légitime** (6(1)(f)) | Exécution d'un contrat (6(1)(b)) | Pas de contrat au moment du CSRF ; intérêt légitime = sécurité technique |
| Cookie `zephyr_consent` | **Intérêt légitime** (6(1)(f)) | Obligation légale (6(1)(c)) | Obligation légale serait extensive ; intérêt légitime suffit et reste exempt de consentement per CNIL |
| Mesure d'audience GA4 | **Consentement** (6(1)(a)) | Intérêt légitime | GA4 envoie des données à Google LLC (USA), le consentement est imposé par l'art. 82 LIL + exigence CNIL |
| Meta Pixel | **Consentement** (6(1)(a)) | Aucune alternative possible | Publicité ciblée = toujours consentement (CJUE + CNIL) |
| LinkedIn Insight | **Consentement** (6(1)(a)) | Aucune alternative possible | Idem |
| Journal des erreurs serveur (logs Traefik/Express) | **Intérêt légitime** (6(1)(f)) | — | Sécurité opérationnelle, IP anonymisée au bout de 30 jours |

### Balancing test pour l'intérêt légitime (quand invoqué)

L'intérêt légitime (art. 6(1)(f)) nécessite un **test en trois étapes** (EDPB WP217) :

1. **Finalité légitime** : sécurité, service au demandeur, amélioration opérationnelle — oui pour chacun des cas ci-dessus.
2. **Nécessité** : les traitements sont-ils proportionnés à la finalité ? Oui, durées courtes, données minimales, pas de profilage.
3. **Équilibre** : les droits et libertés des personnes l'emportent-ils ? Non, parce que les données sont techniques (tokens, préférences), non combinées à des identifiants personnels, et l'utilisateur peut toujours utiliser le site sans les subir durablement.

**Conclusion du balancing test** : l'intérêt légitime est admissible pour les deux cookies techniques. Il ne pourrait pas l'être pour GA4/Meta/LinkedIn, d'où le recours au consentement.

---

## 10. Durées de conservation — sources

| Donnée | Durée | Source juridique |
|---|---|---|
| Données formulaire de contact | 3 ans | Délai de prescription civile (art. 2224 C. civ.) + recommandation CNIL prospection commerciale |
| Cookie `_csrf` | 30 min | Choix OWASP (bonnes pratiques) + minimisation RGPD art. 5(1)(c) |
| Cookie `zephyr_consent` | 13 mois | Plafond CNIL délibération 2020-091 (consentement aux traceurs) |
| Cookies GA4 | 13 mois | Plafond CNIL sur mesure d'audience |
| Cookies Meta Pixel | 90 jours | Durée standard Meta + limitation RGPD |
| Cookies LinkedIn Insight | 6 mois | Durée standard LinkedIn + limitation RGPD |
| Factures et données comptables (hors périmètre site) | 10 ans | Art. L.123-22 C. com. |
| Logs serveur web | 1 an | Art. 6 II LCEN + décret n° 2011-219 du 25 févr. 2011 |

---

## 11. Sous-traitants et transferts hors UE

| Sous-traitant | Rôle | Siège | Transfert hors UE ? | Garantie |
|---|---|---|---|---|
| **Scaleway SAS** | Hébergement infra | France (Paris) | Non | Contrat art. 28 RGPD, droit français uniquement |
| **Google LLC** | GA4 | USA (Californie) | Oui | DPF (2023/1795) + CCT (2021/914), opt-in consentement |
| **Meta Platforms Ireland Ltd.** | Meta Pixel | Irlande, maison mère Meta Platforms Inc. (USA) | Oui | DPF + CCT, opt-in consentement |
| **LinkedIn Ireland Unlimited Company** | Insight Tag | Irlande, maison mère LinkedIn Corp. (USA) | Oui | DPF + CCT, opt-in consentement |
| **Mailpit** (dev uniquement, non prod) | Simulation SMTP | localhost | Non | Dev uniquement |
| **Relai SMTP réel** (prod, non instancié) | Envoi email transactionnel | À définir | Selon choix | Recommandation : prestataire UE (SendGrid EU, Mailjet FR, Tipimail) |

**Ce qu'on cite et ce qu'on ne cite pas** : on cite **uniquement** les sous-traitants qui traitent des données **personnelles**. On ne cite pas :
- le bureau d'enregistrement de nom de domaine (pas de traitement de données utilisateur final) ;
- le CDN éventuel (on n'en utilise pas — Caddy sert directement les statiques Astro) ;
- l'outil de versioning Git (traite du code, pas de données utilisateur).

---

## 12. Sécurité technique — mesures RGPD art. 32

L'article 32 impose des mesures « techniques et organisationnelles appropriées ». La liste n'est pas limitative, mais doit être **démontrable**.

### 12.1 Mesures implémentées

| Mesure | Mise en œuvre concrète | Art. 32 correspondant |
|---|---|---|
| **Chiffrement en transit** | HTTPS via Caddy + Let's Encrypt (TLS 1.3) | 32(1)(a) « pseudonymisation et chiffrement » |
| **Protection anti-CSRF** | Double-submit cookie pattern (`_csrf` cookie + header `X-CSRF-Token`) | 32(1)(b) « confidentialité » |
| **Headers de sécurité** | `helmet` + Caddy (X-Frame-Options, X-Content-Type-Options, Referrer-Policy, CSP si nécessaire) | 32(1)(b) |
| **Rate limiting** | `express-rate-limit` : 5 requêtes / 15 min sur le formulaire | 32(1)(c) « disponibilité » — protection DoS |
| **Validation entrées** | `validateContact()` + regex email RFC 5321 + borne longueur | 32(1)(d) « procédures de vérification » |
| **Sanitization XSS** | Fonction `sanitize()` qui encode `< > & " ' \`` | 32(1)(b) |
| **Trust proxy** | `app.set('trust proxy', 1)` pour récupérer la vraie IP derrière Traefik | Fiabilité du rate limiting |
| **Cookies hardenés** | `httpOnly`, `sameSite=strict`, `secure` en prod | 32(1)(b) |
| **Isolation Docker** | Backend dans son propre container, volume limité | 32(1)(d) segmentation |
| **Logs applicatifs** | Express log + Traefik logs en JSON structuré | Détection d'incident |
| **Taille maximale payload** | `express.json({ limit: "10kb" })` | Anti-DoS mémoire |

### 12.2 Ce qu'on n'a **pas** implémenté et pourquoi

| Non implémenté | Pourquoi pas |
|---|---|
| WAF applicatif (type ModSecurity) | Overkill pour un site vitrine ; Caddy + helmet suffisent |
| 2FA pour un back-office admin | Pas de back-office, site full statique |
| Chiffrement au repos de la base | Pas de base de données — formulaire envoie directement par email |
| SIEM centralisé | Budget, volume de logs trop faible |
| Pentest externe | Non requis en deçà d'une certaine sensibilité ; à envisager si client réel |

**Principe défensif** : on implémente ce qui est **prouvable** et **raisonnable** pour un site vitrine. Sur-sécuriser non documenté serait pire que ne rien faire.

### 12.3 Pourquoi double-submit plutôt que synchronizer token

Le CSRF a deux implémentations courantes :
- **Synchronizer token pattern** : le serveur stocke le token en session côté serveur, le compare à celui envoyé par le client. Requiert un état serveur (session Redis, etc.).
- **Double-submit cookie pattern** : le serveur dépose un cookie contenant le token et s'attend à recevoir le même token dans un header. Pas d'état serveur — le serveur compare cookie vs header.

**Choix : double-submit.** Raisons :
1. **Pas d'état serveur** = pas de Redis/base à provisionner = infra plus simple = moins de surface d'attaque.
2. **Scalabilité horizontale** = on peut instancier plusieurs backends derrière Traefik sans gérer le partage de session.
3. **Adéquat au cas d'usage** : un formulaire vitrine n'a pas besoin de session utilisateur pour autre chose. Utiliser une session juste pour le CSRF serait disproportionné.

**Limite connue** : la technique suppose que le navigateur n'est pas compromis par un XSS actif (qui pourrait lire le cookie même s'il est httpOnly dans certains navigateurs anciens). Mitigation : `sameSite=strict` + `helmet` + sanitization stricte côté backend.

---

## 13. Architecture technique

### 13.1 Vue d'ensemble

```
Internet
    ↓ HTTPS (443)
    ↓
┌─────────────────────────────────────────────────┐
│  Traefik (reverse proxy + ACME Let's Encrypt)   │
│  Routes :                                        │
│    /api/*  →  Express (backend:3000)            │
│    /*      →  Caddy  (frontend:80)              │
└─────────────────────────────────────────────────┘
       │                          │
       ↓                          ↓
┌──────────────┐        ┌─────────────────────┐
│  Express     │        │  Caddy              │
│  Node.js     │        │  sert /dist Astro   │
│  Nodemailer  │        │  (statique)         │
│  Rate limit  │        │  Headers sécurité   │
└──────────────┘        └─────────────────────┘
       │
       ↓ SMTP
┌──────────────┐
│  Mailpit     │  (dev) / Relai SMTP (prod)
└──────────────┘
```

### 13.2 Pourquoi Astro

| Critère | Astro | Next.js | Nuxt | WordPress |
|---|---|---|---|---|
| Build 100% statique | **oui** | partial (SSG + SSR) | partial | non |
| Zéro JS par défaut | **oui** | non | non | non |
| Empreinte carbone / performance | **excellent** | moyen | moyen | lourd |
| Courbe d'apprentissage | simple | complexe | moyenne | simple mais plugins risqués |
| Surface d'attaque | minimale | grande | grande | très grande (CVE) |
| Compatibilité SEO | parfaite | bonne | bonne | parfaite mais plugins |

**Décision : Astro.** Un site vitrine doit être statique — c'est l'outil qui privilégie la statisticité. Le fait qu'Astro injecte **zéro JavaScript par défaut** sur les pages qui n'en ont pas besoin est un avantage majeur pour :
- **la performance** (Core Web Vitals, LCP < 1 s) ;
- **la sécurité** (moins de code = moins de vulnérabilités côté client) ;
- **la conformité cookies** (pas de tracking implicite dans un framework).

### 13.3 Pourquoi Docker

**Reproductibilité.** Un projet académique évalué par un professeur doit pouvoir être lancé en une commande : `docker compose up`. C'est l'argument principal.

Autres raisons :
- Isolation backend ↔ frontend ↔ Mailpit.
- Portabilité (tourne pareil sur Windows dev et Linux prod).
- Gestion des variables d'environnement via docker-compose (les tracking IDs GA/Meta/LinkedIn sont injectés au build Astro, pas hardcodés).

### 13.4 Pourquoi Traefik comme reverse proxy

| Critère | Traefik | Nginx | HAProxy | Caddy (seul) |
|---|---|---|---|---|
| Auto-config Docker (labels) | **oui** | non | non | limité |
| ACME auto | **oui** | plugin | non | oui |
| Routes /api et / | simple | config à écrire | config à écrire | possible |
| Dashboard admin | oui | plugin | plugin | non |

**Décision : Traefik.** La capacité à lire les labels Docker (`traefik.http.routers.xxx`) signifie qu'**ajouter un nouveau service = ajouter trois labels**. Maintenance quasi nulle.

### 13.5 Pourquoi Caddy pour servir les statiques

Parce que **Traefik ne sert pas les fichiers statiques** — c'est uniquement un reverse proxy. Il faut donc quelque chose derrière pour lire le `dist/` d'Astro. Trois options :

- **Nginx** : léger mais configuration verbeuse ;
- **Caddy** : moderne, Caddyfile très court (3 lignes), gestion TLS automatique si déployé en frontal ;
- **http-server** / serve Node : simple mais performances moindres en prod.

**Décision : Caddy.** Configuration minimale, headers de sécurité par défaut solides, communauté active.

### 13.6 Pourquoi Express

- **Minimal** : un site vitrine a besoin d'1 ou 2 endpoints (CSRF + formulaire). Un framework lourd (NestJS, Fastify avec plugins) serait disproportionné.
- **Écosystème mature** : `helmet`, `express-rate-limit`, `cookie-parser`, `nodemailer` sont tous des packages stables, largement audités.
- **Code lisible** : 230 lignes au total, tout un jury peut le relire en 10 minutes.

### 13.7 Pourquoi Nodemailer + Mailpit en dev

- **Nodemailer** = standard de facto pour l'envoi d'email en Node.js. API simple, support SMTP, support des transports de test.
- **Mailpit** (ex MailHog) = serveur SMTP local qui capture les emails sans jamais les envoyer réellement. Essentiel pour tester sans polluer une boîte réelle ni risquer de spammer.
- **Mode `jsonTransport`** = si SMTP_HOST est vide, Nodemailer écrit l'email en JSON dans la console. Permet de tester même sans Mailpit lancé.

### 13.8 Pourquoi pas d'autres stacks (qu'on aurait pu envisager)

| Stack | Pourquoi écartée |
|---|---|
| WordPress + WooCommerce | Trop lourd, surface d'attaque énorme (des centaines de CVE par an), plugins de consentement souvent payants ou non conformes |
| Jekyll + GitHub Pages | Pas de backend possible pour le formulaire, Jamstack pur nécessiterait Netlify Functions (exécution US, transfert RGPD) |
| Webflow | Code propriétaire, coûteux, données chez Webflow (US), peu d'emprise sur le consentement |
| Wix / Squarespace | Idem, moins de maîtrise encore |
| Drupal | Trop lourd et verbeux pour un vitrine |

---

## 14. Design et éditorial

### 14.1 Typographie — Lato

**Pourquoi Lato** : c'est la typographie imposée par la maquette Figma fournie dans le dossier projet. Le respect du Figma est une exigence explicite du cahier des charges.

**Chargement des polices** : via `@font-face` local plutôt que Google Fonts. **Raison juridique** : la CNIL (et notamment le Tribunal de Munich du 20 janvier 2022) a considéré que l'inclusion de Google Fonts via CDN transmet l'IP du visiteur à Google sans consentement, ce qui viole le RGPD. **Solution** : télécharger les fichiers `.woff2` de Lato et les servir depuis notre propre domaine — aucune requête tierce, conformité garantie.

### 14.2 Accents et orthographe française

Tous les textes ont été relus pour :
- **Accents correctement placés** (é, è, à, ç, ù…) ;
- **Apostrophes typographiques** (') quand cela améliore la lisibilité (CGV, politique), ou apostrophes droites (') quand le HTML l'impose ou pour l'uniformité dans les fichiers `.astro` (les deux sont acceptables, nous avons fait un choix homogène par document) ;
- **Espaces insécables** avant les signes doubles (:, ;, ?, !) — règle typographique française de l'Imprimerie nationale. Dans le HTML, on utilise `&nbsp;` ou un espace fine insécable Unicode (U+202F) quand nécessaire ;
- **Vocabulaire juridique français** (pas d'anglicismes type « privacy policy », on dit « politique de confidentialité ») ;
- **Pronoms de politesse** : le vouvoiement strict dans tous les documents légaux (« vous », « vos », jamais « tu » sauf dans les descriptifs produits qui seraient hors périmètre).

### 14.3 Cohérence des identités

Un audit a été mené pour garantir la cohérence des informations **entre** tous les documents :

| Information | Valeur unique | Présente dans |
|---|---|---|
| Nom légal | Zephyr Studio SAS | mentions-légales, politique, CGV, footer |
| Capital | 5 000 € | mentions-légales, CGV |
| Adresse | 12 Avenue de la Toison d'Or, 06300 Nice | mentions-légales, politique, footer |
| SIRET | 123 456 789 00012 | mentions-légales |
| RCS | Nice 123 456 789 | mentions-légales, politique |
| Email contact | contact@zephyr-studio.fr | toutes pages |
| Téléphone | +33 (0)4 93 12 45 88 | mentions-légales, footer |
| Directeur publication | Yana Shafran | mentions-légales, page L'agence |
| Domaine | zephyr-studio.fr (avec tiret) | toutes pages, backend |

**Pourquoi cette cohérence est critique** : un défaut de cohérence entre la page « À propos » (qui dirait « Yana Zerkaoui ») et les mentions légales (« Yana Shafran ») serait immédiatement repéré comme un défaut de conformité. Nous avons corrigé plusieurs divergences avant la version 1.0.

### 14.4 Respect strict du Figma

Tous les éléments visuels reproduisent fidèlement le Figma fourni :
- Couleurs (`#df7e6d` coral principal, `#eae1c6` cream, `#122233` bleu nuit) ;
- Typographies exactes (poids, tailles, interlignes) ;
- Largeurs des composants (1175x45 champs formulaire, 1388x54 bouton, etc.) ;
- Images positionnées selon les cadres Figma.

Le jury peut ouvrir le Figma côte-à-côte avec le site et constater la correspondance.

---

## 15. Arbre de décision résumé

```
Pour CHAQUE fonctionnalité du site, 4 questions :

  1. Est-ce qu'elle traite des données personnelles ?
     ├─ OUI → Q2
     └─ NON → Q3

  2. Quelle base légale RGPD art. 6 ?
     ├─ Consentement     → Opt-in explicite + case à cocher OU bandeau
     ├─ Contrat          → Clause contractuelle précise
     ├─ Obligation légale→ Citer le texte
     ├─ Intérêt légitime → Balancing test documenté
     └─ Vital/mission    → (inapplicable ici)

  3. Est-ce que ça nécessite une information utilisateur ?
     ├─ OUI → Politique de confidentialité + CGU + (éventuellement CGV)
     └─ NON → Mention légale suffit

  4. Est-ce que ça implique un sous-traitant ?
     ├─ OUI (UE)          → Contrat art. 28, nom cité en politique
     ├─ OUI (hors UE DPF) → Contrat art. 28 + DPF + CCT + consentement
     └─ NON               → Rien à ajouter
```

Chaque article des documents juridiques publiés est le résultat de ce parcours.

---

## 16. Bibliographie

### Textes européens

- **Règlement (UE) 2016/679** du 27 avril 2016 (RGPD) — [eur-lex.europa.eu/eli/reg/2016/679/oj](https://eur-lex.europa.eu/eli/reg/2016/679/oj)
- **Décision d'adéquation (UE) 2023/1795** du 10 juillet 2023 (EU-US Data Privacy Framework)
- **Décision (UE) 2021/914** du 4 juin 2021 (Clauses Contractuelles Types)
- **Directive 2000/31/CE** du 8 juin 2000 (commerce électronique)
- **Règlement (UE) n° 524/2013** du 21 mai 2013 (règlement en ligne des litiges)
- **Règlement (UE) n° 1215/2012** Bruxelles I bis (compétence judiciaire)
- **CJUE C-673/17** Planet49 GmbH, 1er octobre 2019
- **CJUE C-311/18** Schrems II, 16 juillet 2020
- **EDPB Guidelines 03/2022** sur les modèles sombres (dark patterns) des interfaces de consentement
- **EDPB WP217** sur l'intérêt légitime
- **EDPB Guidelines 05/2020** sur le consentement

### Textes français

- **Loi n° 2004-575 du 21 juin 2004** pour la confiance dans l'économie numérique (LCEN)
- **Loi n° 78-17 du 6 janvier 1978** modifiée — loi Informatique et Libertés
- **Code de la consommation** — art. L.111-1, L.221-1 à L.221-28, L.612-1, L.616-1, R.616-1
- **Code de commerce** — art. L.123-22, L.441-1 à L.441-10
- **Code civil** — art. 1218 (force majeure), 2224 (prescription)
- **Code de la propriété intellectuelle** — art. L.111-1, L.335-2, L.713-6
- **Code pénal** — art. 323-1 et s. (intrusions informatiques)
- **Code de procédure civile** — art. 48 (clause attributive de compétence)
- **Décret n° 2012-1115** du 2 octobre 2012 (indemnité forfaitaire de 40 €)

### Délibérations CNIL et jurisprudence

- **Délibération CNIL n° 2020-091** du 17 septembre 2020 (lignes directrices cookies)
- **Délibération CNIL du 31 décembre 2021** sanction Google 150 M€
- **Mises en demeure CNIL 2022** relatives à Google Analytics
- **Recommandation CNIL sur les durées de conservation** (prospection)
- **FAQ CNIL** sur le cloud et les transferts internationaux de données

### Standards techniques

- **OWASP Cross-Site Request Forgery Prevention Cheat Sheet** (2023)
- **RFC 5321** (SMTP)
- **RFC 6265** (HTTP State Management — cookies, SameSite)
- **MDN Web Docs** — sécurité HTTPS, CSP, HSTS

### Documentation projet interne

- `HEBERGEUR-BENCHMARK.md` — grille de comparaison détaillée
- `zephyr_note_juridique.docx.md` — note juridique interne
- `zephyr_contenu_web.docx.md` — contenu éditorial validé
- `Textes & Concept du site_.md` — référentiel éditorial

---

## Annexe A — Check-list de soutenance

Questions qu'un jury est très susceptible de poser, avec la section de ce document qui répond :

| Question possible | Section de réponse |
|---|---|
| Pourquoi Scaleway et pas AWS ? | 2.4 |
| Pourquoi un bandeau maison et pas Axeptio ? | 6.5 |
| Pourquoi ce cookie dure 13 mois ? | 5.2 + 10 |
| Qu'est-ce qu'un balancing test ? | 9 |
| Votre site est-il soumis au DSA ? | 1 |
| Avez-vous désigné un DPO ? | 4 art. 1 |
| Comment exercer un droit d'accès sur vos données ? | 4 art. 7 |
| Vos CGV sont-elles opposables à un consommateur ? | 7 art. 1 + 14 |
| Le droit de rétractation s'applique-t-il ? | 7 art. 8 |
| Pourquoi le CMAP comme médiateur ? | 7 art. 13 |
| Le consentement pré-coché est-il valable ? | 6.2 |
| Qu'est-ce que le DPF ? Schrems II ? | 4 art. 3 + 11 |
| Pourquoi le double-submit plutôt que synchronizer ? | 12.3 |
| Le formulaire est-il conforme XSS ? | 12.1 |
| Pourquoi Astro et pas Next.js ? | 13.2 |
| Pourquoi Traefik + Caddy ensemble ? | 13.4 + 13.5 |
| Comment avez-vous géré les polices ? | 14.1 |

---

## Annexe B — Points d'honnêteté intellectuelle

Le projet est **académique** et simulé. Cela signifie :

- Les identités (Yana Shafran, SIRET, RCS, adresse) sont **fictives** mais **plausibles et cohérentes**. Dans un déploiement réel, elles seraient remplacées par les vraies données de l'entreprise, déclarées auprès du greffe.
- Le contrat de sous-traitance avec Scaleway n'a **pas** été effectivement signé, mais le document contractuel type de Scaleway a été lu et les clauses exigées par l'art. 28 RGPD y sont présentes.
- Le CMAP n'a **pas** été effectivement mandaté, mais il figure bien sur la liste des médiateurs agréés par la CECMC.
- Les tracking IDs Google/Meta/LinkedIn sont des **valeurs factices** (`G-ZEPHYR00DEMO`, etc.) : les scripts Analytics ne chargent rien de réel, mais leur mécanisme d'insertion conditionnelle est implémenté correctement. Un déploiement réel requerrait uniquement de remplacer les variables d'environnement.
- Les tests E2E n'ont pas été automatisés (hors périmètre), mais le build Astro passe à chaque modification et aucun warning n'est émis.

**Cette transparence est elle-même un choix pédagogique** : un projet qui cache ses limites est moins robuste qu'un projet qui les énonce et les encadre. Ce document en est la preuve.

---

*Fin du document. Toute question complémentaire trouve sa réponse dans les 16 sections ci-dessus, ou dans les fichiers cités. En cas de doute sur un point précis, le code source et les textes officiels cités en bibliographie font foi.*
