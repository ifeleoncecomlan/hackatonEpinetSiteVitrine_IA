# site-vitrine-ia

Générateur de sites vitrines par IA, avec déploiement automatisé et optimisé
pour l'hébergement web.

L'utilisateur ne code jamais. Il décrit son activité ; la plateforme en tire un
JSON structuré, l'injecte dans un template Astro, déploie le site et affiche
son score Lighthouse — le tout sans qu'aucun membre de l'équipe ne touche à un
terminal ou à un dashboard d'hébergeur.

---

## Lancer le projet en local (5 minutes)

Prérequis : **Node ≥ 20.9** et npm ≥ 10.

```bash
git clone <url-du-dépôt> && cd site-vitrine-ia
```

```bash
npm install
```

```bash
cp .env.example .env.local
```

```bash
npm run dev
```

Le dashboard tourne sur **http://localhost:3000**.

Aucune clé API n'est nécessaire pour démarrer : `NEXT_PUBLIC_USE_MOCKS=true`
fait tourner la génération, le déploiement et les scores en local. Le badge
« Mode maquette » dans la barre latérale rappelle dans quel mode on se trouve.

### Commandes

| Commande | Effet |
|---|---|
| `npm run dev` | Dashboard en développement |
| `npm run build` | Build de production |
| `npm run typecheck` | Vérification TypeScript |
| `npm run schema:check` | **Valide le contrat commun** — à lancer avant chaque merge |

---

## Le contrat JSON — à lire en premier

Tout le projet repose sur un seul document : **`packages/schema/site-schema.json`**.

C'est la source de vérité d'un site. Le dashboard le produit, le moteur IA le
remplit, le template Astro le consomme, le pipeline le déploie. Si sa forme
change, quatre personnes cassent en même temps.

**Règle** : toute modification du schéma est annoncée aux 3 autres avant d'être
poussée, et `npm run schema:check` doit rester au vert.

### Deux champs à ne pas confondre

| Champ | Rôle |
|---|---|
| `meta.category` | La **structure** — quelles sections, dans quel ordre, avec quelle emphase |
| `meta.sector` | Le **ton** — vocabulaire, style d'écriture, mots-clés d'images |

Un photographe (`sector: photographie`) peut vouloir un `portfolio` permanent
ou une `landing-page` ponctuelle : même métier, deux structures très
différentes. D'où deux champs distincts.

### `sectionOrder` et `visible`

Point tranché en relisant les exemples du contrat, où `evenementiel` et
`freelance-pro` listaient `gallery` dans `sectionOrder` tout en la marquant
`visible: false` :

- **`sectionOrder`** donne l'**ordre de rendu** ;
- **`sections[clé].visible`** fait **autorité** sur l'affichage.

Une section peut donc rester dans l'ordre en étant masquée — c'est
précisément ce qui permet à l'utilisateur de la réactiver d'un clic sans avoir
à la réinsérer. Toutes les briques dérivent leur rendu de
`visibleSections(site)` (exporté par `@svia/schema`) : dashboard et template
Astro ne peuvent pas diverger.

---

## Arborescence

```
site-vitrine-ia/
├── apps/
│   ├── dashboard/          ← Personne 1 — plateforme SaaS (Next.js)
│   └── site-template/      ← Personne 4 — templates de sites (Astro)
├── packages/
│   ├── schema/             ← LE CONTRAT COMMUN
│   ├── ai-engine/          ← Personne 3 — prompts, appels LLM, scraping
│   └── deployment/         ← Personne 4 — déploiement + optimisation
├── supabase/               ← Personne 2 — migrations, Edge Functions
├── .env.example
└── README.md
```

---

## apps/dashboard — Personne 1

La plateforme que voit l'utilisateur.

| Route | Écran | Accès |
|---|---|---|
| `/` | Landing — pitch, catégories, modèles, performance | public |
| `/connexion` | Connexion | public |
| `/inscription` | Création de compte | public |
| `/projets` | Tableau de bord — projets, statut de déploiement, scores | connecté |
| `/nouveau` | Brief guidé en 4 étapes → génération du JSON | connecté |
| `/modeles` | Galerie de templates, filtrée par catégorie | connecté |
| `/projets/[id]` | Éditeur : contenu, design, assistant, mesures + preview live | connecté |

Les routes « connecté » sont protégées par `RequireAuth`, qui renvoie vers
`/connexion?next=…` et ramène ensuite à la destination visée.

### Ce qui est déjà branchable

Tous les appels au reste de l'équipe passent par **`lib/api.ts`**, et par lui
seul. Chaque fonction a deux chemins : l'appel HTTP réel à une Edge Function,
et une simulation locale.

| Fonction | Edge Function attendue | Fournie par |
|---|---|---|
| `generateSite(brief)` | `POST /functions/v1/generate-site` | P2 → P3 |
| `editSiteWithPrompt(site, instruction)` | `POST /functions/v1/edit-site` | P2 → P3 |
| `extractStyleFromUrl(url)` | `POST /functions/v1/extract-style` | P2 → P3 |
| `deploySite(site)` | `POST /functions/v1/deploy-site` | P2 → P4 |
| `measurePerformance(site)` | `POST /functions/v1/measure-performance` | P2 → P4 |
| `uploadImage(file, projectId)` | `POST /storage/v1/object/projects/…` | P2 |

L'authentification suit la même logique, dans **`lib/auth.ts`** :
`signIn` / `signUp` appellent `POST /auth/v1/token` et `POST /auth/v1/signup`
(Supabase Auth) en mode réel, et ouvrent une session locale en mode maquette.

> ⚠️  En mode maquette, **aucun compte n'est vérifié** : n'importe quelle
> adresse bien formée ouvre une session. C'est un décor de démo, pas un
> contrôle d'accès — à ne pas confondre au moment de brancher le vrai.

Pour basculer : `NEXT_PUBLIC_USE_MOCKS=false` dans `.env.local`. Aucun
composant n'a besoin d'être modifié.

### Travailler en isolation

Le dashboard n'attend personne :

- les projets vivent dans `localStorage` (`lib/store.ts`) tant que Supabase
  n'existe pas — même forme de données, mêmes opérations ;
- `mocks/example-site.json` est le **JSON factice partagé avec la Personne 4** :
  le template Astro doit rendre exactement ce que rend la preview ;
- `lib/generate.ts` produit un `SiteSchema` valide à partir d'un brief, en
  tenant le rôle du moteur IA.

### La preview

`components/preview/site-preview.tsx` est le pendant React des templates Astro :
même JSON, même ordre de sections, même hiérarchie. Elle sert à voir l'effet
d'une modification sans attendre un build.

Ce n'est pas le site livré. Le site livré est le template Astro de la
Personne 4 — c'est lui qui est déployé et mesuré.

---

## Performance — l'angle différenciant

Après chaque déploiement, le pipeline interroge PageSpeed Insights et les
scores s'affichent à côté de l'URL live (onglet **Mesures**).

| Indicateur | Cible |
|---|---|
| Lighthouse (4 scores) | ≥ 90 |
| LCP | < 2,5 s |
| INP | < 200 ms |
| CLS | < 0,1 |
| Poids total | < 500 Ko (contre 2–3 Mo pour un site Wix/WordPress mal optimisé) |

L'onglet **Mesures** signale aussi, avant déploiement, ce qui coûterait des
points : texte alternatif manquant, balise SEO absente. Autant les corriger
avant que le jury ne les voie.

---

## Workflow Git

```
main                        ← toujours stable, toujours déployable
├── feature/dashboard       ← Personne 1
├── feature/backend         ← Personne 2
├── feature/ai-engine       ← Personne 3
└── feature/site-templates  ← Personne 4
```

- Jamais de commit direct sur `main`.
- Merge vers `main` toutes les 3–4 h maximum.
- Avant chaque merge : `git pull origin main`, conflits résolus localement.
- `npm run schema:check` doit passer avant de pousser une modification du
  contrat.
