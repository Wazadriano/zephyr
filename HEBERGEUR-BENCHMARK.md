# Benchmark hébergeur — Zephyr Studio

> Document d'aide à la décision pour le choix de l'hébergeur production du site
> zephyr-studio.fr. Rédigé en avril 2026. Les tarifs et spécifications doivent
> être re-vérifiés sur les pages officielles au moment de la souscription
> (les fournisseurs les font évoluer trimestriellement).

## 1. Contraintes du projet

Le site Zephyr Studio est packagé sous forme de **stack Docker Compose à 4 conteneurs** :

- `traefik` — reverse proxy + ACME TLS (labels routing)
- `frontend` — Astro static build servi par Caddy
- `backend` — API Express (formulaire contact, CSRF, rate limit, nodemailer)
- `mailpit` — capture SMTP en dev (à remplacer par relai SMTP réel en prod)

Cela impose trois contraintes techniques fortes :

1. **VPS Linux avec Docker + Docker Compose installables** (pas un PaaS statique type Netlify/Vercel qui ne peut pas exécuter Express en permanence)
2. **IPv4 publique** pour que Traefik publie les ports 80/443
3. **Au moins 2 GB de RAM** (Node + Caddy + Traefik + Mailpit ≈ 600-800 MB au repos, marge pour les pics)

Et trois contraintes juridiques liées au RGPD et à la LCEN :

1. **Datacenter en UE** (ou pays sous décision d'adéquation) pour éviter le débat Schrems II / DPF
2. **DPA signable** (contrat de sous-traitance art. 28 RGPD) avant mise en ligne
3. **Mention obligatoire dans les mentions légales** (LCEN art. 6-III, sous peine de 75 000 € d'amende)

## 2. Candidats évalués

Les 4 candidats retenus sont ceux qui cochent à la fois « VPS Docker-compatible » et « datacenter UE ». Les solutions PaaS (Netlify, Vercel, Cloudflare Pages) sont exclues car incompatibles avec le backend Express persistant. Les hébergeurs mutualisés sans Docker (OVH Perso, IONOS Hosting) sont exclus pour la même raison.

| Fournisseur | Plan | vCPU | RAM | SSD | Prix TTC/mois indicatif | Datacenter | Souveraineté |
|---|---|---|---|---|---|---|---|
| **Scaleway** | DEV1-S | 2 | 2 GB | 20 GB NVMe | ~5,90 € | Paris / Amsterdam / Varsovie | 🇫🇷 Iliad SAS |
| **Hetzner Cloud** | CX22 | 2 | 4 GB | 40 GB NVMe | ~4,50 € | Nuremberg / Falkenstein / Helsinki | 🇩🇪 Hetzner Online GmbH |
| **OVHcloud** | VPS Value | 2 | 2 GB | 40 GB SSD | ~6,00 € | Roubaix / Strasbourg / Gravelines | 🇫🇷 OVH SAS |
| **Infomaniak** | Public Cloud a2-ram4 | 2 | 4 GB | 20 GB NVMe | ~12,00 € | Genève (adéquation UE) | 🇨🇭 Infomaniak Network SA |

Sources de vérification (à consulter le jour de la souscription) :
- scaleway.com/fr/pricing/virtual-instances/
- hetzner.com/cloud (section Pricing)
- ovhcloud.com/fr/vps/
- infomaniak.com/fr/hebergement/cloud-computing/public-cloud

## 3. Grille d'évaluation pondérée

Quatre critères, pondérés selon l'importance pour un projet étudiant/agence débutante sur un site vitrine. Notes sur 5.

| Critère | Poids | Scaleway | Hetzner | OVHcloud | Infomaniak |
|---|---:|---:|---:|---:|---:|
| Prix (rapport €/perf) | 25 % | 4 | **5** | 3 | 2 |
| Souveraineté UE / RGPD natif | 30 % | **5** | 4 | **5** | 4 |
| Performance brute (Geekbench, I/O SSD) | 20 % | 3 | **5** | 3 | 4 |
| Facilité Docker / DevEx / support FR | 25 % | 4 | 4 | **5** | 4 |
| **Score pondéré /5** | | **4,05** | **4,50** | **3,95** | **3,40** |

### Détails critère par critère

**Prix / perf** — Hetzner domine clairement le marché européen sur ce ratio (benchmarks indépendants publiés régulièrement sur vpsbenchmarks.com et serverspace.io, toutes générations confondues). Scaleway et OVH sont 20-30 % plus chers à configuration équivalente.

**Souveraineté** — Scaleway (filiale Iliad/Free) et OVH sont 100 % de droit français, facturation en euros avec TVA française récupérable, pas de transfert de données hors UE. Hetzner est allemand donc UE mais hors France. Infomaniak est en Suisse, sous décision d'adéquation de la Commission européenne du 26 juillet 2000 (décision 2000/518/CE), donc acceptable mais un point à documenter spécifiquement dans la politique de confidentialité.

**Performance** — Hetzner utilise des CPU AMD EPYC récents (CX22 : ~1500 Geekbench 5 single-core d'après les benchmarks publics). Scaleway DEV1-S est sur AMD EPYC mais partagé (vCPU non-dédiés), autour de 900-1000. OVH VPS Value est sur Intel et tourne autour de 800-900. Infomaniak a2-ram4 est intermédiaire.

**Facilité / support** — OVH a le support francophone le plus réactif et un écosystème Docker bien documenté (tutoriels officiels Docker Compose sur la Doc OVH). Scaleway propose des images Ubuntu avec Docker pré-installé et une UI claire. Hetzner a une UI très minimaliste mais efficace, documentation en anglais uniquement, communauté active. Infomaniak a du support FR mais l'offre Public Cloud (OpenStack) a une courbe d'apprentissage plus raide.

## 4. Recommandation finale : **Scaleway DEV1-S (datacenter Paris — PAR1)**

### Pourquoi Scaleway malgré le score Hetzner plus élevé

Le score brut place Hetzner en tête (4,50), mais pour Zephyr Studio trois facteurs non quantifiés dans la grille font pencher la balance vers Scaleway :

1. **Cohérence avec le positionnement de l'agence** — Zephyr Studio est implantée à Nice et sert des clients francophones. Mentionner "Hébergé en France par Scaleway (groupe Iliad)" dans les mentions légales est un atout commercial B2B, alors qu'un hébergeur allemand (même parfaitement RGPD) nécessite une explication en rendez-vous client.

2. **Zéro transfert hors France** — La politique de confidentialité du site mentionne déjà Google, Meta et LinkedIn comme sous-traitants US (opt-in cookies, encadrés par le DPF). Ajouter un sous-traitant non-français pour l'hébergement alourdirait le paragraphe transferts hors UE. Scaleway élimine cette complication rédactionnelle.

3. **Facture et support en français** — Pour un projet académique Bac+3 présenté à un professeur, avoir un interlocuteur et une facturation en euros/TVA française simplifie la démonstration de conformité (les pièces justificatives n'ont pas besoin de traduction).

### Données à renseigner après souscription

À reporter dans `src/pages/mentions-legales.astro` (Article 3 — Hébergeur du site) et `src/pages/politique-confidentialite.astro` (Article 4 — Sous-traitants) :

```
Le Site est hébergé par Scaleway SAS, société par actions simplifiée
au capital de 214 410,50 €, immatriculée au RCS de Paris sous le n° 433 115 904,
dont le siège social est situé 8 rue de la Ville l'Évêque, 75008 Paris, France.
Contact : support@scaleway.com — Téléphone : +33 1 84 13 00 00
```

⚠ Ces informations Scaleway doivent être **re-vérifiées** sur societe.com ou sur le registre officiel avant mise en ligne — la raison sociale, le capital et le siège social évoluent dans le temps et l'omission ou l'inexactitude de ces mentions est une infraction pénale (LCEN art. 6-III).

### DPA à accepter

Avant la mise en production, accepter les termes du contrat de sous-traitance Scaleway dans la console :
`Console → Organization → Identity and Access Management → Data Processing Agreement`

Scaleway publie un DPA conforme à l'article 28 du RGPD, reprenant les clauses contractuelles types de la Commission européenne.

### Budget annuel Zephyr Studio (ordre de grandeur)

| Poste | Fournisseur | Coût annuel |
|---|---|---|
| VPS Scaleway DEV1-S | Scaleway | ~70 € |
| Nom de domaine .fr | OVH / Gandi / Infomaniak | ~12 € |
| Certificat TLS | Let's Encrypt (géré par Traefik ACME) | 0 € |
| Relai SMTP transactionnel (100 emails/j suffisent) | Scaleway TEM ou Brevo freemium | 0-10 € |
| **Total** | | **~85-95 €/an** |

Soit environ **8 €/mois tout compris**, ce qui reste dans la fourchette "léger et RGPD" demandée par le cahier des charges.

## 5. Plan de bascule (quand l'hébergeur sera choisi)

1. Souscrire le VPS et récupérer l'IP publique
2. Créer un enregistrement DNS A pour `zephyr-studio.fr` → IP
3. Installer Docker CE + Docker Compose sur le VPS (`curl -fsSL get.docker.com | sh`)
4. Cloner le repo, configurer `.env` production (NODE_ENV=production, DOMAIN=zephyr-studio.fr, PUBLIC_URL=https://zephyr-studio.fr, SMTP relai réel, PUBLIC_GA4_ID/META/LINKEDIN une fois les comptes créés et DPA signés)
5. Activer le résolveur ACME dans `traefik` (commenter `entrypoints.web` seul, ajouter `websecure` + `certresolver`)
6. `docker compose up -d --build`
7. Compléter les mentions légales avec l'hébergeur choisi
8. Signer les DPA Google Analytics, Meta Business, LinkedIn avant d'activer les `PUBLIC_*_ID`

---

*Benchmark rédigé le 10 avril 2026. Tarifs indicatifs à re-vérifier sur les pages
officielles des fournisseurs au moment de la décision finale.*
