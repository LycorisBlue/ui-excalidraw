# 📄 Excalidraw SaaS Privé – MEDEV GROUP

## 🎯 Objectif

Mettre en place une version **auto-hébergée, sécurisée et privée d’Excalidraw**, destinée à l’usage interne de **MEDEV GROUP**.
Cette solution permet la **création**, la **modification** et l’**organisation** de tableaux visuels collaboratifs, avec une **sauvegarde automatique** dans une base **PostgreSQL**.

---

## 🏗️ Stack technique

* **Next.js 13+** (App Router, TypeScript)
* **Tailwind CSS** (UI moderne et réactive)
* **Excalidraw** via `@excalidraw/excalidraw`
* **Node.js / API Routes Next.js** (authentification & persistance)
* **Prisma ORM** pour la gestion des modèles
* **PostgreSQL** (déployée sur VPS avec **Docker**)

---

## 🔑 Fonctionnalités prévues

* 🔐 Authentification privée (pas d’inscriptions publiques)
* 💾 Sauvegarde **automatique** des tableaux côté serveur (PostgreSQL)
* 📂 Rechargement d’un tableau existant depuis l’espace utilisateur
* 🗂️ Organisation des tableaux par espaces/dossiers
* 🔗 Partage interne via **lien sécurisé**
* 👥 Gestion des rôles et accès (admin / membre)

---

## 🚀 Méthodologie

Développement en **sprints courts** avec livrable testable à chaque étape :

1. **Sprint 1** – MVP local : création, modification et sauvegarde auto dans PostgreSQL
2. **Sprint 2** – Partage et organisation par espaces
3. **Sprint 3** – Consolidation SaaS (dashboard, gestion d’accès, sauvegardes planifiées)

---

## ▶️ Lancement en local

```bash
# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev

# Application disponible sur http://localhost:3000
```

---

## 📂 Structure du projet

```
ui/
├─ .env                             # Variables (DB_URL, JWT_SECRET…)
├─ next.config.ts                   # Config Next.js
├─ package.json
├─ tsconfig.json
├─ tailwind.config.ts
├─ postcss.config.mjs
├─ prisma/
│  └─ schema.prisma                 # Modèles Prisma (User, Space, Board, Membership)
└─ src/
   ├─ app/
   │  ├─ (auth)/login/page.tsx      # Page de connexion
   │  ├─ (dashboard)/               # Espace protégé (post-login)
   │  │  ├─ layout.tsx              # Layout (sidebar/topbar)
   │  │  ├─ page.tsx                # Dashboard global
   │  │  ├─ spaces/…                # Gestion espaces
   │  │  └─ boards/…                # Gestion & édition tableaux
   │  ├─ api/…                      # API Routes (auth, boards, spaces)
   │  ├─ layout.tsx                 # Layout global
   │  └─ middleware.ts              # Auth middleware
   │
   ├─ components/                   # UI & composants métier
   │  ├─ boards/ExcalidrawCanvas.tsx
   │  ├─ spaces/SpaceCard.tsx
   │  └─ ui/ (Button, Modal…)
   │
   ├─ services/                     # Couche métier
   │  ├─ db.ts
   │  ├─ auth.ts
   │  ├─ boards.ts
   │  └─ spaces.ts
   │
   ├─ lib/                          # Helpers
   │  ├─ constants.ts
   │  ├─ fetcher.ts
   │  ├─ logger.ts
   │  └─ validators.ts
   │
   ├─ types/                        # Types TS
   │  ├─ board.ts
   │  ├─ space.ts
   │  └─ user.ts
   │
   └─ utils/                        # Fonctions utilitaires
      ├─ ids.ts
      └─ time.ts
```

---

## 🗄️ Modèle de données (Prisma)

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
generator client { provider = "prisma-client-js" }

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String   // hash (bcrypt)
  role      Role     @default(MEMBER)
  memberships Membership[]
  boards    Board[]  @relation("OwnerBoards")
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Space {
  id        String       @id @default(cuid())
  name      String
  ownerId   String
  owner     User         @relation(fields: [ownerId], references: [id])
  boards    Board[]
  members   Membership[]
  createdAt DateTime     @default(now())
  updatedAt DateTime     @updatedAt
}

model Membership {
  id        String  @id @default(cuid())
  userId    String
  spaceId   String
  role      Role    @default(MEMBER)
  user      User    @relation(fields: [userId], references: [id])
  space     Space   @relation(fields: [spaceId], references: [id])
}

model Board {
  id        String   @id @default(cuid())
  title     String
  spaceId   String?
  ownerId   String
  data      Json     // ← scene Excalidraw (elements, appState, files)
  owner     User     @relation("OwnerBoards", fields: [ownerId], references: [id])
  space     Space?   @relation(fields: [spaceId], references: [id])
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

enum Role { ADMIN MEMBER }
```

---