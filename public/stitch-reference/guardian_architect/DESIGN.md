---
name: Guardian Architect
colors:
  surface: '#f5faf8'
  surface-dim: '#d6dbd9'
  surface-bright: '#f5faf8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f5f2'
  surface-container: '#eaefed'
  surface-container-high: '#e4e9e7'
  surface-container-highest: '#dee4e1'
  on-surface: '#171d1c'
  on-surface-variant: '#3d4947'
  inverse-surface: '#2c3130'
  inverse-on-surface: '#edf2f0'
  outline: '#6d7a77'
  outline-variant: '#bcc9c6'
  surface-tint: '#006a61'
  primary: '#00685f'
  on-primary: '#ffffff'
  primary-container: '#008378'
  on-primary-container: '#f4fffc'
  inverse-primary: '#6bd8cb'
  secondary: '#565e74'
  on-secondary: '#ffffff'
  secondary-container: '#dae2fd'
  on-secondary-container: '#5c647a'
  tertiary: '#4648d4'
  on-tertiary: '#ffffff'
  tertiary-container: '#6063ee'
  on-tertiary-container: '#fffbff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#89f5e7'
  primary-fixed-dim: '#6bd8cb'
  on-primary-fixed: '#00201d'
  on-primary-fixed-variant: '#005049'
  secondary-fixed: '#dae2fd'
  secondary-fixed-dim: '#bec6e0'
  on-secondary-fixed: '#131b2e'
  on-secondary-fixed-variant: '#3f465c'
  tertiary-fixed: '#e1e0ff'
  tertiary-fixed-dim: '#c0c1ff'
  on-tertiary-fixed: '#07006c'
  on-tertiary-fixed-variant: '#2f2ebe'
  background: '#f5faf8'
  on-background: '#171d1c'
  surface-variant: '#dee4e1'
typography:
  display-lg:
    fontFamily: Climate Crisis
    fontSize: 48px
    fontWeight: '400'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Climate Crisis
    fontSize: 32px
    fontWeight: '400'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Climate Crisis
    fontSize: 24px
    fontWeight: '400'
    lineHeight: 32px
  headline-sm:
    fontFamily: Climate Crisis
    fontSize: 20px
    fontWeight: '400'
    lineHeight: 28px
  body-lg:
    fontFamily: Comfortaa
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Comfortaa
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Comfortaa
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Ibm Plex Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  numeric-data:
    fontFamily: Climate Crisis
    fontSize: 24px
    fontWeight: '400'
    lineHeight: '1'
    letterSpacing: -0.01em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  2xl: 64px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 32px
---

## Brand & Style

The design system is engineered for civic-tech and safety operations, embodying the persona of a "Guardian Architect." It translates complex urban data into a calm, navigable "living city" aesthetic. The visual narrative balances high-stakes reliability with an intelligent, forecasting-oriented interface.

The design style is **Eclectic Neo-Brutalism**. It blends structured, information-dense layouts with high-impact, expressive typography and organic elements like topographic textures. By utilizing a mix of bold "Climate Crisis" display faces and softened geometric shapes, the system avoids the coldness of traditional enterprise software. It is designed to feel proactive and urgent—shifting the user's emotional state from "crisis management" to "intelligent oversight" with a distinct, authoritative voice.

## Colors

The palette is anchored by **Deep Navy (#0F172A)**, providing a grounding foundation for structural elements and typography. **Teal (#0D9488)** serves as the primary intelligence accent, used for data-driven insights and active states, while **Indigo (#6366F1)** is reserved specifically for forecasting and AI-augmented features.

The **Risk Scale** is a critical functional layer. Each level must be accompanied by its specific color and a distinct pattern or icon to ensure accessibility (e.g., Low uses a subtle dot pattern, while Critical uses a dense diagonal hatch). Surfaces use a soft slate background to reduce eye strain during long shifts, while components utilize pure white to create "lift" from the canvas.

## Typography

This design system employs a specialized triple-font strategy. **Climate Crisis** is used for all headlines and high-impact data points, providing a heavy, climate-conscious visual urgency to titles and KPIs. **Comfortaa** handles body text, offering a friendly and approachable geometric roundness that balances the intensity of the headlines. **IBM Plex Sans** is utilized for functional labels and UI controls, ensuring technical precision and high legibility in dense data environments.

For numerical data, Climate Crisis provides a unique, bold aesthetic for high-level dashboards. On mobile devices, `display-lg` should scale down to `headline-lg` to maintain visual hierarchy without overwhelming the viewport.

## Layout & Spacing

The layout follows a **Fluid Grid** model with a 12-column structure for desktop and a 4-column structure for mobile. A rhythmic 8px spacing system ensures consistent vertical and horizontal alignment. 

Margins and gutters are generous (24px on desktop) to support the "breathable" living city aesthetic. Layouts should prioritize information grouping through high-contrast spacing (using `2xl` for section breaks) rather than heavy lines. On tablets and desktops, sidebars should utilize a "floating" container style rather than being pinned to the edge, further reinforcing the layered depth philosophy.

## Elevation & Depth

Hierarchy is established through **Tonal Layering** and **Controlled Glassmorphism**. 
- **Level 0 (Canvas):** Soft slate background with subtle topographic-line textures in a faint 5% opacity stroke.
- **Level 1 (Cards):** Pure white surfaces with a 1px soft border (#E2E8F0) and an ambient shadow (0px 4px 20px rgba(15, 23, 42, 0.05)).
- **Level 2 (Overlays/Modals):** Glassmorphic surfaces with a 12px backdrop blur and 80% opacity, creating a sense of "transparency into the data."
- **Interactive Depth:** Key cards (KPIs) utilize a "3D Hover Lift," where the shadow expands and the element translates slightly on the Y-axis to indicate clickability.

## Shapes

The shape language is defined by **Standard Roundedness**. This geometry provides a balanced, professional feel that works in harmony with the round characters of the Comfortaa body font.

- **Standard Cards:** 16px (1rem) corner radius.
- **Segmented Controls:** 8px (0.5rem) corner radius.
- **Interactive Buttons:** 8px (0.5rem) for standard actions, or fully rounded (pill) for specific high-priority status indicators.
- **Status Badges:** Fully rounded to differentiate them from interactive utility components.

## Components

### High-Impact KPI Cards
Cards display a primary metric in Climate Crisis (Numeric-Data), an trend indicator (Area Chart with confidence bands), and a Risk Scale colored border on the left edge. They feature a 3D hover lift effect.

### Terrain Containers
Map-based views are housed in slightly tilted containers that use a "shadow-depth" effect to appear as if they are a physical 3D layer sitting above the canvas.

### Segmented Controls
Used for switching between data views (e.g., Live vs. Forecast). These must have an 8px radius, a light slate background, and a white "floating" active state indicator.

### Privacy-First Status Badges
Badges used for data sensitivity or operational status. They combine a small dot icon with IBM Plex Sans labels. If data is redacted, a "dotted route" pattern fill is used within the badge.

### Input Fields & Controls
Form elements use a 1px border that shifts to Teal (#0D9488) on focus. Checkboxes and radio buttons are "softened"—checkboxes use a 4px radius while radios remain circular.

### Charts & Data Viz
Line and Area charts must include "Confidence Bands" (shaded areas representing statistical margin of error) using 10% opacity fills of the Indigo forecasting color. Axes and legends use IBM Plex Sans for maximum technical clarity.