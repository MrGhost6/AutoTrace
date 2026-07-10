---
name: Logistics Mobile Core
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#45464d'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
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
  tertiary-container: '#001d31'
  on-tertiary-container: '#188ace'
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
  tertiary-fixed: '#cce5ff'
  tertiary-fixed-dim: '#93ccff'
  on-tertiary-fixed: '#001d31'
  on-tertiary-fixed-variant: '#004b73'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  headline-lg-mobile:
    fontFamily: Public Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.02em
  headline-md-mobile:
    fontFamily: Public Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Public Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Public Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Public Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  data-tabular:
    fontFamily: Public Sans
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
  margin-mobile: 1rem
  gutter-mobile: 0.75rem
  touch-target-min: 48px
  stack-sm: 0.5rem
  stack-md: 1rem
  stack-lg: 1.5rem
---

## Brand & Style
This design system is engineered for high-stakes logistics environments where speed and accuracy are paramount. The brand personality is **reliable, efficient, and authoritative**. The visual style follows a **Modern Corporate** aesthetic with a focus on utility. 

To adapt for mobile, the design system prioritizes a "Glance-and-Go" philosophy. This means maximizing information density without sacrificing clarity. Elements are structured to feel stable and professional, using a clean slate and navy palette to evoke a sense of institutional trust. The interface avoids unnecessary decorative elements, favoring structural integrity and clear data visualization.

## Colors
The color palette is built on a foundation of **Navy (Primary)** and **Slate (Neutral)** to maintain a serious, professional tone suitable for supply chain and logistics management.

- **Primary (#0F172A):** Used for critical branding, headers, and primary actions. It provides the strongest visual weight.
- **Secondary (#334155):** Used for sub-navigation and secondary interface elements.
- **Tertiary (#0284C7):** A technical blue used sparingly for interactive highlights, text links, and active states to guide the eye.
- **Neutral (#64748B):** Used for supporting text, borders, and icons to create a clear hierarchy.

The default mode is **Light**, optimized for high visibility in various lighting conditions, including outdoor environments common in logistics.

## Typography
The design system utilizes **Public Sans** for its exceptional legibility and institutional feel. For the mobile adaptation, font sizes are optimized to ensure a comfortable reading experience on small screens while maintaining high data density.

Headlines are slightly condensed in size but use heavier weights to ensure structural hierarchy remains visible. Body text is set at 16px for primary reading to prevent eye strain during extended use. A specific `data-tabular` style is defined for logistics metrics (weights, quantities, timestamps), utilizing tabular numerals to ensure columns of numbers align perfectly for quick scanning.

## Layout & Spacing
The layout follows a **4-column fluid grid** for mobile devices. A base unit of **8px** governs all spacing decisions to create a rhythmic, predictable UI.

- **Margins:** A consistent 16px (1rem) margin is applied to the left and right of the screen.
- **Touch Targets:** All interactive elements (buttons, checkboxes, list items) have a minimum height of 48px to accommodate one-handed mobile use and prevent mis-taps.
- **Vertical Rhythm:** Content is organized in vertical stacks. Use `stack-md` between logical groups and `stack-sm` between related elements (e.g., a label and its input).
- **Safe Areas:** Ensure all bottom-fixed elements account for device home indicators and notches.

## Elevation & Depth
To maintain a professional and clean look, this design system uses **Tonal Layers** and **Low-Contrast Outlines** rather than heavy shadows. Depth is communicated through subtle shifts in background color and thin, defined borders.

- **Surface (Base):** The primary background color.
- **Surface-Container:** A slightly darker or lighter shade (Slate-50) used to group related items like card backgrounds.
- **Outlines:** 1px solid borders using Slate-200 are the primary method for defining element boundaries.
- **Active Elevation:** Only the most critical floating elements (like a "Scan" FAB) receive a soft, diffused ambient shadow to indicate they sit above the primary layout.

## Shapes
The shape language is **Soft**, utilizing a 4px (0.25rem) base radius. This provides a subtle modern feel while retaining the rigid, systematic appearance required for a logistics platform. 

- **Small Components (Buttons, Inputs):** 4px radius.
- **Large Components (Cards, Modals):** 8px (rounded-lg) radius.
- **Full Width Elements:** Elements that span the full width of the mobile viewport (like bottom bars) should have 0px radius on the edges touching the screen boundaries.

## Components
Consistent component behavior is vital for field-use efficiency.

- **Buttons:** On mobile, primary actions should be full-width "block" buttons to maximize the touch area. Secondary actions can be outlined or ghost styles.
- **Cards:** Used as the primary container for shipment or inventory data. Cards should use a vertical layout: Header (ID/Status) -> Body (Metrics) -> Footer (Quick Actions).
- **Input Fields:** Use "floating labels" or top-aligned labels to maximize horizontal space. Inputs must have a 48px height and high-contrast borders (Slate-400) when focused.
- **Lists:** Data lists should utilize "Chevron-right" indicators for navigable items. Use generous vertical padding (12px-16px) to maintain the 48px touch target rule.
- **Chips/Status Tags:** Use solid background colors for status (e.g., Green for "Delivered", Amber for "In Transit") with high-contrast text for immediate recognizability.
- **Bottom Sheets:** Use for complex filters or item details instead of centered modals to keep interactions within the "thumb zone" at the bottom of the screen.