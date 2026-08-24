# CrowdPulse Project Rules

## Product Objective
Build a privacy-first crowd prediction dashboard for a hackathon.

## MVP Scope
- Track only aggregate crowd density for 3 predefined places.
- Use synthetic device movement and mock/aggregated search trend data.
- Forecast the next 24 hours and 7 days.
- Never store individual identifiers or exact persistent trajectories.

## Stack
- Next.js + TypeScript + Tailwind
- Supabase Postgres
- Leaflet
- Recharts
- Vercel deployment

## Privacy Rules
- Aggregate device counts by grid and 15-minute time bucket.
- Do not store raw device identifiers.
- Suppress results when count is below 10 devices.
- Add a visible privacy notice to the UI.