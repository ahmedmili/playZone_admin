# 🎯 PlayZone Admin Panel

Panel d'administration pour la plateforme PlayZone, construit avec Next.js 16, React 19, TypeScript et Tailwind CSS.

## 📋 Prérequis

- Node.js (v18 ou supérieur)
- npm ou yarn
- Backend PlayZone en cours d'exécution (port 3000 par défaut)

## 🚀 Installation

1. Installer les dépendances :
```bash
npm install
```

2. Créer un fichier `.env.local` à la racine du projet (copier depuis `env.example`) :
```bash
cp env.example .env.local
```

Puis modifier `.env.local` avec votre configuration :
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
# ou
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
NODE_ENV=development
```

**⚠️ Important** : Après modification du fichier `.env.local`, vous devez **redémarrer le serveur de développement** (`npm run dev`) pour que les changements soient pris en compte.

3. Démarrer le serveur de développement :
```bash
npm run dev
```

L'application sera accessible sur [http://localhost:3001](http://localhost:3001)

## 🏗️ Structure du Projet

```
admin/
├── src/
│   ├── app/              # Pages Next.js (App Router)
│   │   ├── login/       # Page de connexion
│   │   ├── dashboard/   # Dashboard principal
│   │   ├── users/       # Gestion des utilisateurs
│   │   └── ...
│   ├── components/      # Composants React réutilisables
│   │   └── layout/      # Layout et Sidebar
│   ├── lib/             # Utilitaires et configurations
│   │   ├── api/         # Client API et endpoints
│   │   └── utils/       # Fonctions utilitaires
│   └── store/           # State management (Zustand)
└── public/              # Fichiers statiques
```

## 🔐 Authentification

L'authentification utilise JWT avec stockage dans localStorage. Seuls les utilisateurs avec le rôle `ADMIN` peuvent accéder au panel.

## 📦 Technologies Utilisées

- **Next.js 16** - Framework React avec App Router
- **React 19** - Bibliothèque UI
- **TypeScript** - Typage statique
- **Tailwind CSS** - Framework CSS
- **Axios** - Client HTTP
- **TanStack Query** - Gestion des données serveur
- **Zustand** - State management
- **Lucide React** - Icônes

## 🎨 Fonctionnalités

### ✅ Implémenté

- ✅ Authentification (login/logout)
- ✅ Layout avec sidebar
- ✅ Dashboard avec statistiques
- ✅ Page de gestion des utilisateurs (liste, recherche, filtres)

### 🚧 En cours / À venir

- ⚠️ Statistiques réelles dans le dashboard
- ⚠️ Gestion complète des utilisateurs (créer, modifier, supprimer)
- ⚠️ Page de gestion des équipes
- ⚠️ Page de gestion des matchs
- ⚠️ Page de gestion des stades
- ⚠️ Page de gestion des réservations

## 🔧 Configuration

### Variables d'environnement

- `NEXT_PUBLIC_API_URL` - URL de l'API backend (défaut: http://localhost:3000)

## 📝 Scripts Disponibles

- `npm run dev` - Démarrer le serveur de développement
- `npm run build` - Construire pour la production
- `npm run start` - Démarrer le serveur de production
- `npm run lint` - Linter le code

## 🚀 Déploiement

Le projet peut être déployé sur Vercel, Netlify ou tout autre hébergeur supportant Next.js.

---

**Dernière mise à jour** : Janvier 2025
