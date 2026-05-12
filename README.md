# 🎂 Livre d'or d'anniversaire

Application web de livre d'or pour un anniversaire, déployable sur Vercel gratuitement.

## Pages

| URL | Description |
|-----|-------------|
| `/` | Formulaire invités (à partager via QR code) |
| `/display` | Affichage poster de tous les messages |
| `/display?for=Sophie` | Affichage avec le nom de l'anniversaire |

---

## Démarrage local (sans base de données)

```bash
npm install
npm run dev
```

Les messages sont stockés dans `data/messages.json`.  
Ouvrez http://localhost:3000 pour le formulaire et http://localhost:3000/display pour l'affichage.

---

## Déploiement sur Vercel (guide complet)

### Étape 1 — Créer un compte GitHub

1. Allez sur https://github.com et cliquez **Sign up**
2. Choisissez un nom d'utilisateur, entrez votre email, créez un mot de passe
3. Vérifiez votre email

### Étape 2 — Créer un compte Vercel

1. Allez sur https://vercel.com et cliquez **Sign Up**
2. Choisissez **Continue with GitHub** (recommandé — lie directement les deux comptes)
3. Autorisez Vercel à accéder à votre GitHub

### Étape 3 — Importer le projet dans Vercel

1. Sur le dashboard Vercel, cliquez **Add New… → Project**
2. Sélectionnez le dépôt `birthday-guestbook` (ou le nom que vous avez choisi)
3. Cliquez **Deploy** — Vercel détecte automatiquement Next.js

> Le premier déploiement fonctionnera mais les messages seront en stockage temporaire.  
> Pour les rendre **permanents**, suivez l'étape 4.

### Étape 4 — Ajouter une base de données Postgres (gratuit)

1. Dans votre projet Vercel, allez dans l'onglet **Storage**
2. Cliquez **Create Database → Postgres (Neon)**
3. Choisissez un nom (ex : `guestbook-db`), région **Frankfurt** ou **Washington D.C.**
4. Cliquez **Create**
5. Vercel injecte automatiquement les variables d'environnement — **aucune configuration manuelle requise**
6. Cliquez **Redeploy** dans l'onglet **Deployments** pour que le déploiement prenne en compte la DB

La table `messages` est créée automatiquement au premier appel.

### Étape 5 — Partager avec vos invités

- **Formulaire invités** : `https://votre-projet.vercel.app/`
- **Page d'affichage** : `https://votre-projet.vercel.app/display?for=Sophie`

Générez un QR code pointant vers la page invités sur https://www.qr-code-generator.com  
(la page d'affichage en génère aussi un automatiquement dans le coin bas-droit)

---

## Stack technique

- **Next.js 14** App Router
- **Tailwind CSS** pour le design
- **@vercel/postgres** (Neon) pour la persistance en production
- Fallback fichier JSON pour le développement local
