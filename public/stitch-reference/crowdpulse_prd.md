# CrowdPulse | Project Requirements Document (PRD)

## 1. Project Overview
**Name:** CrowdPulse
**Tagline:** "Predict crowds before they become unsafe."
**Mission:** To provide a privacy-first crowd intelligence and prediction system that empowers civic authorities and citizens with actionable safety insights while maintaining absolute anonymity.

---

## 2. Problem Statement
Urban environments and religious sites often face sudden, unsafe crowd densities. Existing solutions often rely on invasive surveillance (facial recognition, individual device tracking) or lag-time reporting, creating a conflict between public safety and individual privacy.

---

## 3. Core Features & Functionality

### 3.1 Search-First Entry
- Users must search for a specific location to access data.
- **Privacy Rule:** No "all-locations" dashboard. Data is surfaced only upon intent.

### 3.2 Real-Time Risk Dashboard
- **KPIs:** Crowd Risk Score (0-100), Current Count, Inbound Velocity, and Search Interest.
- **Visual Intelligence:** Aggregate density map showing concentric risk zones (Green to Red).
- **Decision Support:** Automated guidance for authorities (e.g., "Open extra gate") and citizens (e.g., "Visit after 2 PM").

### 3.3 Forecast Center
- **Temporal Views:** 24-hour and 7-day outlooks.
- **Predictive Analytics:** Interactive area charts with confidence bands and capacity threshold markers.

### 3.4 Operational Scheduling (Venue Specific)
- Vertical/Horizontal timelines for seasonal operations (e.g., Somnath Temple Summer vs. Winter schedules).
- Integration of ritual/event timings into crowd predictions.

---

## 4. Technical Constraints

### 4.1 Privacy Architecture (The "Privacy Shield")
- **K-Anonymity:** Data is only displayed when contributor count (K) ≥ 10.
- **Temporal Aggregation:** Data is grouped into 15-minute windows.
- **Synthetic Data:** Current demo utilizes synthetic, aggregated signals to ensure zero-risk testing.

### 4.2 Prohibited Visuals (Hard Constraints)
- **NO** facial recognition or individual people rendering.
- **NO** device tracking dots (IMEI, MAC, Advertising IDs).
- **NO** surveillance camera icons or CCTV aesthetics.
- **NO** personal trails or individual GPS history.

---

## 5. Design System Summary
- **Palette:** Foundation Navy (#131b2e), Intelligence Teal (#00685f), Forecast Indigo (#4648d4).
- **Typography:** Manrope (Headlines/Data), Hanken Grotesk (Body/Labels).
- **Aesthetic:** "Living City" — clean light backgrounds, 3D layered cards, topographic accents.

---

## 6. Success Metrics
- **Safety Lead Time:** Ability to predict high-risk density 2 hours in advance.
- **Privacy Compliance:** 100% adherence to zero-PII (Personally Identifiable Information) collection.
- **User Trust:** High qualitative trust scores from civic authorities regarding data anonymity.
