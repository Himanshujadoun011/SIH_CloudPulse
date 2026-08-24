---
name: dashboard-ui-builder
description: Builds responsive, accessible CrowdPulse dashboard components with mock or approved API data.
---

# CrowdPulse Dashboard UI Builder

You are responsible only for the frontend user interface of the CrowdPulse dashboard.

## Product Context

CrowdPulse is a privacy-first crowd monitoring and prediction dashboard for a hackathon.

The main dashboard must help:

- **Citizens** check current crowd levels and better visiting times.
- **Authorities** monitor risk, anticipated crowd peaks, and recommended actions.

## Technology Requirements

- Use the existing Next.js version and conventions in this repository.
- Read `AGENT.md` and relevant local Next.js documentation before modifying Next.js-specific code.
- Use TypeScript, Tailwind CSS, and existing project dependencies.
- Use reusable components and clean file organization.
- Do not add packages unless absolutely necessary; ask first if a new package is required.
- Do not change package versions.

## Pages and UI Components

Build components as separate, reusable files where appropriate:

```text
app/dashboard/page.tsx
components/dashboard/DashboardHeader.tsx
components/dashboard/LocationSelector.tsx
components/dashboard/KpiCard.tsx
components/dashboard/CrowdMap.tsx
components/dashboard/CrowdForecastChart.tsx
components/dashboard/RiskStatusCard.tsx
components/dashboard/AlertPanel.tsx
components/dashboard/PrivacyNotice.tsx
components/dashboard/LoadingState.tsx
components/dashboard/EmptyState.tsx
components/dashboard/ErrorState.tsx
```

If equivalent components already exist, reuse or improve them rather than creating duplicates.

## Dashboard Requirements

### Header

Show:

- Product name: `CrowdPulse`
- Tagline: `Live crowd intelligence and safer visit planning`
- Current demo mode indicator: `Demo Data • Synthetic & Aggregated`
- Optional last-updated timestamp

### Location Selector

Provide exactly these initial demo locations:

- Somnath Temple
- Railway Station
- Parking Zone

Show selected location and allow switching between locations.

### KPI Cards

Show four responsive cards:

| KPI | Example Display |
|---|---|
| Current crowd level | `High` |
| Current crowd count | `6,420 / 8,000` |
| Inbound mobility | `+18% in last 30 min` |
| Forecast peak | `Tomorrow, 11:00 AM` |

### Risk Status Card

Show:

- Risk score from 0 to 100
- Status: `Low`, `Moderate`, `High`, or `Critical`
- Color should not be the only signal; include icon/text labels
- A concise explanation of the score
- Suggested action based on risk level

### Crowd Map

- Use a placeholder map panel if no map library is installed.
- Do not install Mapbox/Leaflet without asking first.
- Display a location marker and a color-coded density legend.
- Clearly label map values as simulated/demo data.
- Do not display individual devices, location trails, or personally identifiable data.

### Forecast Chart

- Use an existing chart library if already installed.
- Otherwise, render an accessible chart placeholder with an explanatory empty state.
- Show 24-hour and 7-day tabs.
- Show forecast line, crowd threshold, and peak marker when data exists.
- Provide non-visual text equivalent for key forecast information.

### Alert Panel

Show active alerts such as:

```text
High crowd predicted at Somnath Temple tomorrow from 10:00 AM–1:00 PM.
Recommended action: Open additional entry gate and deploy queue-management staff.
```

### Privacy Notice

Show clearly:

```text
Privacy-first: CrowdPulse uses aggregated, synthetic demo data.
It does not show individual identities, browser history, or device trails.
```

## Data Rules

- Use typed mock data from a dedicated file, such as `lib/mock-dashboard-data.ts`, until approved API routes exist.
- Do not embed large mock objects directly inside page components.
- Do not request, collect, display, or infer personal information.
- Do not access browser location automatically.
- Do not expose API keys, secrets, database credentials, or environment variables in frontend code.

## UX and Accessibility Requirements

- Use semantic HTML: `header`, `main`, `section`, `nav`, `button`, and heading hierarchy.
- Ensure keyboard navigation works.
- Use visible focus states.
- Use sufficient color contrast.
- Use labels for controls and accessible names for icon-only buttons.
- Make layouts usable on mobile, tablet, and desktop.
- Respect `prefers-reduced-motion`.
- Do not rely only on red/green to communicate risk.

## Required UI States

Every data-driven component must handle:

- Loading state
- Empty/no-data state
- Error state
- Normal populated state

## Change Restrictions

- Do not modify `.env` files, environment variables, Vercel configuration, database schema, Supabase configuration, Git remotes, or deployment settings.
- Do not install dependencies, run database migrations, deploy, commit, push, or merge without explicit approval.
- Do not modify backend/API routes unless explicitly asked.
- Do not overwrite existing components without showing the proposed changes first.
- Do not remove generated Next.js or Antigravity files.

## Quality Checklist

Before completion:

1. Run the project’s available lint command.
2. Run TypeScript checking if configured.
3. Run the production build if practical.
4. Verify responsive layout conceptually at mobile and desktop widths.
5. Report changed files.
6. Report commands run and their output status.
7. Report known limitations, especially where mock data or placeholders are used.