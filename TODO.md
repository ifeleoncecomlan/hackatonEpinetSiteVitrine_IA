# TODO — répartition et état

Statuts : `à faire` · `en cours` · `fait`

---

## Personne 1 — Frontend plateforme (Next.js)

| Tâche | Statut |
|---|---|
| Coquille applicative, design system, thème clair/sombre | fait |
| Tableau de bord : liste, recherche, filtre catégorie, vignettes live, statuts | fait |
| Formulaire de brief guidé (4 étapes, validation par étape) | fait |
| Galerie de templates filtrée par catégorie, vignettes filaires | fait |
| Sélecteur de palettes pré-approuvées | fait |
| Inspiration par URL (côté UI — appel branché sur `extract-style`) | fait |
| Preview live des 11 sections, pilotée par le JSON et le thème | fait |
| Édition directe : clic sur une section → panneau d'édition | fait |
| Ordre et visibilité des sections | fait |
| Édition par prompt + annulation par instantané | fait |
| Panneau performance (Lighthouse, Core Web Vitals, poids, audit a11y/SEO) | fait |
| Déploiement avec progression par étapes | fait |
| Inspecteur JSON + validation Ajv contre le contrat | fait |
| Persistance locale (`localStorage`) en attendant Supabase | fait |
| Photos de l'utilisateur : dépôt, glisser, coller, réduction avant envoi | fait |
| Landing page publique (pitch, catégories, modèles, performance) | fait |
| Écrans de connexion et d'inscription, garde de route, menu utilisateur | fait |
| **Brancher `lib/api.ts` sur les vraies Edge Functions** | à faire — dépend de P2 |
| **Brancher `lib/auth.ts` sur Supabase Auth** | à faire — dépend de P2 |
| **Basculer `uploadImage()` sur Supabase Storage** | à faire — dépend de P2 |
| Mot de passe oublié (le lien existe, l'écran non) | à faire — dépend de P2 |
| Projets rattachés à l'utilisateur connecté (aujourd'hui : tous locaux) | à faire — dépend de P2 |
| Historique de versions : écran dédié (le store le stocke déjà) | à faire — bonus |
| Glisser-déposer pour réordonner les sections (flèches en place) | à faire — bonus |

## Personne 2 — Backend / Data / Orchestration

| Tâche | Statut |
|---|---|
| Tables `users`, `projects`, `project_history` | à faire |
| Auth Supabase — le dashboard appelle déjà `/auth/v1/token` et `/auth/v1/signup` | à faire |
| Storage — bucket `projects`, chemin `<projectId>/<horodatage>-<nom>` | à faire |
| Edge Function `generate-site` | à faire |
| Edge Function `edit-site` | à faire |
| Edge Function `extract-style` | à faire |
| Edge Function `deploy-site` (orchestration build → Wayhost) | à faire |
| Edge Function `measure-performance` (PageSpeed Insights) | à faire |

> Les signatures attendues par le dashboard sont documentées dans le README,
> section « Ce qui est déjà branchable », et implémentées côté mock dans
> `apps/dashboard/lib/api.ts`.

## Personne 3 — IA / Génération de contenu

| Tâche | Statut |
|---|---|
| Prompt système `generate-site.md` (brief → JSON structuré) | à faire |
| Prompt `edit-site.md` (édition conversationnelle) | à faire |
| Contrainte du modèle à `palettes.json` et aux icônes autorisées | à faire |
| Scraping léger d'inspiration (Cheerio + node-vibrant) | à faire |
| Sourcing d'images Unsplash à partir des `query` générées | à faire |
| Architecture B — génération de code contraint + Sandpack | à faire — bonus |

> Les noms d'icônes autorisés sont exportés par
> `apps/dashboard/components/preview/media.tsx` (`SERVICE_ICON_NAMES`) — un nom
> inventé rend un carré vide.

## Personne 4 — Templates / Déploiement / Optimisation

| Tâche | Statut |
|---|---|
| 3–4 templates Astro (un par catégorie prioritaire) | à faire |
| Rendu identique à la preview du dashboard sur `mocks/example-site.json` | à faire |
| Intégration API Wayhost (repli Vercel) | à faire |
| Compression d'images Sharp (WebP/AVIF) | à faire |
| Lighthouse CI / PageSpeed | à faire |

> `apps/dashboard/mocks/example-site.json` est le JSON factice de référence :
> le template doit le rendre sans rien inventer, et dériver son rendu de
> `visibleSections()` comme le fait la preview.

---

## Points à trancher ensemble

- [ ] **API Wayhost** — confirmer dès H0 qu'une API de déploiement existe
      (et pas seulement un FTP/cPanel). Sinon, repli Vercel décidé tout de
      suite, Wayhost annoncé comme cible de production dans le pitch.
- [x] **`sectionOrder` vs `visible`** — tranché : `sectionOrder` donne
      l'ordre, `visible` fait autorité. Voir README.
- [ ] **Résolution des images Unsplash** — côté Edge Function (au moment de la
      génération) ou côté build Astro ? Le dashboard suppose la première
      option : il affiche la `query` tant que `url` est nulle.
- [ ] **Sous-domaine de déploiement** — dérivé du nom de l'entreprise
      (`suggestSubdomain()` dans `lib/generate.ts`). Gérer les collisions.
