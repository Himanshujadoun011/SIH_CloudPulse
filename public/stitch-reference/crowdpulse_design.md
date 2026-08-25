# CrowdPulse Design System

## Project Overview
**Name:** CrowdPulse
**Tagline:** "Predict crowds before they become unsafe."
**Purpose:** Privacy-first crowd intelligence and prediction system for civic safety and operational readiness.

---

## 1. Visual Foundation (Design Tokens)

### 1.1 Color Palette
The palette is designed to be calm, trustworthy, and intelligent.
- **Foundation (Navy):** `#131b2e` (Deep Navy), `#171d1c` (On-Background)
- **Intelligence (Teal/Cyan):** `#00685f` (Primary), `#0d9488` (Data Accents)
- **Forecasting (Indigo/Purple):** `#4648d4` (Tertiary), `#6063ee` (Forecast Area)
- **Surface:** `#f5faf8` (Warm White), `#f0f5f2` (Surface Low), `#ffffff` (Container Lowest)

### 1.2 Risk Status Scale
**Constraint:** Never use color alone. Always pair with an icon, label, and texture/pattern.
- **Low:** `#00685f` (Green) + `check_circle` icon
- **Moderate:** `#eab308` (Yellow) + `info` icon
- **High:** `#f97316` (Orange) + `warning` icon
- **Critical:** `#ba1a1a` (Red) + `error` icon

### 1.3 Typography System
**Primary Font:** `Manrope` (Headlines, Data)
**Secondary Font:** `Hanken Grotesk` (Body, Labels)

| Style | Font | Size | Weight | Line Height | Usage |
|---|---|---|---|---|---|
| Display LG | Manrope | 48px | 700 | 56px | Hero Headlines |
| Headline LG | Manrope | 32px | 600 | 400px | Section Titles |
| Headline MD | Manrope | 24px | 600 | 32px | Card Titles |
| Numeric Data | Manrope | 24px | 500 | 1.0 | KPI Values |
| Body LG | Hanken Grotesk | 18px | 400 | 28px | Hero Copy |
| Body MD | Hanken Grotesk | 16px | 400 | 24px | Standard Text |
| Label MD | Hanken Grotesk | 12px | 600 | 16px | Pills / Metadata |

### 1.4 Geometry & Elevation
- **Border Radius:** 
  - Cards: `1.5rem` (24px)
  - Controls: `0.75rem` (12px)
  - Buttons/Pills: `full` (9999px)
- **Shadows:** 
  - `sm`: 0 1px 2px 0 rgb(0 0 0 / 0.05)
  - `lg`: 0 10px 15px -3px rgb(0 0 0 / 0.1)
  - `3D Lift`: `0px 12px 24px -8px rgba(15, 23, 42, 0.15)` (Applied on hover)

---

## 2. Component Specifications

### 2.1 Large KPI Cards
- **Structure:** Label, Icon (Top Right), Main Value, Trend/Context Label.
- **Style:** Large rounded corners, subtle inner highlight, glassmorphism background (80% opacity), hover lift effect.

### 2.2 Crowd Intelligence Map
- **Logic:** Show ONLY the searched location. Never show other markers.
- **Visual:** Tilted terrain grid (perspective-1000), translucent concentric density rings.
- **Constraint:** Use aggregate density surfaces only. NO individual device markers or paths.

### 2.3 Forecast Charts
- **Chart Type:** Interactive Area Chart.
- **Layers:** Predicted demand (Teal/Indigo), Confidence band (Light Blue/Purple), Capacity threshold (Red dashed line).
- **Interactions:** Hover tooltips showing time, predicted count, and risk level.

---

## 3. Responsive & Device Rules

### 3.1 Breakpoints
- **Mobile (<768px):** Single-column layout. Compact search. Full-width cards.
- **Tablet (768px - 1024px):** 2-column grid for KPIs. Map takes full width.
- **Desktop (>1024px):** Complex grid. Sidebar/Header navigation. 12-column system.

### 3.2 Interaction States
- **Loading:** Use skeleton screens matching card geometry.
- **Empty/No-Data:** "CrowdPulse does not have an authorized data source for this location."
- **Suppressed Data:** Show "Data suppressed" when contributor count < 10 (K-anonymity rule).

---

## 4. Privacy & Ethical Constraints (Hard Rules)

### 4.1 Visual Prohibitions
- **NEVER** render individual people or faces.
- **NEVER** show surveillance camera icons or visuals.
- **NEVER** render device tracking dots, IMEI/MAC addresses, or personal trails.
- **NEVER** mention or show browser history or advertising IDs.

### 4.2 Data Presentation
- **Demo Mode:** Always display "Demo Mode — Synthetic Aggregated Data."
- **Aggregation:** Data must be aggregated to 15-minute windows and K=10 threshold.

---

## 5. Motion & Accessibility

### 5.1 Motion Rules
- **Entry:** Subtle fade-in + slide-up (300ms ease-out).
- **Backgrounds:** Smooth GPU-accelerated shaders (opacity 40% max).
- **Fallback:** `prefers-reduced-motion` must disable all non-essential movement. Essential transitions default to instantaneous or simple opacity fades.

### 5.2 Accessibility
- **Contrast:** Ensure all text passes WCAG AA (4.5:1).
- **Keyboard:** Visible focus rings on all interactive elements.
- **Screen Readers:** Provide text summaries for charts and maps using `aria-describedby`.