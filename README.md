# Journal de rêves

Application mobile Expo / React Native pour noter ses rêves, les relire, les modifier, les retrouver par recherche et filtres, et suivre quelques statistiques. Les données restent sur le téléphone, dans une base SQLite locale.

Projet de Développement mobile, EPSI B2.

## Sommaire

1. [Lancement](#1-lancement)
2. [Structure et architecture](#2-structure-et-architecture)
3. [Choix de conception et fonctionnalités](#3-choix-de-conception-et-fonctionnalités)
4. [Captures d'écran](#4-captures-décran)

## 1. Lancement

### Prérequis

- [Node.js](https://nodejs.org/) 20 LTS ou plus récent (testé avec Node 24), avec npm
- L'application **Expo Go** sur un téléphone Android ou iOS (Play Store / App Store), compatible avec le SDK 58
- Le téléphone et l'ordinateur sur le même réseau Wi-Fi

### Installation et démarrage

```bash
git clone https://github.com/Maelys-B/journal-reves.git
cd journal-reves
npm install
npx expo start
```

Scanner ensuite le QR code affiché dans le terminal :

- **Android** : depuis l'application Expo Go ;
- **iOS** : avec l'appareil photo, qui ouvre Expo Go.

La base `journal.db` est créée automatiquement au premier lancement : il n'y a rien à configurer.

### Vérifications

```bash
npx tsc --noEmit
npx expo lint
```

Les deux commandes ne remontent aucune erreur.

## 2. Structure et architecture

### Arborescence

```text
journal-reves/
├── app.json                      configuration Expo (nom, icônes, plugins, typedRoutes)
├── docs/captures/                captures d'écran du README
└── src/
    ├── app/                      écrans (routes Expo Router)
    │   ├── _layout.tsx           racine : ouvre la base (SQLiteProvider) et la pile de navigation
    │   ├── (tabs)/
    │   │   ├── _layout.tsx       barre d'onglets native
    │   │   ├── index.tsx         onglet « Nouveau rêve »
    │   │   ├── journal.tsx       onglet « Journal » : recherche, filtres, liste
    │   │   └── stats.tsx         onglet « Statistiques »
    │   └── dream/[id]/
    │       ├── index.tsx         lecture d'un rêve
    │       └── edit.tsx          modification et suppression d'un rêve
    ├── components/               composants d'interface réutilisables
    │   ├── DreamForm.tsx         formulaire de création / modification
    │   ├── DreamList.tsx         liste des rêves
    │   ├── DreamFilters.tsx      barre de recherche et filtres
    │   ├── IconChoice.tsx        choix par pastilles avec icône
    │   ├── StatBars.tsx          graphique en barres horizontales
    │   ├── Card.tsx, Icon.tsx, Screen.tsx, DateField.tsx
    ├── data/
    │   ├── database.ts           schéma SQLite et migrations
    │   └── dream-repository.ts   toutes les requêtes sur les rêves
    ├── constants/                thème clair / sombre, icônes
    ├── hooks/                    useTheme, useColorScheme
    ├── lib/                      normalisation du texte, dates, retours haptiques
    └── types/dream.ts            types Dream, DreamInput, Tag, DreamType, Tone
```

### Rôle de chaque couche

| Couche | Dossier | Rôle |
|---|---|---|
| Écrans | `src/app` | Une route = un fichier (Expo Router). Les écrans gèrent l'état, la navigation et l'affichage des chargements et des erreurs. Ils n'écrivent **aucun SQL** : ils appellent seulement le repository. |
| Composants | `src/components` | Briques d'interface sans accès aux données, partagées entre écrans (le même `DreamForm` sert à la création et à la modification). |
| Repository | `src/data/dream-repository.ts` | Seul point d'accès aux données : `createDream`, `getDream`, `searchDreams`, `updateDream`, `deleteDream`, `listTags`, `getDreamStats`, `dreamToInput`. Il convertit les lignes SQL en objets `Dream` typés. |
| Base | `src/data/database.ts` | Crée le schéma au premier lancement et le fait évoluer avec `PRAGMA user_version`. |

La connexion SQLite est ouverte une seule fois par `SQLiteProvider` dans `src/app/_layout.tsx`. Chaque écran la récupère avec `useSQLiteContext()` et la passe aux fonctions du repository.

### Schéma de la base

```mermaid
erDiagram
    dreams ||--o{ dream_tags : "a"
    tags ||--o{ dream_tags : "est utilisé par"

    dreams {
        TEXT id PK
        TEXT text
        TEXT dream_date
        TEXT type
        TEXT tone
        INTEGER clarity
        TEXT characters "tableau JSON"
        TEXT search_text "texte normalisé pour la recherche"
        TEXT created_at
        TEXT updated_at
    }
    tags {
        TEXT id PK
        TEXT label "libellé affiché"
        TEXT normalized UK "minuscules, sans accents"
    }
    dream_tags {
        TEXT dream_id FK
        TEXT tag_id FK
    }
```

- **`dreams` ↔ `tags` en plusieurs à plusieurs** : un rêve a plusieurs tags, et un même tag est partagé par plusieurs rêves. La table de jointure `dream_tags` relie les deux, avec la clé primaire `(dream_id, tag_id)`.
- **`ON DELETE CASCADE`** sur `dream_tags.dream_id` : supprimer un rêve supprime ses liens. Cela ne marche que si `PRAGMA foreign_keys = ON` est activé à l'ouverture.
- **`tags.normalized UNIQUE`** : « Vol », « VOL » et « vol » donnent un seul tag en base.
- **`characters`** est une liste JSON dans une colonne : les personnages ne sont pas partagés entre rêves, une table dédiée n'était donc pas nécessaire.
- Un index sur `dream_date` accélère le tri du journal.

## 3. Choix de conception et fonctionnalités

### Fonctionnalités obligatoires

| Fonctionnalité | Détail |
|---|---|
| Création | Récit, date, type (ordinaire, lucide, cauchemar, récurrent), tonalité, clarté de 1 à 5, personnages, au moins 2 tags. |
| Stockage SQLite | Les rêves sont conservés après la fermeture de l'application, et les tags sont partagés et dédoublonnés. |
| Lecture | Toucher un rêve du Journal ouvre sa fiche complète. |
| Modification | Le formulaire est pré-rempli avec toutes les valeurs (date, personnages et tags compris). L'ajout ou le retrait de tags est visible dans le Journal dès le retour. |
| Suppression | Elle se fait en deux appuis : « Supprimer », puis « Confirmer la suppression » (ou « Annuler »). |
| Recherche | Elle porte sur le récit, les personnages et les tags, sans tenir compte des accents ni des majuscules (« lycee » trouve « Lycée »). |
| Filtres | Par type, par tonalité et par tags. Ils se combinent entre eux et avec la recherche. Plusieurs tags peuvent être sélectionnés à la fois : seuls les rêves qui les portent tous sont affichés. Seuls les tags réellement utilisés sont proposés. |
| Retours utilisateur | Chargement, rêve introuvable, journal vide, aucun résultat, erreur d'enregistrement, de chargement ou de suppression, formulaire incomplet. |
| Mode clair et sombre | L'application suit le thème du téléphone. Toutes les couleurs viennent de `useTheme()`. |

### Bonus réalisés

**Statistiques** (onglet « Statistiques »)

- Nombre total de rêves.
- Répartition par type et par tonalité.
- Tags les plus fréquents et personnages les plus présents.
- Rêves lucides par mois.
- Les calculs sont faits en SQL dans `getDreamStats` (`GROUP BY`, `COUNT`, `json_each` pour lire les personnages stockés en JSON).
- Les barres sont de simples `View` dont la largeur est proportionnelle à la plus grande valeur.
- Les personnages sont regroupés sans tenir compte de la casse ni des accents : « Léa » et « Lea » comptent pour une seule personne. Le nombre affiché est le nombre de rêves différents où elle apparaît.

**Interface et ergonomie**

- **Écran de lecture** (`/dream/[id]`) : icône du type, date complète, tonalité, clarté en points, récit sélectionnable, personnages et tags en pastilles. Un bouton « Modifier » ouvre le formulaire (`/dream/[id]/edit`).
- **Icônes par type et par tonalité** avec `expo-symbols` : SF Symbols sur iOS, Material Symbols sur Android. On les retrouve dans le Journal, la fiche, le formulaire, les filtres et les statistiques.
- **Retours haptiques** avec `expo-haptics` :
  - vibration légère au toucher d'un rêve ou d'une pastille ;
  - vibration de succès à l'enregistrement ;
  - vibration d'erreur si le formulaire est incomplet ;
  - avertissement au premier appui sur « Supprimer ».
- **Formulaire en cartes** (Récit, Date, Ambiance, Personnages, Tags), avec le type et la tonalité choisis par pastilles.
- **Journal** : compteur de résultats, bouton « Effacer » pour réinitialiser les filtres, état vide illustré.

### Choix techniques

| Choix | Justification |
|---|---|
| **Pattern repository** | Tout le SQL est dans `dream-repository.ts`. Les écrans ne connaissent que des fonctions typées : ils sont plus simples à lire, et un changement de schéma ne touche qu'un fichier. |
| **Requêtes paramétrées** | Toutes les valeurs passent par des `?` et un tableau de paramètres, jamais par concaténation. Cela protège contre l'injection SQL et gère les apostrophes (« l'école »). |
| **Transactions** | `createDream` et `updateDream` écrivent dans `dreams`, `tags` et `dream_tags` dans un seul `withTransactionAsync` : si une étape échoue, rien n'est enregistré à moitié. |
| **Tags normalisés** | `normalizeLabel` met en minuscules et retire les accents et les `#`. `INSERT … ON CONFLICT(normalized) DO NOTHING` réutilise un tag existant au lieu de créer un doublon. |
| **Colonne `search_text`** | SQLite ne sait pas comparer en ignorant les accents. On enregistre donc, avec chaque rêve, une version normalisée du récit, des personnages et des tags, puis on cherche avec `LIKE`. |
| **Migrations par `PRAGMA user_version`** | Le numéro de version est stocké dans la base. Une future évolution du schéma s'ajoute comme une étape `if (version < 2)` sans perdre les données. |
| **Suppression en deux appuis, sans `Alert`** | `Alert.alert` ne fonctionne pas sur le web. Le bouton change de libellé et demande un second appui, ce qui marche partout. |
| **Rechargement au focus** | Le Journal, la fiche et les statistiques se rechargent avec `useFocusEffect` à chaque retour sur l'écran. Un drapeau `active` ignore les résultats d'une requête devenue obsolète, par exemple si l'on change de filtre pendant le chargement. |
| **Routes dynamiques typées** | `typedRoutes` vérifie à la compilation les chemins `/dream/[id]` et `/dream/[id]/edit`. |
| **Composants partagés** | `DreamForm` sert à la création et à la modification. `Card`, `IconChoice` et `Icon` assurent une apparence cohérente entre les écrans. |

### Difficultés rencontrées

- **Clés étrangères désactivées par défaut** : sans `PRAGMA foreign_keys = ON`, le `ON DELETE CASCADE` ne fait rien et des liens orphelins restent dans `dream_tags`. C'est aussi pour cela qu'on utilise `withTransactionAsync` et non `withExclusiveTransactionAsync` : la variante exclusive ouvre une autre connexion, où ce réglage n'est pas actif.
- **Accents et majuscules** : `lower()` de SQLite ne gère pas les accents. La normalisation est donc faite en TypeScript, dans `search_text` pour la recherche et dans le regroupement des personnages pour les statistiques.
- **Filtre par tag devenu invalide** : si le dernier rêve portant un tag sélectionné est supprimé, ce tag disparaît de la liste. Le Journal le retire alors des filtres pour ne pas afficher une liste vide sans raison.
- **Icônes coupées sur Android** : `expo-symbols` dessine les icônes Material comme du texte dans une boîte de taille fixe. Avec une grande taille de police dans les réglages du téléphone, elles étaient rognées. Le composant `Icon` agrandit la boîte selon l'échelle de police.
- **Sélecteurs sur Android** : le `Picker` d'Expo UI était peu pratique sur Android. Il a été remplacé par des pastilles (`IconChoice`), identiques sur toutes les plateformes.

## 4. Captures d'écran

### Création et Journal

| Formulaire de création | Journal | Filtres en action |
|---|---|---|
| ![Formulaire de création](docs/captures/creation.jpg) | ![Journal](docs/captures/journal.jpg) | ![Filtres en action](docs/captures/filtres.jpg) |

### Modification et suppression

| Modification d'un rêve | Suppression avec confirmation |
|---|---|
| ![Modification](docs/captures/modification.jpg) | ![Suppression avec confirmation](docs/captures/suppression.jpg) |

### Bonus

| Statistiques | Interface et ergonomie : écran de lecture |
|---|---|
| ![Statistiques](docs/captures/statistiques.jpg) | ![Écran de lecture](docs/captures/lecture.jpg) |

### Mode clair et mode sombre

| Mode clair | Mode sombre |
|---|---|
| ![Mode clair](docs/captures/mode-clair.jpg) | ![Mode sombre](docs/captures/mode-sombre.jpg) |
