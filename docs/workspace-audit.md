# CrowdPulse Workspace Audit

**Audit Date**: August 23, 2026  
**Project**: CrowdPulse  
**Target**: Real-time civic & crowd incident monitoring platform MVP  

---

## 1. Current Folder Structure

The repository was bootstrapped using `create-next-app` (Next.js 16 App Router) with Tailwind CSS v4 and TypeScript. Below is the current repository hierarchy:

```
/Users/mehakjadoun/crowdpulse/
├── .git/                      # Git version control metadata
├── .gitignore                 # Git ignore rules (node_modules, .next, .env*, etc.)
├── .next/                     # Next.js build/dev runtime cache and types
├── AGENTS.md                  # Next.js AI agent rules (auto-managed block pointing to bundled docs)
├── CLAUDE.md                  # Agent pointer referencing @AGENTS.md
├── README.md                  # Standard Next.js starter documentation
├── eslint.config.mjs          # ESLint 9 flat configuration with eslint-config-next
├── next-env.d.ts              # TypeScript declaration file for Next.js types
├── next.config.ts             # Next.js configuration file (TypeScript)
├── package-lock.json          # Dependency lockfile
├── package.json               # Project manifest, scripts, and installed dependencies
├── postcss.config.mjs         # PostCSS configuration with @tailwindcss/postcss
├── tsconfig.json              # TypeScript compiler configuration (bundler resolution, @/* paths)
├── app/                       # Next.js App Router root directory
│   ├── favicon.ico            # Default site favicon
│   ├── globals.css            # Global CSS with Tailwind CSS v4 (@import "tailwindcss")
│   ├── layout.tsx             # Root layout with Geist/Geist Mono font integration
│   └── page.tsx               # Default starter landing page
├── public/                    # Static asset directory
│   ├── file.svg
│   ├── globe.svg
│   ├── next.svg
│   ├── vercel.svg
│   └── window.svg
└── node_modules/              # Installed npm dependencies
    └── next/dist/docs/        # Version-matched bundled Next.js 16 documentation
```

---

## 2. Existing Next.js Version & Relevant Setup

### Core Framework & Runtime
- **Next.js Version**: `16.3.2`
- **React / React-DOM Version**: `19.2.8` (React 19.2 canary / App Router architecture)
- **TypeScript**: `^5` (Target: `ES2017`, Module Resolution: `bundler`, Path Alias: `@/*` $\rightarrow$ `./*`)
- **Styling**: Tailwind CSS v4 (`tailwindcss: ^4`, `@tailwindcss/postcss: ^4`, `@import "tailwindcss"` in `app/globals.css`)
- **Linting**: ESLint v9 Flat Config (`eslint.config.mjs`) using `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript` (the legacy `next lint` CLI command is removed in Next.js 16).

### Installed MVP Dependencies (`package.json`)
- `@supabase/supabase-js` (`^2.112.3`): Backend database, authentication, and Realtime event streaming.
- `leaflet` (`^1.9.4`) & `react-leaflet` (`^5.0.0`): Interactive geospatial map rendering.
- `recharts` (`^3.10.1`): Data visualization and incident trend charts.
- `lucide-react` (`^1.33.0`): Icon library.
- `zod` (`^4.4.3`): Type-safe runtime schema validation.
- `date-fns` (`^4.4.0`): Date manipulation and formatting.

### Next.js 16 Architectural Conventions & Breaking Changes
From inspection of `node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md`:
1. **Async Request APIs**: `params`, `searchParams`, `cookies()`, `headers()`, and `draftMode()` are strictly Promises and must be awaited. Synchronous access is completely removed.
2. **Turbopack by Default**: Turbopack is the default bundler for both `next dev` and `next build`.
3. **`middleware` renamed to `proxy`**: Next.js 16 deprecates `middleware.ts` in favor of `proxy.ts` (Node.js runtime).
4. **Caching & Revalidation**: `revalidateTag(tag, cacheLifeProfile)` requires two arguments. `updateTag(tag)` is available in Server Actions for read-your-writes immediate refresh. `cacheComponents: true` is the top-level configuration replacing experimental dynamicIO/PPR flags.
5. **Image Optimization**: `next/legacy/image` and `images.domains` are removed/deprecated in favor of `next/image` and `images.remotePatterns`.

---

## 3. Existing Antigravity-Generated Files & Folders

- **`AGENTS.md`**: Contains the managed Next.js AI Agent directive block (`<!-- BEGIN:nextjs-agent-rules -->` ... `<!-- END:nextjs-agent-rules -->`), enforcing that agents reference version-matched documentation inside `node_modules/next/dist/docs/`.
- **`CLAUDE.md`**: References `@AGENTS.md` to ensure any coding assistant inherits the project's agent rules.
- **Antigravity Brain / Memory Store**: External agent data and session transcripts reside in the user's Antigravity data directory (`~/.gemini/antigravity/brain/71f2f40b-0c08-49cd-b7ee-52b29ae6e034`), maintaining a clean repository workspace.

---

## 4. Missing Folders & Files Needed for the CrowdPulse MVP

To deliver a functional CrowdPulse MVP (real-time incident reporting, interactive map, feed, analytics dashboard, and Supabase integration), the following structure must be created:

```
crowdpulse/
├── .env.example                               # Environment variable template (Supabase credentials)
├── types/
│   ├── database.types.ts                      # Supabase Database schema definitions
│   ├── pulse.ts                               # Incident / Pulse domain models & statuses
│   └── geo.ts                                 # Geolocation & bounding box coordinate types
├── lib/
│   ├── supabase/
│   │   ├── client.ts                          # Browser Supabase client (Client Components)
│   │   ├── server.ts                          # Server Supabase client (Server Components, Actions, Route Handlers)
│   │   └── proxy.ts                           # Session refresh handler for Next.js 16 proxy convention
│   ├── validations/
│   │   └── pulse.schema.ts                    # Zod schemas for incident report submissions and filters
│   ├── constants/
│   │   ├── categories.ts                      # Incident categories (Traffic, Safety, Crowd, Weather, etc.)
│   │   └── map-config.ts                      # Default map center, zoom levels, tile layer URLs
│   └── utils/
│       ├── cn.ts                              # Class name merger utility (clsx / tailwind)
│       ├── date.ts                            # Date formatting helpers (date-fns)
│       └── geo.ts                             # Distance calculations & coordinates formatting
├── components/
│   ├── ui/                                    # Reusable UI primitives
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── badge.tsx
│   │   ├── input.tsx
│   │   ├── select.tsx
│   │   ├── modal.tsx
│   │   └── skeleton.tsx
│   ├── layout/                                # Application shell
│   │   ├── Navbar.tsx                         # Header with branding, navigation links, and live indicator
│   │   ├── Footer.tsx                         # Footer component
│   │   └── StatusBanner.tsx                   # Live pulse status banner
│   ├── map/                                   # Map domain components
│   │   ├── PulseMap.tsx                       # Leaflet map container (dynamic client-only import)
│   │   ├── MapMarker.tsx                      # Incident pin marker with severity color coding
│   │   ├── MapPopup.tsx                       # Popover preview for clicked incidents
│   │   └── MapControls.tsx                    # Category filter overlay & location center button
│   ├── feed/                                  # Live incident feed components
│   │   ├── PulseFeed.tsx                      # Main feed container with realtime updates
│   │   ├── PulseCard.tsx                      # Individual incident summary card with upvoting
│   │   └── PulseFilter.tsx                    # Category, severity, and sorting controls
│   ├── forms/                                 # Incident reporting
│   │   └── CreatePulseForm.tsx                # Report creation form with geolocation & category selection
│   └── analytics/                             # Data visualization
│       ├── AnalyticsDashboard.tsx             # Overview metrics cards & chart grid
│       ├── SeverityChart.tsx                  # Severity distribution chart (Recharts)
│       └── ActivityTimelineChart.tsx          # Real-time incident frequency timeline (Recharts)
└── app/
    ├── loading.tsx                            # App Router root loading skeleton
    ├── error.tsx                              # App Router root error boundary
    ├── not-found.tsx                          # App Router 404 page
    ├── map/                                   # Interactive full-screen map route
    │   └── page.tsx
    ├── feed/                                  # Incident feed & search route
    │   └── page.tsx
    ├── report/                                # Incident submission route
    │   └── page.tsx
    ├── analytics/                             # Metrics and trend charts route
    │   └── page.tsx
    └── api/                                   # Next.js 16 Route Handlers
        └── pulses/
            ├── route.ts                       # GET (filtered list) & POST (create pulse)
            └── [id]/
                └── route.ts                   # GET (pulse details) & PATCH (upvote/status update)
```

---

## 5. Recommended First Three Safe Implementation Tasks

### Task 1: Environment Template, Types & Supabase Client Foundation
- **Scope**:
  1. Create `.env.example` documenting required environment keys (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
  2. Implement `types/pulse.ts`, `types/geo.ts`, and `types/database.types.ts` defining incident categories, severity levels (`low`, `medium`, `high`, `critical`), and status enums.
  3. Create `lib/supabase/client.ts` (browser client) and `lib/supabase/server.ts` (Next.js 16 Server Component/Action client).
  4. Define Zod validation schemas in `lib/validations/pulse.schema.ts`.
- **Safety Profile**: Zero risk to existing UI; establishes strictly-typed contracts and data adapters for the entire app.

### Task 2: Design System Primitives, Utility Helpers & App Layout Shell
- **Scope**:
  1. Create `lib/utils/cn.ts`, `lib/utils/date.ts`, and `lib/constants/categories.ts`.
  2. Build foundational UI components in `components/ui/` (`Button`, `Card`, `Badge`, `Input`, `Select`, `Modal`).
  3. Create `components/layout/Navbar.tsx` and `components/layout/Footer.tsx`.
  4. Add Next.js 16 App Router state boundaries (`app/loading.tsx`, `app/error.tsx`, `app/not-found.tsx`).
- **Safety Profile**: Non-destructive visual foundation; provides reusable UI primitives without altering database records or backend routes.

### Task 3: Client-Side Geospatial Map Engine (`Leaflet` / `React-Leaflet`)
- **Scope**:
  1. Create `components/map/PulseMap.tsx` with dynamic loading (`next/dynamic` with `{ ssr: false }`) to ensure Leaflet initializes safely on the client without SSR hydration errors.
  2. Implement `components/map/MapMarker.tsx` and `components/map/MapPopup.tsx` with custom incident pins categorized by severity and type.
  3. Wire up Leaflet CSS styling in compatibility with Tailwind CSS v4.
- **Safety Profile**: Encapsulated map component isolated from server-rendered pipelines, verified to prevent SSR window reference exceptions.

