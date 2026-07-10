---
name: Logistics Core
colors:
  surface: '#fcf8fa'
  surface-dim: '#dcd9db'
  surface-bright: '#fcf8fa'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3f5'
  surface-container: '#f0edef'
  surface-container-high: '#eae7e9'
  surface-container-highest: '#e4e2e4'
  on-surface: '#1b1b1d'
  on-surface-variant: '#45464d'
  inverse-surface: '#303032'
  inverse-on-surface: '#f3f0f2'
  outline: '#76777d'
  outline-variant: '#c6c6cd'
  surface-tint: '#565e74'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#131b2e'
  on-primary-container: '#7c839b'
  inverse-primary: '#bec6e0'
  secondary: '#515f74'
  on-secondary: '#ffffff'
  secondary-container: '#d5e3fd'
  on-secondary-container: '#57657b'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#002113'
  on-tertiary-container: '#009668'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2fd'
  primary-fixed-dim: '#bec6e0'
  on-primary-fixed: '#131b2e'
  on-primary-fixed-variant: '#3f465c'
  secondary-fixed: '#d5e3fd'
  secondary-fixed-dim: '#b9c7e0'
  on-secondary-fixed: '#0d1c2f'
  on-secondary-fixed-variant: '#3a485c'
  tertiary-fixed: '#6ffbbe'
  tertiary-fixed-dim: '#4edea3'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#005236'
  background: '#fcf8fa'
  on-background: '#1b1b1d'
  surface-variant: '#e4e2e4'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  data-mono:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  container-max: 1440px
  gutter: 16px
---

## Brand & Style

This design system is engineered for high-stakes enterprise logistics and vehicle management. The brand personality is rooted in **Reliability, Precision, and Efficiency**. It serves users who manage complex data flows, requiring a UI that recedes to prioritize information clarity while maintaining a professional, authoritative presence.

The chosen style is **Modern Corporate Minimalism**. It focuses on:
- **Functional Density:** Optimizing screen real estate for data-heavy inventory views without sacrificing legibility.
- **Systematic Order:** Using clear structural lines and a rigorous grid to convey stability.
- **Trust-Oriented Aesthetics:** A neutral, high-contrast palette that ensures accessibility and reduces cognitive load during long work sessions.
- **Operational Clarity:** Using color purposefully to indicate status and urgency, moving away from purely decorative elements.

## Colors

The palette is designed for prolonged professional use, emphasizing hierarchy through value and saturation.

- **Primary & Secondary:** Deep Navy (`#0F172A`) and Slate Blue (`#334155`) form the core structural identity. They are used for navigation, primary actions, and high-level headers to establish trust.
- **Semantic Accents:** 
  - **Emerald Green (`#10B981`):** Reserved exclusively for 'Available' status, 'Success' states, and positive growth indicators.
  - **Amber (`#F59E0B`):** Utilized for 'Reserved', 'Pending', and cautionary logistics alerts.
- **Neutrals:** The background uses a cool White/Gray (`#F8FAFC`) to minimize glare. Borders and dividers use a subtle Slate (`#E2E8F0`) to create structure without visual noise.

## Typography

The typography system leverages **Inter** for its exceptional legibility in data-dense environments. 

- **Data Density:** Body sizes are slightly smaller than consumer standards (14px default) to allow more information to be visible on inventory dashboards.
- **Tabular Figures:** For vehicle identification numbers (VIN), pricing, and quantities, use the `data-mono` role which enables tabular (monospaced) numbers to ensure vertical alignment in tables.
- **Hierarchical Contrast:** Use Weight (Bold/SemiBold) rather than size to differentiate headers from body text, maintaining a compact vertical footprint.
- **Labels:** Small caps or tracked-out uppercase labels should be used for metadata headers to clearly separate "Field Name" from "Value."

## Layout & Spacing

This design system employs a **Fluid Grid** model based on a 4px baseline shift to ensure precise alignment of data rows.

- **Grid System:** A 12-column grid is used for desktop layouts. In inventory management views, the sidebar is fixed (240px) while the main content area expands.
- **Data Tables:** Use a "Compact" vertical rhythm for tables (8px padding top/bottom) and a "Relaxed" rhythm for forms (16px padding).
- **Breakpoints:**
  - **Desktop (1280px+):** Full 12-column layout with persistent sidebar.
  - **Tablet (768px - 1279px):** 8-column layout, sidebar collapses to an icon-only rail or hamburger menu.
  - **Mobile (<767px):** 4-column layout, horizontal scrolling enabled for data tables with "Sticky" first columns (Vehicle Name/VIN).

## Elevation & Depth

Visual hierarchy is achieved through **Tonal Layers** and **Low-Contrast Outlines** rather than heavy shadows, ensuring the UI remains crisp on varied display qualities.

- **Level 0 (Background):** `#F8FAFC`. Used for the main canvas.
- **Level 1 (Surface):** `#FFFFFF` with a 1px solid border in `#E2E8F0`. Used for cards, table headers, and secondary sections.
- **Level 2 (Overlay):** Used for dropdowns and modals. Employs a very soft, subtle shadow: `0px 4px 12px rgba(15, 23, 42, 0.08)`.
- **Interactive States:** Buttons and clickable rows use a subtle background shift (e.g., to `#F1F5F9`) on hover rather than an elevation increase.

## Shapes

The shape language is **Soft and Geometric**, utilizing subtle rounding to feel modern while maintaining a professional "grid-first" appearance.

- **Standard Elements:** Buttons, input fields, and small cards use a **4px (0.25rem)** corner radius.
- **Large Containers:** Modals and main dashboard panels use an **8px (0.5rem)** radius.
- **Status Badges:** Use a "capsule" or fully rounded style to differentiate them from interactive buttons.
- **Consistency:** Avoid mixed radii within the same component group to maintain a clean, architectural look.

## Components

- **Buttons:** 
  - *Primary:* Solid Deep Navy with white text. 
  - *Secondary:* White background with Slate Blue border and text. 
  - *Status:* Emerald or Amber backgrounds are reserved for status indicators, not action buttons, to avoid semantic confusion.
- **Data Tables:** The core of the platform. Features include zebra-striping (very faint gray), sticky headers, and specific column alignments (text left, numbers right).
- **Status Badges:** Compact, high-contrast pills. 
  - *Available:* Light emerald background with deep emerald text.
  - *Reserved:* Light amber background with deep amber text.
- **Input Fields:** 1px Slate Blue border that thickens and darkens on focus. Labels are always persistent (not floating) to ensure data-entry speed.
- **Inventory Cards:** Minimalist blocks with a 1px border. The vehicle image occupies the top half, with 3-4 key data points (Year, Model, VIN, Status) clearly displayed in a grid below.
- **Logistics Timeline:** A vertical stepper component with thin connectors to show vehicle transit history.