# Fusion

A calm task tracker. This repository is the frontend for a Django REST Framework task tracker API. The backend lives in a separate repository.

Link: https://fusion-ruddy-five.vercel.app/

## Features

- Register, log in and log out (token authentication).
- Tasks: create, edit, mark done and delete, with pages of 10.
- Search and filters: status, priority, category, overdue only, and sorting by deadline, priority or creation date.
- Categories: add, rename and delete. Deleting a category keeps its tasks.
- Progress: summary numbers, a daily completed-tasks chart (7, 14 or 30 days) and a status breakdown.
- Light and dark theme. Works on phones.

## Stack

- [Next.js (App Router)](https://nextjs.org/docs/app)
- [React](https://react.dev)
- [TypeScript](https://www.typescriptlang.org)
- [Tailwind CSS](https://tailwindcss.com)
- [Recharts](https://recharts.org)
- [Framer Motion](https://www.framer.com/motion/)
- [Lucide React](https://lucide.dev/guide/packages/lucide-react)
- [React Icons](https://react-icons.github.io/react-icons/)


## Project structure

```
fusion/
├── app/
│   ├── (app)/                    # Pages behind login, sharing one layout
│   │   ├── layout.tsx            # Header, bottom/top navigation, page card
│   │   ├── auth-guard.tsx        # Sends visitors without a token to /login
│   │   ├── nav.tsx               # Navigation bar that hides on scroll
│   │   ├── logout-button.tsx
│   │   ├── tasks/page.tsx        # Task list, form, search and filters
│   │   ├── categories/page.tsx   # Category list and form
│   │   ├── progress/page.tsx     # Summary numbers and charts
│   │   └── settings/page.tsx     # Account details and log out
│   ├── login/page.tsx
│   ├── register/page.tsx
│   ├── auth-form.tsx             # Form shared by login and register
│   ├── layout.tsx                # Root layout: fonts, theme, intro
│   ├── page.tsx                  # Redirects / to /tasks
│   ├── intro.tsx                 # Loading intro, once per browser session
│   ├── logo.tsx
│   ├── icon.svg                  # Browser tab icon
│   ├── theme_provider.tsx
│   ├── theme_toggle.tsx
│   └── globals.css               # Theme colors and animations
├── components/ui/                # Visual building blocks
│   ├── stacking-navbar.tsx       # Expanding chip filter
│   ├── tubelight-navbar.tsx      # Navigation tabs
│   ├── weight-sweep-preloader.tsx
│   └── background-ascii-wake.tsx # Animated background on login and register
├── lib/
│   ├── api.ts                    # Fetch wrapper: token header, JSON, errors, 401 handling
│   ├── token.ts                  # Saved login token
│   ├── categories.ts             # Loads every page of categories
│   ├── use-api.tsx               # Data loading hook and status message
│   └── use-or-hide-on-scroll.ts
├── Todo-List API copy.yaml       # OpenAPI schema of the backend
├── next.config.ts
└── .env.example
```

## Run locally

Requirements: Node.js 20 or newer, and the backend API running somewhere you can reach.

```bash
npm install
cp .env.example .env.local   # then set the API address
npm run dev
```

Open http://localhost:3000.

## Configuration

| Variable | Example | Notes |
|----------|---------|-------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Base address of the API, with no trailing slash. It is built into the site, so change it before you build or deploy. |

The backend must allow this frontend's origin in its CORS settings. Requests from any other origin are blocked.

## Scripts

| Command | What it does |
|---------|--------------|
| `npm run dev` | Start the development server. |
| `npm run build` | Build for production. |
| `npm run start` | Serve the production build. |
| `npm run lint` | Run ESLint. |

## API

The OpenAPI schema is in `Todo-List API copy.yaml`. The frontend uses only the endpoints and fields it describes.

The backend runs on Render's free plan, which sleeps when idle. The first request after a pause can take about a minute, and the app shows a loading message while it waits.

## Deploy to Vercel

1. Import the repository in Vercel.
2. Under Settings, then Environment Variables, set `NEXT_PUBLIC_API_URL` to the deployed API address.
3. Add the Vercel production address to the backend's allowed CORS origins.
4. Deploy. If you change the variable later, redeploy so the new value is built in.

Preview deployments get their own addresses, so they can only reach the API if the backend allows those origins as well.

## Some things I did myself

1. Hiding navbar with spring pop up animation
2. Changed colours of some buttons from green to grey and dark
3. Added theme shift
4. And prompts in general
