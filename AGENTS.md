<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# CrowdPulse Project Instructions

## Product Goal

Build a privacy-first crowd monitoring and crowd prediction dashboard
for a hackathon.

## MVP Scope

- Track three demo locations: Somnath Temple, Railway Station, and Parking Zone.
- Show crowd status: Low, Moderate, High, and Critical.
- Provide a live crowd score and a 24-hour/7-day crowd forecast.
- Use only synthetic device-movement data, event-calendar data, and mock or aggregated search-interest signals.
- Show risk alerts and suggested actions for authorities and citizens.

## Technical Stack

- Next.js with TypeScript and Tailwind CSS
- Vercel deployment
- Recharts for data visualization
- Leaflet or Mapbox for map visualizations
- Supabase/PostgreSQL only if persistent storage is required

## Privacy Rules

- Never use browser history, personal Google search data, IMEI, MAC addresses, phone numbers, advertising IDs, or facial recognition.
- Never store persistent individual device IDs or exact long-term trajectories.
- Aggregate crowd observations by coarse location grid and 15-minute time windows.
- Do not show public crowd data where fewer than 10 devices contribute.
- Use synthetic data until a properly authorized data source is available.
- Do not expose API keys, tokens, or secrets in client-side code.

## Safety and Change Controls

- Do not delete or rename generated Antigravity/Next.js files.
- Do not modify `.env` files, Vercel settings, Git remotes, database credentials, or package versions without asking first.
- Do not deploy, push commits, merge branches, or run destructive commands unless explicitly instructed.
- Do not add APIs requiring paid credentials unless clearly marked as optional.

## Code Quality

- Read the installed Next.js documentation before adding or changing Next.js-specific code.
- Use strict TypeScript and validate API request input with Zod.
- Add loading, empty, and error states to user-facing pages.
- Keep components small, reusable, responsive, and accessible.
- Run lint, type checking, and production build checks after work.
- After each task, list changed files, tests run, and known limitations.