# Design Document — Kryptic.studio Homepage Foundation

## Overview

This document describes the complete technical design for the Kryptic.studio homepage foundation. It covers file structure, component architecture, design system tokens, animation patterns, 3D integration seams, and responsive strategy. It is written at a level of detail sufficient to derive implementation tasks directly without further architectural decisions.

**Feature scope:** A fully working homepage built on a Vite + React + TypeScript scaffold, using the pre-installed stack (React 19, Three.js 0.186, R3F v9, Drei v10, GSAP 3.15, Lenis 1.3). The current `src/App.tsx` and `src/index.css` are Vite defaults and will be replaced entirely.

**Core principle:** The homepage must be fully usable without WebGL. The 3D spiral and its canvas are progressive enhancements loaded lazily. All layout, navigation, content, and interaction must work independently of WebGL availability.

---

## Architecture

### High-Level Component Tree

```
main.tsx
└── App.tsx
    ├── LenisProvider (context)
    ├── SkipLink
    └── Layout
        ├── <div data-slot="3d-layer" /> ← global 3D mount (future)
        ├── Navigation
        └── <main id="main-content">
            ├── HeroSection
            ├── SpiralExperienceSection
            │   ├── <div data-slot="spiral-canvas"> (lazy R3F canvas)
            │   └── <div data-slot="spiral-content">
            │       └── FeatureCard × N
            ├── ServicesSection
            ├── WorkSection
            ├── AboutSection
            └── ContactSection
        └── Footer
```

### Layer Separation Philosophy

- **Data layer** — `src/data/` typed TS files, no logic, no React
- **Design tokens** — `src/styles/tokens.css`, single source of truth
- **UI components** — `src/components/`, stateless/presentational where possible
- **Section components** — `src/sections/`, own layout and GSAP context lifecycle
- **Animation logic** — `src/animations/`, exported setup functions
- **Hooks** — `src/hooks/`, encapsulate browser APIs and stateful setup
- **3D components** — `src/three/`, R3F scene only, lazy-loaded

### Data Flow

```
src/data/*.ts  ──►  Section components  ──►  Render
                                 │
src/hooks/useLenis  ──►  LenisContext  ──►  child hooks
src/hooks/useReducedMotion  ──►  animations (skip/apply)
src/hooks/useWebGLSupport  ──►  SpiralExperienceSection (show/hide canvas)
```

---

## File & Directory Structure

The complete planned `src/` tree. Every file listed here must be created.

```
src/
├── main.tsx                          ← GSAP plugin registration, root render
├── App.tsx                           ← LenisProvider, Layout, section composition
├── App.css                           ← minimal app-level resets only
│
├── styles/
│   ├── tokens.css                    ← ALL design tokens (colours, type, space, motion)
│   ├── global.css                    ← body/html resets, font-face, base typography
│   └── reset.css                     ← minimal CSS reset (box-sizing, margin 0)
│
├── hooks/
│   ├── useLenis.ts                   ← Lenis init, GSAP ticker sync, context value
│   ├── useReducedMotion.ts           ← matchMedia prefers-reduced-motion
│   └── useWebGLSupport.ts            ← canvas.getContext('webgl2') detection
│
├── animations/
│   ├── gsap.ts                       ← GSAP instance export + ScrollTrigger import
│   └── sectionReveal.ts              ← shared fade/slide ScrollTrigger factory
│
├── data/
│   ├── features.ts                   ← FeatureCard data + type
│   ├── services.ts                   ← ServicesSection data + type
│   ├── work.ts                       ← WorkSection portfolio data + type
│   └── about.ts                      ← AboutSection studio description + values
│
├── components/
│   ├── SkipLink.tsx                  ← accessibility skip-to-main
│   └── Navigation.tsx                ← fixed header, logotype, nav links, mobile menu
│
├── sections/
│   ├── HeroSection.tsx               ← 100svh hero
│   ├── SpiralExperienceSection.tsx   ← 300vh+ spiral + feature cards
│   ├── ServicesSection.tsx           ← service grid
│   ├── WorkSection.tsx               ← portfolio grid
│   ├── AboutSection.tsx              ← studio description + values
│   ├── ContactSection.tsx            ← mailto CTA
│   └── Footer.tsx                    ← copyright, social links
│
├── three/
│   └── SpiralCanvas.tsx              ← R3F scene (lazy-loaded)
│
└── context/
    └── LenisContext.ts               ← React context for Lenis instance
```

---

## Design System Tokens (`src/styles/tokens.css`)

All values defined here are the single source of truth. No colour, spacing, or animation value may be hardcoded elsewhere.

```css
/* src/styles/tokens.css */

:root {
  /* ── Colour ─────────────────────────────────── */
  /* Near-black background: HSL lightness ~6% */
  --color-bg:            hsl(240, 8%, 6%);
  /* Slightly lighter surface for cards/panels */
  --color-surface:       hsl(240, 6%, 10%);
  /* Thin border/divider */
  --color-border:        hsl(240, 5%, 18%);
  /* Primary text — near-white, contrast ≥7:1 on --color-bg */
  --color-text-primary:  hsl(240, 10%, 94%);
  /* Secondary text — muted, contrast ≥4.5:1 on --color-bg */
  --color-text-secondary:hsl(240, 6%, 60%);
  /* Accent — violet/purple family, applied to CTAs, highlights, focus */
  --color-accent:        hsl(265, 80%, 65%);
  --color-accent-hover:  hsl(265, 80%, 72%);
  /* Used for accent contrast calculations — dark bg on accent button */
  --color-accent-fg:     hsl(240, 10%, 98%);

  /* ── Typography scale ────────────────────────── */
  /* Font families */
  --font-display:   'Syne', system-ui, sans-serif;
  --font-body:      system-ui, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  --font-mono:      ui-monospace, 'Cascadia Code', Consolas, monospace;

  /* Font sizes (rem) */
  --font-size-display: 5rem;       /* 80px @ 16px base */
  --font-size-h1:      3.5rem;     /* 56px */
  --font-size-h2:      2.25rem;    /* 36px */
  --font-size-h3:      1.5rem;     /* 24px */
  --font-size-body:    1rem;       /* 16px */
  --font-size-small:   0.875rem;   /* 14px */
  --font-size-label:   0.75rem;    /* 12px */

  /* Font weights */
  --font-weight-display: 700;
  --font-weight-heading: 600;
  --font-weight-body:    400;
  --font-weight-label:   500;

  /* Line heights */
  --line-height-display: 1.0;
  --line-height-heading: 1.15;
  --line-height-body:    1.6;

  /* Letter spacing */
  --letter-spacing-display: -0.04em;
  --letter-spacing-heading: -0.02em;
  --letter-spacing-label:    0.08em;

  /* ── Spatial scale ───────────────────────────── */
  --space-1:  0.25rem;   /*  4px */
  --space-2:  0.5rem;    /*  8px */
  --space-3:  1rem;      /* 16px */
  --space-4:  1.5rem;    /* 24px */
  --space-5:  2.5rem;    /* 40px */
  --space-6:  4rem;      /* 64px */
  --space-7:  6rem;      /* 96px */
  --space-8:  10rem;     /* 160px */

  /* ── Animation tokens ────────────────────────── */
  --duration-fast:     150ms;
  --duration-standard: 350ms;
  --duration-slow:     750ms;

  /* CSS easing (used for transitions) */
  --ease-out:    cubic-bezier(0.16, 1, 0.3, 1);   /* snappy deceleration */
  --ease-inout:  cubic-bezier(0.45, 0, 0.55, 1);  /* symmetric ease */

  /* GSAP easing string equivalents (used in GSAP tweens as strings):
     'power3.out'   → mirrors --ease-out
     'power2.inOut' → mirrors --ease-inout               */

  /* ── Z-index stack ───────────────────────────── */
  --z-3d-global:    0;   /* full-screen 3D background */
  --z-spiral-canvas: 1;  /* spiral canvas inside section */
  --z-spiral-content:2;  /* feature cards / spiral HTML */
  --z-content:       5;  /* general page content */
  --z-navigation:   50;  /* always on top */
}
```

**Rules:**
- `prefers-color-scheme: dark` — the design is dark by default; no inversion needed.
- No value from this file is duplicated in component files. Components reference `var(--token-name)` only.

---

## Typography

### Font Choice

**Syne** — a geometric sans-serif with strong editorial presence, used by premium creative studios. It has a display weight (700/800) with tight tracking that suits cinematic headers.

- Google Fonts URL: `https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&display=swap`
- Subset: Latin (covers Basic Latin U+0020–U+007E)
- Body text uses system font stack — zero loading cost, zero layout shift

### Font Loading Strategy

Add to `index.html` `<head>` (Requirement 11.3 — font-display swap, Requirement 11.5 — no hidden text during load):

```html
<!-- index.html -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&display=swap"
  rel="stylesheet"
/>
```

The Google Fonts stylesheet includes `font-display: swap` automatically. No `@font-face` declaration needed in CSS; the link handles it. Only **one** font family is loaded (two weight variants count as one family / origin, satisfying Requirement 16.6).

**Fallback:** `system-ui, sans-serif` — visually similar letterforms on most platforms, minimal CLS on swap.

---

## Application Root

### `src/main.tsx`

Responsibilities:
1. Register GSAP plugins exactly once before any component renders (Requirement 13.1)
2. Mount React root

```tsx
// src/main.tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './styles/reset.css'
import './styles/tokens.css'
import './styles/global.css'
import App from './App.tsx'

// Register once before any component renders
gsap.registerPlugin(ScrollTrigger)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

### `src/App.tsx`

Responsibilities:
1. Provide `LenisContext` to the entire tree
2. Render `SkipLink` as first DOM element
3. Render `Navigation`
4. Render the full-screen 3D layer mount slot
5. Compose all sections inside `<main>`
6. Render `Footer`

```tsx
// src/App.tsx
import Navigation from './components/Navigation'
import SkipLink from './components/SkipLink'
import HeroSection from './sections/HeroSection'
import SpiralExperienceSection from './sections/SpiralExperienceSection'
import ServicesSection from './sections/ServicesSection'
import WorkSection from './sections/WorkSection'
import AboutSection from './sections/AboutSection'
import ContactSection from './sections/ContactSection'
import Footer from './sections/Footer'
import { LenisProvider } from './context/LenisContext'

export default function App() {
  return (
    <LenisProvider>
      <SkipLink />
      {/* Global 3D layer mount — pointer-events:none, z-index:var(--z-3d-global) */}
      <div
        data-slot="3d-layer"
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 'var(--z-3d-global)',
          pointerEvents: 'none',
        }}
      />
      <Navigation />
      <main id="main-content">
        <HeroSection />
        <SpiralExperienceSection />
        <ServicesSection />
        <WorkSection />
        <AboutSection />
        <ContactSection />
      </main>
      <Footer />
    </LenisProvider>
  )
}
```

### `src/context/LenisContext.ts`

```tsx
// src/context/LenisContext.ts
import { createContext, useContext } from 'react'
import type Lenis from 'lenis'

export const LenisContext = createContext<Lenis | null>(null)

export function useLenisContext(): Lenis | null {
  return useContext(LenisContext)
}

// LenisProvider is implemented in src/hooks/useLenis.ts and
// exported as a wrapper component from that module.
```

---

## Components and Interfaces

### `src/components/SkipLink.tsx`

**Props:** none

**Responsibilities:** Renders a visually hidden `<a>` that becomes visible on keyboard focus, pointing to `#main-content`. Must be the first focusable DOM element (Requirement 1.5).

**Key implementation notes:**
- Position: `position: absolute; top: -100%; left: 0`
- On `:focus`: `top: 0` (or `transform: translateY(0)`)
- `href="#main-content"` — matches `<main id="main-content">`
- Label: "Skip to main content"

```tsx
interface SkipLinkProps {} // no props

// CSS:
// .skip-link { position: absolute; top: -100%; left: var(--space-3); ... }
// .skip-link:focus { top: var(--space-2); }
```

---

### `src/components/Navigation.tsx`

**Props:**

```ts
interface NavigationProps {} // no external props; reads scroll state internally
```

**State:**
- `isScrolled: boolean` — true when scroll > 60px
- `isMobileMenuOpen: boolean`

**Responsibilities:**
- Render `<header>` fixed to top, max-height 100px (Requirement 2.1–2.4)
- Logotype (text or inline SVG) left, nav links right (Requirement 2.1)
- Scroll-state: listen to window scroll, set `isScrolled` when `scrollY > 60` (Requirement 2.3–2.4)
- Four nav links in order: Services, Work, About, Contact (Requirement 2.5)
- On link click: scroll to section `#services`, `#work`, `#about`, `#contact` using `lenis.scrollTo()` if available, fallback `element.scrollIntoView({ behavior: 'smooth' })` (Requirement 2.6)
- Mobile (< 768px): hide links, show 44×44px toggle button (Requirement 2.7–2.9)
- Mobile menu: overlay/dropdown revealing all four links (Requirement 2.8)
- Null-check section element before scroll — no throw on missing section (Requirement 2.11)

**Key implementation notes:**
- `useEffect` for scroll listener — passive listener, cleaned up on unmount
- Access Lenis via `useLenisContext()`; if null, fall back to native scroll
- `aria-expanded` on mobile toggle button (Requirement 18.8)
- `aria-label="Open navigation menu"` / `"Close navigation menu"` (Requirement 18.8)
- CSS transition for scroll-state background: `transition: background var(--duration-standard) var(--ease-out)` — no GSAP needed (Requirement 2.3)
- `z-index: var(--z-navigation)`

**Scroll-state CSS pattern:**

```css
.nav { background: transparent; transition: background var(--duration-standard) var(--ease-out); }
.nav[data-scrolled="true"] { background: hsl(240, 8%, 6% / 0.92); backdrop-filter: blur(12px); }
```

---

### `src/sections/HeroSection.tsx`

**Props:**

```ts
interface HeroSectionProps {} // no external props
```

**Responsibilities:**
- `<section id="hero">` at 100svh (Requirement 3.1)
- Headline (max 80 chars), subtitle (max 160 chars) from inline constants (single-section copy, no data file needed)
- "Talk to Our Team" CTA button, min 44×44px (Requirement 3.5)
- CTA click: `lenis.scrollTo('#contact')` or fallback; null-check element (Requirement 3.6–3.7)
- `<div data-slot="3d-layer">` positioned absolutely behind content, `pointer-events: none` (Requirement 3.9)
- CSS background fallback colour, contrast ≥4.5:1 (Requirement 3.8)
- Reduced-motion: skip entrance animations, show final state immediately (Requirement 3.10)
- `<h1>` — exactly one on the page (Requirement 18.1)

**Entrance animation (GSAP):**
- Wrapped in `gsap.context(() => { ... }, sectionRef)`, reverted on unmount
- Timeline: headline fades in (opacity 0→1, y 30→0, duration slow, ease power3.out), then subtitle (same, with 150ms delay), then CTA (same, 150ms after subtitle)
- Reduced-motion: skip entire timeline, elements start at opacity:1, transform:none

**Layout:**
- Vertically centred flex column
- Headline: `font-size: clamp(1.75rem, 5vw, var(--font-size-display))`; minimum 28px at 375px viewport (Requirement 3.11 / 17.3)

---

### `src/sections/SpiralExperienceSection.tsx`

**Props:**

```ts
interface SpiralExperienceSectionProps {} // no external props
```

**Responsibilities:**
- `<section id="spiral-experience">` with `min-height: 300vh` (Requirement 4.1–4.2)
- Sticky inner container so content pins while scroll drives animation
- Two child layers:
  - `<div data-slot="spiral-canvas">` — absolute, `pointer-events: none`, `z-index: var(--z-spiral-canvas)` (Requirement 15.1–15.3)
  - `<div data-slot="spiral-content">` — relative, `z-index: var(--z-spiral-content)`, holds all FeatureCards (Requirement 15.4)
- Lazy-load `SpiralCanvas` inside the canvas slot — `React.lazy` + `Suspense` (Requirement 4.15, 15.6)
- `useWebGLSupport()` — if false, do not render `SpiralCanvas`, FeatureCards still animate (Requirement 4.12, 15.5, 15.7)
- FeatureCard reveal via GSAP ScrollTrigger (Requirement 4.9)
- Reduced-motion: all cards visible immediately, no scroll animation, spiral static (Requirement 4.14)

**Lazy import pattern:**

```tsx
const SpiralCanvas = lazy(() => import('../three/SpiralCanvas'))

// Inside JSX:
<div data-slot="spiral-canvas" style={{ ... }}>
  {webGLSupported && (
    <Suspense fallback={null}>
      <SpiralCanvas />
    </Suspense>
  )}
</div>
```

---

### `src/sections/SpiralExperienceSection.tsx` — Feature Card Reveal

Each `FeatureCard` gets a ScrollTrigger inside the section's GSAP context:

```ts
// Inside gsap.context(() => { ... }, sectionRef):
cards.forEach((cardEl, i) => {
  gsap.fromTo(
    cardEl,
    { opacity: 0, y: 40 },
    {
      opacity: 1,
      y: 0,
      duration: 0.75,   // ~var(--duration-slow) in seconds
      ease: 'power3.out',
      scrollTrigger: {
        trigger: cardEl,
        start: 'top 80%',
        end: 'top 50%',
        scrub: false,   // snap-in on enter
        toggleActions: 'play none none reverse',
      },
    }
  )
})
```

Reduced-motion path: the entire block is skipped and cards are set to `{ opacity: 1, y: 0 }` immediately.

---

### `src/three/SpiralCanvas.tsx`

**Props:** none

**Responsibilities:** R3F Canvas rendering the 3D spiral, scroll-driven rotation via GSAP ScrollTrigger.

See **Spiral Experience — Detailed Design** section below for full scene spec.

---

### `src/components/FeatureCard.tsx`

**Props:**

```ts
interface FeatureCardProps {
  title: string
  description: string
  index: number  // used for stagger positioning / aria
}
```

**Responsibilities:**
- HTML/CSS card, not a 3D object (Requirement 4.7)
- Accessible regardless of scroll/WebGL state — present in DOM always (Requirement 4.13)
- Renders title and description text

---

### `src/sections/ServicesSection.tsx`

**Props:** none (reads `src/data/services.ts` directly)

**Responsibilities:**
- `<section id="services">`
- Section heading `<h2>`
- Responsive grid of service items (≥2 cols tablet, 1 col mobile) (Requirement 5.3)
- Rendered from typed data file (Requirement 5.4)
- Section reveal animation via `sectionReveal()` utility

---

### `src/sections/WorkSection.tsx`

**Props:** none (reads `src/data/work.ts` directly)

**Responsibilities:**
- `<section id="work">`
- Section heading `<h2>`
- Portfolio grid (≥2 cols tablet, 1 col mobile) (Requirement 6.4)
- Each item: title, category, image or 16:9 placeholder (Requirement 6.2, 6.5)
- `loading="lazy"` on images below fold (Requirement 16.4)
- Placeholder container: `aspect-ratio: 16/9`, matching image dimensions (Requirement 6.5)

---

### `src/sections/AboutSection.tsx`

**Props:** none (reads `src/data/about.ts` directly)

**Responsibilities:**
- `<section id="about">`
- Section heading `<h2>`
- Studio description (≤300 chars) (Requirement 7.1)
- ≥3 value/differentiator statements (≤100 chars each) (Requirement 7.1)
- Data from typed file (Requirement 7.3)

---

### `src/sections/ContactSection.tsx`

**Props:** none

**Responsibilities:**
- `<footer id="contact">` (Requirement 8-intro)
- Headline, supporting line (≤160 chars) (Requirement 8.1)
- "Start a Project" CTA `<a href="mailto:hello@kryptic.studio">` styled as button (Requirement 8.2, 8.4)
- Contact email as visible plain text `<a>` (Requirement 8.3)
- `mailto:` works without JS (Requirement 8.4)
- Last content section before Footer (Requirement 8.5)

---

### `src/sections/Footer.tsx`

**Props:** none

**Responsibilities:**
- Studio logotype or name as text/inline SVG (Requirement 9.1)
- Copyright `© {currentYear} Kryptic.studio` (Requirement 9.2)
- ≥1 social link — `target="_blank" rel="noopener noreferrer"` (Requirement 9.3)

---

## Data Models

### `src/data/features.ts`

```ts
export interface Feature {
  id: string
  title: string          // max 40 chars
  description: string    // max 160 chars
}

export const features: Feature[] = [
  {
    id: 'ai-advertising',
    title: 'AI Advertising',
    description: 'Data-informed creative powered by generative AI — campaigns that adapt and perform across every channel.',
  },
  {
    id: 'product-films',
    title: 'Product Films',
    description: 'Cinematic product storytelling from concept to final frame, built for broadcast, digital, and social.',
  },
  {
    id: '3d-cgi',
    title: '3D / CGI',
    description: 'Photo-real 3D visualisation and motion graphics for products, environments, and brand campaigns.',
  },
  {
    id: 'social-campaigns',
    title: 'Social Campaigns',
    description: 'Platform-native creative built for attention — short-form video, motion graphics, and campaign assets.',
  },
  {
    id: 'brand-visuals',
    title: 'Brand Visuals',
    description: 'Visual identity systems, art direction, and brand imagery that establish a distinctive, ownable presence.',
  },
]
```

### `src/data/services.ts`

```ts
export interface Service {
  id: string
  label: string          // max 40 chars
  description: string    // max 160 chars
}

export const services: Service[] = [
  {
    id: 'advertising',
    label: 'Advertising',
    description: 'Full-funnel campaigns from strategy through production — TV, digital, OOH, and social.',
  },
  {
    id: 'film-production',
    label: 'Film Production',
    description: 'Commercial film and branded content, shot and finished to broadcast and streaming standards.',
  },
  {
    id: 'cgi-motion',
    label: 'CGI & Motion',
    description: '3D visualisation, motion graphics, and real-time 3D for product and brand applications.',
  },
  {
    id: 'brand-identity',
    label: 'Brand Identity',
    description: 'Visual identity, art direction, and brand systems designed for premium market positioning.',
  },
]
```

### `src/data/work.ts`

```ts
export interface WorkItem {
  id: string
  title: string          // max 80 chars
  category: string       // max 40 chars
  imageSrc?: string      // optional — placeholder shown if absent
  imageAlt?: string      // required when imageSrc is provided
}

export const workItems: WorkItem[] = [
  {
    id: 'project-01',
    title: 'Apex Motor — Launch Campaign',
    category: 'Advertising',
  },
  {
    id: 'project-02',
    title: 'Lumis Skincare — Product Film',
    category: 'Film Production',
  },
  {
    id: 'project-03',
    title: 'Forma Architecture — Brand Identity',
    category: 'Brand Identity',
  },
  {
    id: 'project-04',
    title: 'Orbital — 3D Product Visualisation',
    category: 'CGI & Motion',
  },
]
```

### `src/data/about.ts`

```ts
export interface AboutData {
  description: string         // max 300 chars
  values: AboutValue[]
}

export interface AboutValue {
  id: string
  statement: string           // max 100 chars
}

export const aboutData: AboutData = {
  description:
    'Kryptic.studio is an independent advertising and creative studio. We produce campaigns, films, and brand visuals for ambitious brands that demand precision and presence.',
  values: [
    { id: 'craft', statement: 'Craft-first — every frame, word, and pixel is intentional.' },
    { id: 'cinematic', statement: 'Cinematic thinking applied to advertising and digital.' },
    { id: 'independent', statement: 'Independent and opinionated — no committees, no compromise.' },
  ],
}
```

---

## Hooks

### `src/hooks/useReducedMotion.ts`

```ts
import { useEffect, useState } from 'react'

/**
 * Returns true when the user has requested reduced motion.
 * Responds to changes in the media query at runtime.
 */
export function useReducedMotion(): boolean {
  const mq = typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null

  const [prefersReduced, setPrefersReduced] = useState(mq?.matches ?? false)

  useEffect(() => {
    if (!mq) return
    const handler = (e: MediaQueryListEvent) => setPrefersReduced(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return prefersReduced
}
```

### `src/hooks/useLenis.ts`

This module both defines the hook and exports the `LenisProvider` component.

```ts
import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { LenisContext } from '../context/LenisContext'
import { useReducedMotion } from './useReducedMotion'

/**
 * Initialises a single Lenis instance, wires it to the GSAP ticker,
 * and exposes it via LenisContext.
 *
 * Rules:
 * - Created once on mount, destroyed on unmount (Req 12.2)
 * - GSAP ticker callback added/removed alongside Lenis lifecycle (Req 12.3)
 * - When prefers-reduced-motion: lerp = 1 (native scroll, Req 12.4)
 * - Lenis instance exposed via context (Req 12.5)
 * - Graceful fallback if Lenis fails to init (Req 12.6)
 */
export function useLenis(): Lenis | null {
  const prefersReduced = useReducedMotion()
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    let lenis: Lenis | null = null
    try {
      lenis = new Lenis({
        lerp: prefersReduced ? 1 : 0.1,
        smoothWheel: !prefersReduced,
      })
      lenisRef.current = lenis

      function onFrame(time: number) {
        lenis?.raf(time)
      }
      gsap.ticker.add(onFrame)
      gsap.ticker.lagSmoothing(0)

      return () => {
        gsap.ticker.remove(onFrame)
        lenis?.destroy()
        lenisRef.current = null
      }
    } catch {
      // Graceful degradation — native scroll remains (Req 12.6)
      return undefined
    }
  }, [prefersReduced])

  return lenisRef.current
}

// LenisProvider component — wraps the tree with LenisContext
import { type ReactNode } from 'react'

interface LenisProviderProps { children: ReactNode }

export function LenisProvider({ children }: LenisProviderProps) {
  const lenis = useLenis()
  return (
    <LenisContext.Provider value={lenis}>
      {children}
    </LenisContext.Provider>
  )
}
```

**Note:** `lerp: 0.1` gives smooth cinematic scroll feel. `lerp: 1` is effectively instant, matching native browser scroll for reduced-motion users (Requirement 12.4).

### `src/hooks/useWebGLSupport.ts`

```ts
import { useState, useEffect } from 'react'

/**
 * Detects WebGL2 or WebGL1 support.
 * Returns true if either context is available.
 * Detection runs once on mount.
 */
export function useWebGLSupport(): boolean {
  const [supported, setSupported] = useState(true) // optimistic default

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas')
      const gl =
        canvas.getContext('webgl2') || canvas.getContext('webgl')
      setSupported(!!gl)
    } catch {
      setSupported(false)
    }
  }, [])

  return supported
}
```

---

## Spiral Experience — Detailed Design

### Scene Structure (R3F)

**Geometry choice: `TubeGeometry` along a `CatmullRomCurve3`**

Rationale: A TubeGeometry gives a clean, solid tube with controllable cross-section radius and segments. It renders as a single mesh, is efficient, and looks cinematic with a low-opacity material. A LineSegments approach would be thinner but less visually controlled; TubeGeometry with a very small radius and slight opacity achieves the transparent, minimal aesthetic specified.

```ts
// Inside SpiralCanvas.tsx
import { CatmullRomCurve3, Vector3, TubeGeometry, MeshBasicMaterial } from 'three'

// Generate helix points
function buildHelixPoints(
  turns: number,
  pointsPerTurn: number,
  radius: number,
  height: number
): Vector3[] {
  const points: Vector3[] = []
  const total = turns * pointsPerTurn
  for (let i = 0; i <= total; i++) {
    const t = i / total
    const angle = t * turns * Math.PI * 2
    points.push(
      new Vector3(
        Math.cos(angle) * radius,
        (t - 0.5) * height,   // centred vertically
        Math.sin(angle) * radius
      )
    )
  }
  return points
}

const points = buildHelixPoints(4, 60, 1.2, 4)
const curve = new CatmullRomCurve3(points)
const geometry = new TubeGeometry(curve, 300, 0.012, 6, false)
```

**Material:**

```ts
const material = new MeshBasicMaterial({
  color: 0xc084fc,       // accent-adjacent violet
  transparent: true,
  opacity: 0.25,         // minimal, cinematic
  depthWrite: false,
})
```

`MeshBasicMaterial` requires no lights, keeping the scene maximally simple and efficient. No lighting complexity needed (Requirement — 3D rules: limited lights).

**Camera:**

Perspective camera, FOV 45°, positioned at `[0, 0, 6]` looking at origin. This gives a moderate telephoto compression that feels cinematic. Orthographic would feel flat for a spiral; perspective adds depth.

```tsx
<PerspectiveCamera makeDefault position={[0, 0, 6]} fov={45} />
```

**Canvas R3F setup:**

```tsx
<Canvas
  frameloop="demand"                       // only render when invalidated
  dpr={[1, 2]}                             // cap DPR at 2 (Req perf)
  style={{ background: 'transparent' }}
  gl={{ alpha: true, antialias: true }}
>
  <PerspectiveCamera makeDefault position={[0, 0, 6]} fov={45} />
  <SpiralMesh />
</Canvas>
```

**No lights.** `MeshBasicMaterial` is unlit — no `ambientLight`, `directionalLight`, or any other light needed.

---

### Scroll-Driven Rotation

**Strategy:** GSAP ScrollTrigger updates a mutable ref, `useFrame` reads the ref and applies it to the mesh each render frame, then calls `invalidate()` to trigger a demand render.

This is preferred over `gsap.to(mesh.rotation)` directly because it respects R3F's rendering lifecycle and avoids fighting the reconciler.

```tsx
// SpiralCanvas.tsx — inside component
import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const rotationRef = useRef({ z: 0 })
const meshRef = useRef<THREE.Mesh>(null)
const { invalidate } = useThree()

useEffect(() => {
  const trigger = ScrollTrigger.create({
    trigger: '[data-slot="spiral-canvas"]',  // scoped to section
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1,
    onUpdate: (self) => {
      // Anticlockwise rotation (negative z) over full scroll range
      rotationRef.current.z = -Math.PI * 4 * self.progress
      invalidate()   // demand-render on scroll update
    },
  })
  return () => trigger.kill()
}, [invalidate])

useFrame(() => {
  if (meshRef.current) {
    meshRef.current.rotation.z = rotationRef.current.z
  }
})
```

**Rotation axis:** `rotation.z` (anticlockwise when looking at the screen). Total range: `-Math.PI * 4` (two full rotations anticlockwise over the full 300vh scroll) (Requirement 4.4–4.5).

**ScrollTrigger pin strategy:** The section is 300vh tall. The R3F canvas (`position: sticky; top: 0; height: 100vh`) stays in viewport while the user scrolls through the 300vh section. ScrollTrigger uses the section element as trigger, `start: 'top top'`, `end: 'bottom bottom'` — this maps the entire 300vh scroll range to 0–1 progress.

```css
/* Sticky canvas inside 300vh section */
[data-slot="spiral-canvas"] {
  position: sticky;
  top: 0;
  height: 100vh;
  pointer-events: none;
  z-index: var(--z-spiral-canvas);
}
```

---

### Feature Card Layout

Cards are positioned in the `data-slot="spiral-content"` overlay layer. Layout: centred column, max-width 520px, with cards stacked vertically and spaced `var(--space-7)` apart. This places each card in a distinct vertical zone of the 300vh section, so each card enters the viewport at a predictable scroll position.

**Card placement relative to section height:**

| Card index | Approximate vertical position |
|------------|-------------------------------|
| 0          | 15vh from section top         |
| 1          | 75vh                          |
| 2          | 135vh                         |
| 3          | 195vh                         |
| 4          | 255vh                         |

Each card's ScrollTrigger `trigger` is the card element itself, `start: 'top 80%'`, which fires when the card enters the lower 20% of the viewport. Cards are not scrubbed — they snap in on entry and reverse on scroll back up.

**Reduced-motion:** No ScrollTrigger animations; all cards start at opacity:1 and y:0.

---

### WebGL Detection

```tsx
// In SpiralExperienceSection.tsx
const webGLSupported = useWebGLSupport()

// Canvas slot only renders SpiralCanvas when supported:
{webGLSupported && (
  <Suspense fallback={null}>
    <SpiralCanvas />
  </Suspense>
)}
```

When `webGLSupported` is false, the canvas slot is empty. The `data-slot="spiral-content"` layer still renders all FeatureCards normally, and their ScrollTrigger animations still run (Requirement 4.12, 15.5).

---

### Performance

- **`frameloop="demand"`** — R3F only renders when `invalidate()` is called. Since rotation is scroll-driven, renders happen only during user scroll, not every frame at idle. This prevents continuous GPU usage when the user is not scrolling (Requirement performance rules).
- **`dpr={[1, 2]}`** — caps device pixel ratio at 2, preventing 3x renders on high-DPI mobile.
- **Minimal geometry** — TubeGeometry with 300 tubular segments and radius 0.012 is lightweight. No post-processing. No lights. Single mesh.
- **Lazy loading** — the entire `three/SpiralCanvas.tsx` module (and Three.js, R3F, Drei) is code-split via `React.lazy`. It does not appear in the main bundle (Requirement 16.2, 16.5).

---

## Z-Index Layer Map

| Layer | CSS var | Value | Notes |
|---|---|---|---|
| Global 3D background | `--z-3d-global` | 0 | Full-screen, future background |
| Spiral canvas | `--z-spiral-canvas` | 1 | Behind feature cards |
| Spiral content / Feature Cards | `--z-spiral-content` | 2 | Above canvas |
| General page content | `--z-content` | 5 | Sections, text |
| Navigation | `--z-navigation` | 50 | Always on top |

All z-index values are defined as tokens in `tokens.css` and referenced via `var()`.

---

## Responsive Strategy

### Breakpoints

```css
/* Mobile:  ≤767px  */
/* Tablet:  768px–1023px */
/* Desktop: ≥1024px */
```

### Navigation

| Breakpoint | Behaviour |
|---|---|
| Desktop (≥1024px) | All four links visible inline, no toggle |
| Tablet (768–1023px) | All four links visible inline (tighter spacing) |
| Mobile (≤767px) | Links hidden, 44×44px hamburger toggle shown. Click: overlay expands over page |

Mobile menu overlay: `position: fixed; inset: 0; z-index: calc(var(--z-navigation) - 1)` — below nav bar but above all content. Contains links in a vertical column.

### Hero Typography Scaling

```css
.hero__headline {
  font-size: clamp(1.75rem, 5.5vw + 0.5rem, 5rem);
  /* At 375px: ~1.75rem = 28px ✓ (Req 3.11)
     At 768px: ~3rem
     At 1440px: ~5rem */
}
```

### Spiral Experience

| Breakpoint | Behaviour |
|---|---|
| Desktop | Section height: 300vh, canvas 100vh sticky, cards centred column ~50% width |
| Tablet | Section height: 300vh, cards wider ~70% width |
| Mobile | Section height: 300vh maintained (cards still space out), cards full width, spiral canvas still renders (but may be hidden by `useWebGLSupport` on weak devices) |

### Services Grid

```css
.services__grid {
  display: grid;
  grid-template-columns: 1fr;               /* mobile: 1 col */
  gap: var(--space-4);
}

@media (min-width: 768px) {
  .services__grid {
    grid-template-columns: repeat(2, 1fr);  /* tablet: 2 cols (Req 5.3) */
  }
}

@media (min-width: 1024px) {
  .services__grid {
    grid-template-columns: repeat(2, 1fr);  /* desktop: 2 cols (can be 4 depending on content) */
  }
}
```

### Work Grid

Same pattern as Services — 1 col mobile, 2 cols tablet+.

---

## Animation Patterns

### Hero Entrance Animation

```ts
// In HeroSection.tsx, inside useEffect with gsap.context
const ctx = gsap.context(() => {
  if (prefersReduced) {
    // Set final state immediately — no transitional frames (Req 3.10)
    gsap.set([headlineRef.current, subtitleRef.current, ctaRef.current], {
      opacity: 1, y: 0
    })
    return
  }

  const tl = gsap.timeline({ delay: 0.2 })
  tl.fromTo(
    headlineRef.current,
    { opacity: 0, y: 30 },
    { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' }
  )
  .fromTo(
    subtitleRef.current,
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' },
    '-=0.4'
  )
  .fromTo(
    ctaRef.current,
    { opacity: 0, y: 16 },
    { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' },
    '-=0.3'
  )
}, sectionRef)

return () => ctx.revert()  // Req 13.3
```

### Standard Section Reveal (`src/animations/sectionReveal.ts`)

A reusable factory applied to ServicesSection, WorkSection, AboutSection — consistent entrance pattern:

```ts
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/**
 * Creates a fade-up ScrollTrigger reveal for a section heading + children.
 * Must be called inside a gsap.context() scoped to the section ref.
 */
export function sectionReveal(
  headingEl: Element,
  itemEls: Element[],
  prefersReduced: boolean
): void {
  if (prefersReduced) {
    gsap.set([headingEl, ...itemEls], { opacity: 1, y: 0 })
    return
  }

  gsap.fromTo(
    headingEl,
    { opacity: 0, y: 24 },
    {
      opacity: 1, y: 0,
      duration: 0.6,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: headingEl,
        start: 'top 85%',
        toggleActions: 'play none none reverse',
      },
    }
  )

  gsap.fromTo(
    itemEls,
    { opacity: 0, y: 32 },
    {
      opacity: 1, y: 0,
      duration: 0.5,
      ease: 'power3.out',
      stagger: 0.08,
      scrollTrigger: {
        trigger: itemEls[0],
        start: 'top 80%',
        toggleActions: 'play none none reverse',
      },
    }
  )
}
```

### Spiral Card Reveal

Sequential, not staggered — each card fires its own ScrollTrigger as described in the SpiralExperienceSection component section above. Cards appear one at a time as the user scrolls down through 300vh, not all at once.

### Navigation Scroll-State Transition

CSS transition only — no GSAP. `data-scrolled` attribute toggled via a React state setter in a passive scroll event listener:

```css
.nav { transition: background var(--duration-standard) var(--ease-out),
                   backdrop-filter var(--duration-standard) var(--ease-out); }
.nav[data-scrolled="true"] {
  background: color-mix(in hsl, var(--color-bg) 92%, transparent);
  backdrop-filter: blur(12px);
}
```

GSAP is not used here — a CSS transition handles it with zero JS overhead.

### Reduced-Motion Degradation

Every animation function checks `prefersReduced` (from `useReducedMotion`) at the top:
- If true: `gsap.set()` to final visible state immediately
- If false: run the full GSAP timeline/ScrollTrigger
- No ScrollTrigger instances created for reduced-motion users — no ticker overhead

---

## Accessibility Implementation

### Skip Link

`SkipLink` is the first DOM child inside `<body>` (first in tab order — Requirement 1.5):

```css
.skip-link {
  position: absolute;
  top: calc(-1 * var(--space-7));  /* off-screen */
  left: var(--space-3);
  z-index: calc(var(--z-navigation) + 10);
  background: var(--color-accent);
  color: var(--color-accent-fg);
  padding: var(--space-2) var(--space-4);
  border-radius: 4px;
  font-weight: var(--font-weight-label);
  transition: top var(--duration-fast) var(--ease-out);
}
.skip-link:focus {
  top: var(--space-2);  /* visible on focus */
}
```

Target: `<main id="main-content">` — `tabIndex={-1}` set on `<main>` so it can receive focus programmatically.

### Mobile Menu Focus Management

On open: focus moves to the first nav link inside the menu. On close (link activated or toggle re-pressed): focus returns to the toggle button. Implemented with `useRef` on the toggle and first link, and `useEffect` watching `isMobileMenuOpen`.

### Feature Cards in DOM

FeatureCards are always in the DOM — their initial CSS state is `opacity: 0; transform: translateY(40px)` (or override to visible for reduced-motion). GSAP only adjusts visual presentation; it never removes or conditionally renders cards based on scroll position. This ensures screen readers can access all content (Requirement 4.13, 15.4).

### Heading Hierarchy

```
h1 — Hero headline (exactly one)
h2 — Section headings: Spiral Experience, Services, Work, About, Contact, Footer
h3 — Sub-items within sections if needed (e.g. individual service names)
```

No `<h3>` without a preceding `<h2>` in the same section (Requirement 18.2).

### Focus Indicators

```css
:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
}
```

Applied globally. `var(--color-accent)` at hsl(265, 80%, 65%) against the near-black background gives a contrast ratio well above 3:1 (Requirement 18.7).

---

## Build & Code-Splitting

### Vite Dynamic Import

`SpiralCanvas.tsx` imports `three`, `@react-three/fiber`, and `@react-three/drei`. These are only imported in this file. Because the file is loaded via `React.lazy`, Vite's rollup bundler automatically code-splits it into a separate chunk.

```ts
// src/sections/SpiralExperienceSection.tsx
import { lazy, Suspense } from 'react'
const SpiralCanvas = lazy(() => import('../three/SpiralCanvas'))
```

Vite produces a separate chunk file (e.g. `SpiralCanvas-[hash].js`) containing Three.js, R3F, and Drei. The main bundle contains none of these. This is verifiable by inspecting `dist/assets/` after `npm run build` (Requirement 16.5).

### Expected Production Chunks

| Chunk | Contains |
|---|---|
| `index-[hash].js` | React, GSAP, Lenis, all components, sections |
| `SpiralCanvas-[hash].js` | Three.js, @react-three/fiber, @react-three/drei, SpiralCanvas component |

### Suspense Fallback

`fallback={null}` — the canvas slot is empty while SpiralCanvas loads. The spiral is an enhancement; the section content (FeatureCards) is already visible. No loading spinner is shown for the 3D canvas (Requirement 15.7 — no broken layout on suspension).

---

## Error Handling

| Scenario | Handling |
|---|---|
| Contact section element not in DOM | Navigation links null-check `document.getElementById('contact')` before calling `lenis.scrollTo()`. No error thrown (Req 2.11) |
| Hero contact scroll target missing | CTA button click handler null-checks element before scrolling (Req 3.7) |
| Lenis fails to initialise | `try/catch` in `useLenis`, graceful fallback to native scroll, no console error (Req 12.6) |
| WebGL unavailable | `useWebGLSupport` returns false, `SpiralCanvas` not rendered, all content visible (Req 4.12, 16.9) |
| SpiralCanvas throws (R3F error boundary) | Wrap `<Suspense>` with a React ErrorBoundary. On error: canvas slot empty, rest of section unaffected (Req 15.7) |
| Custom font fails to load | `font-display: swap` ensures text displays in fallback font immediately; no invisible text (Req 11.3, 11.5) |

---

## Testing Strategy

Property-based testing is **not applicable** to this feature. The feature consists of UI rendering, CSS layout, DOM structure, animation configuration, and integration wiring. There are no pure algorithmic functions with a wide input space that would benefit from randomised input generation. Example-based unit tests, smoke tests, and build verification are the appropriate strategies.

### Unit Tests (Vitest + @testing-library/react)

Test with concrete examples to verify specific behaviour:

- **SkipLink**: renders with correct `href="#main-content"`, is the first focusable element
- **Navigation**: renders all four links in correct order, renders mobile toggle below 768px, `aria-expanded` updates on toggle, scroll-state `data-scrolled` attribute updates correctly, null-check prevents throw when section is absent
- **HeroSection**: renders exactly one `<h1>`, CTA button has min 44px rendered size, `data-slot="3d-layer"` slot present in DOM
- **ContactSection**: CTA link has `href` beginning with `mailto:`, email address visible as plain text
- **Footer**: contains a copyright string with current year, social link has `rel="noopener noreferrer"` and `target="_blank"`
- **useLenis**: initialises Lenis, returns null on exception, exposes instance via context
- **useReducedMotion**: returns correct value from matchMedia mock
- **useWebGLSupport**: returns false when `getContext` returns null

### Smoke / Integration Tests

- `npm run build` completes without TypeScript errors (Requirement 16.8)
- Production bundle: `SpiralCanvas` chunk exists separately; main bundle contains no import of `three` or `@react-three/fiber`
- No `console.error` calls during homepage render (React warnings would appear here)

### Visual Regression (optional, future)

Storybook or Playwright screenshots for:
- Navigation default vs scrolled state
- Hero section at 375px, 768px, 1440px viewports
- Services and Work grids at each breakpoint

### Accessibility Tests

- Axe-core integration test: no WCAG 2.1 AA violations on full-page render
- Tab order test: SkipLink is first, Navigation second, Hero CTA reachable via Tab
- Heading hierarchy: exactly one `<h1>`, no skipped levels
