# Implementation Plan: Kryptic.studio Homepage Foundation

## Overview

Convert the homepage foundation design into a working Vite + React 19 + TypeScript application. The current `src/` has empty stub directories and default Vite files. All tasks below build incrementally — each task is fully functional before the next begins. The 3D canvas is a separate, later task so the Spiral Experience section is usable before WebGL is wired in.

Implementation language: **TypeScript** (React + GSAP + Lenis + Three.js / R3F stack already installed).

---

## Tasks

---

### Phase 1 — Foundation

- [x] 1. Set up CSS design system and global styles
  - Create `src/styles/reset.css` — box-sizing border-box on `*`, margin 0 on html/body, `min-height: 100svh` on html
  - Create `src/styles/tokens.css` — define all CSS custom properties exactly as specified in the design:
    - Colours: `--color-bg`, `--color-surface`, `--color-border`, `--color-text-primary`, `--color-text-secondary`, `--color-accent` (hsl 265 80% 65%), `--color-accent-hover`, `--color-accent-fg`
    - Typography families: `--font-display: 'Syne', system-ui, sans-serif`, `--font-body: system-ui, ...`, `--font-mono`
    - Font sizes (rem): `--font-size-display: 5rem`, `--font-size-h1: 3.5rem`, `--font-size-h2: 2.25rem`, `--font-size-h3: 1.5rem`, `--font-size-body: 1rem`, `--font-size-small: 0.875rem`, `--font-size-label: 0.75rem`
    - Font weights: `--font-weight-display: 700`, `--font-weight-heading: 600`, `--font-weight-body: 400`, `--font-weight-label: 500`
    - Line heights: `--line-height-display: 1.0`, `--line-height-heading: 1.15`, `--line-height-body: 1.6`
    - Letter spacing: `--letter-spacing-display: -0.04em`, `--letter-spacing-heading: -0.02em`, `--letter-spacing-label: 0.08em`
    - Spatial scale: `--space-1` through `--space-8` (0.25rem, 0.5rem, 1rem, 1.5rem, 2.5rem, 4rem, 6rem, 10rem)
    - Animation durations: `--duration-fast: 150ms`, `--duration-standard: 350ms`, `--duration-slow: 750ms`
    - Easing: `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)`, `--ease-inout: cubic-bezier(0.45, 0, 0.55, 1)`
    - Z-index stack: `--z-3d-global: 0`, `--z-spiral-canvas: 1`, `--z-spiral-content: 2`, `--z-content: 5`, `--z-navigation: 50`
  - Create `src/styles/global.css` — apply base typography to `body` using `--font-body`, `--color-text-secondary`, `--color-bg`, `--line-height-body`; set `color-scheme: dark`; apply `-webkit-font-smoothing: antialiased`; define global `:focus-visible` rule: `outline: 2px solid var(--color-accent); outline-offset: 3px`
  - Delete `src/index.css` (Vite default — replaced by the above three files)
  - Replace `src/App.css` with an empty file (app-level resets only, all tokens live in tokens.css)
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 10.8, 10.9, 18.7_

- [ ] 2. Add Syne font to index.html and update page metadata
  - Open `index.html` and add these three tags inside `<head>` before the title:
    ```html
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&display=swap" rel="stylesheet" />
    ```
  - Update `<title>` to `Kryptic.studio — Advertising & Creative Studio`
  - Update `<meta name="description">` to describe the studio (or add one if absent)
  - _Requirements: 11.1, 11.3, 11.4, 11.5, 16.6_

- [ ] 3. Create LenisContext
  - Create `src/context/LenisContext.ts`:
    - Import `createContext`, `useContext` from React and `type Lenis` from `'lenis'`
    - Export `LenisContext = createContext<Lenis | null>(null)`
    - Export `useLenisContext()` function that returns `useContext(LenisContext)`
  - _Requirements: 12.5, 19.4_

- [ ] 4. Create useLenis hook and LenisProvider
  - Create `src/hooks/useLenis.ts`:
    - Import `useEffect`, `useRef`, `type ReactNode` from React
    - Import `Lenis` from `'lenis'`
    - Import `gsap` from `'gsap'`
    - Import `LenisContext` from `'../context/LenisContext'`
    - Import `useReducedMotion` from `'./useReducedMotion'` — this file will be created in task 10; add a temporary stub returning `false` in the same file if needed, or implement `useReducedMotion` first (see note below)
    - **Note:** Implement `useLenis` after task 10 (`useReducedMotion`) is complete. The dependency is listed in the graph.
    - Implement `useLenis()`:
      - Call `useReducedMotion()` to get `prefersReduced`
      - Declare `lenisRef = useRef<Lenis | null>(null)`
      - `useEffect` on `[prefersReduced]`:
        - Wrap body in `try { ... } catch { return undefined }`
        - Instantiate `new Lenis({ lerp: prefersReduced ? 1 : 0.1, smoothWheel: !prefersReduced })`
        - Store on `lenisRef.current`
        - Define `function onFrame(time: number) { lenis?.raf(time) }`
        - Call `gsap.ticker.add(onFrame)` and `gsap.ticker.lagSmoothing(0)`
        - Return cleanup: `gsap.ticker.remove(onFrame); lenis?.destroy(); lenisRef.current = null`
      - Return `lenisRef.current`
    - Export `LenisProvider({ children }: { children: ReactNode })`:
      - Call `useLenis()`, get `lenis`
      - Return `<LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>`
  - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 12.6, 19.4_

- [ ] 5. Update main.tsx — register GSAP plugins and import styles
  - Open `src/main.tsx` and replace its full contents:
    - Import `StrictMode` from `'react'`, `createRoot` from `'react-dom/client'`
    - Import `gsap` from `'gsap'`, `ScrollTrigger` from `'gsap/ScrollTrigger'`
    - Import `'./styles/reset.css'`, `'./styles/tokens.css'`, `'./styles/global.css'`
    - Import `App` from `'./App.tsx'`
    - Call `gsap.registerPlugin(ScrollTrigger)` **before** `createRoot`
    - Render `<StrictMode><App /></StrictMode>` into `document.getElementById('root')`
  - Remove the old `import './index.css'` line
  - _Requirements: 13.1, 16.7_

---

### Phase 2 — Core Components

- [ ] 6. Implement SkipLink component
  - Create `src/components/SkipLink.tsx`:
    - No props interface needed
    - Render `<a href="#main-content" className="skip-link">Skip to main content</a>`
  - Add styles in `src/styles/global.css` (or a co-located CSS module):
    - `.skip-link { position: absolute; top: calc(-1 * var(--space-7)); left: var(--space-3); z-index: calc(var(--z-navigation) + 10); background: var(--color-accent); color: var(--color-accent-fg); padding: var(--space-2) var(--space-4); border-radius: 4px; font-weight: var(--font-weight-label); text-decoration: none; transition: top var(--duration-fast) var(--ease-out); }`
    - `.skip-link:focus { top: var(--space-2); }`
  - _Requirements: 1.5, 18.6_

- [ ] 7. Implement Navigation component
  - Create `src/components/Navigation.tsx`:
    - Define no external props interface (no props)
    - Import `useState`, `useEffect`, `useRef` from React
    - Import `useLenisContext` from `'../context/LenisContext'`
    - State: `isScrolled: boolean` (false default), `isMobileMenuOpen: boolean` (false default)
    - Refs: `toggleRef = useRef<HTMLButtonElement>(null)`, `firstLinkRef = useRef<HTMLAnchorElement>(null)`
    - Scroll listener: `useEffect` — add passive `scroll` listener on `window`; set `isScrolled` when `window.scrollY > 60`; clean up on unmount
    - Scroll-to handler `handleNavClick(id: string)`:
      - Get lenis via `useLenisContext()`
      - `const el = document.getElementById(id)`
      - If `!el` return immediately (null-check, no throw)
      - If lenis: `lenis.scrollTo(el, { offset: 0 })`
      - Else: `el.scrollIntoView({ behavior: 'smooth' })`
      - If `isMobileMenuOpen`: close menu before/after navigating
    - Mobile menu: `useEffect` on `[isMobileMenuOpen]`:
      - If open: `firstLinkRef.current?.focus()`
      - If closing: `toggleRef.current?.focus()`
    - Render `<header className={...} data-scrolled={String(isScrolled)}>`:
      - Logotype: `<span className="nav__logo">Kryptic.studio</span>`
      - Nav links `<nav>` (hidden on mobile, visible on tablet+): links for Services (`#services`), Work (`#work`), About (`#about`), Contact (`#contact`) — each calls `handleNavClick` on click; the first gets `ref={firstLinkRef}`
      - Mobile toggle `<button ref={toggleRef} aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={isMobileMenuOpen} ...>` — show only on mobile via CSS
      - Mobile overlay `<div className={isMobileMenuOpen ? 'nav__mobile-menu nav__mobile-menu--open' : 'nav__mobile-menu'}>` — contains the same four links
    - CSS for `header`/`.nav`:
      - `position: fixed; top: 0; left: 0; right: 0; z-index: var(--z-navigation); max-height: 100px; display: flex; align-items: center; justify-content: space-between; padding: 0 var(--space-5);`
      - `transition: background var(--duration-standard) var(--ease-out), backdrop-filter var(--duration-standard) var(--ease-out);`
      - `[data-scrolled="true"]`: `background: color-mix(in hsl, var(--color-bg) 92%, transparent); backdrop-filter: blur(12px);`
    - Mobile breakpoint `@media (max-width: 767px)`: hide `<nav>`, show toggle button (min 44×44px), show mobile menu overlay when open
    - Desktop: hide toggle, show nav links inline
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 2.10, 2.11, 17.4, 17.8, 18.8_

- [ ] 8. Rewrite App.tsx with full layout structure
  - Replace `src/App.tsx` entirely:
    - Import `{ LenisProvider }` from `'./hooks/useLenis'`
    - Import `SkipLink` from `'./components/SkipLink'`
    - Import `Navigation` from `'./components/Navigation'`
    - Import section placeholders: create empty stub exports in each section file at this point (a `<section>` with an id and a comment), or import them as they are built in later tasks. Stub pattern: `export default function HeroSection() { return <section id="hero" /> }` — update each when the real section is implemented
    - Import `Footer` stub similarly
    - Render:
      ```tsx
      <LenisProvider>
        <SkipLink />
        <div
          data-slot="3d-layer"
          aria-hidden="true"
          style={{ position: 'fixed', inset: 0, zIndex: 'var(--z-3d-global)', pointerEvents: 'none' }}
        />
        <Navigation />
        <main id="main-content" tabIndex={-1}>
          <HeroSection />
          <SpiralExperienceSection />
          <ServicesSection />
          <WorkSection />
          <AboutSection />
          <ContactSection />
        </main>
        <Footer />
      </LenisProvider>
      ```
  - Note: stub section components will be replaced in later tasks; App.tsx should not need further changes
  - _Requirements: 1.1, 1.2, 1.4, 14.1, 14.2, 14.3, 14.4, 19.1_

---

### Phase 3 — Data Layer

- [ ] 9. Create all typed data files
  - Create `src/data/features.ts`:
    - Export `interface Feature { id: string; title: string; description: string }`
    - Export `const features: Feature[]` with 5 items: AI Advertising, Product Films, 3D / CGI, Social Campaigns, Brand Visuals — copy exact strings from design document
  - Create `src/data/services.ts`:
    - Export `interface Service { id: string; label: string; description: string }`
    - Export `const services: Service[]` with 4 items: Advertising, Film Production, CGI & Motion, Brand Identity
  - Create `src/data/work.ts`:
    - Export `interface WorkItem { id: string; title: string; category: string; imageSrc?: string; imageAlt?: string }`
    - Export `const workItems: WorkItem[]` with 4 items: Apex Motor, Lumis Skincare, Forma Architecture, Orbital
  - Create `src/data/about.ts`:
    - Export `interface AboutValue { id: string; statement: string }`
    - Export `interface AboutData { description: string; values: AboutValue[] }`
    - Export `const aboutData: AboutData` with the studio description and 3 values: craft, cinematic, independent
  - All strings copied verbatim from design document's data models section
  - _Requirements: 4.8, 5.4, 6.3, 7.3, 19.6_

---

### Phase 4 — Hooks

- [ ] 10. Implement useReducedMotion hook
  - Create `src/hooks/useReducedMotion.ts`:
    - Import `useEffect`, `useState` from React
    - On module load (outside component): `const mq = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null`
    - Export `useReducedMotion(): boolean`:
      - `const [prefersReduced, setPrefersReduced] = useState(mq?.matches ?? false)`
      - `useEffect`: add `'change'` event listener on `mq`; cleanup removes it; empty dep array
      - Return `prefersReduced`
  - After creating this file, go back to `src/hooks/useLenis.ts` and replace any temporary stub import with the real import
  - _Requirements: 3.10, 4.14, 13.4_

- [ ] 11. Implement useWebGLSupport hook
  - Create `src/hooks/useWebGLSupport.ts`:
    - Import `useState`, `useEffect` from React
    - Export `useWebGLSupport(): boolean`:
      - `const [supported, setSupported] = useState(true)` (optimistic default)
      - `useEffect(() => { try { const canvas = document.createElement('canvas'); const gl = canvas.getContext('webgl2') || canvas.getContext('webgl'); setSupported(!!gl) } catch { setSupported(false) } }, [])`
      - Return `supported`
  - _Requirements: 4.12, 15.5, 16.9_

---

### Phase 5 — Hero Section

- [ ] 12. Create sectionReveal animation utility
  - Create `src/animations/sectionReveal.ts`:
    - Import `gsap` from `'gsap'`; import `ScrollTrigger` from `'gsap/ScrollTrigger'`
    - Export `function sectionReveal(headingEl: Element, itemEls: Element[], prefersReduced: boolean): void`:
      - If `prefersReduced`: `gsap.set([headingEl, ...itemEls], { opacity: 1, y: 0 }); return`
      - `gsap.fromTo(headingEl, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', scrollTrigger: { trigger: headingEl, start: 'top 85%', toggleActions: 'play none none reverse' } })`
      - `gsap.fromTo(itemEls, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: itemEls[0], start: 'top 80%', toggleActions: 'play none none reverse' } })`
  - Also create `src/animations/gsap.ts`:
    - `export { gsap } from 'gsap'`
    - `export { ScrollTrigger } from 'gsap/ScrollTrigger'`
  - _Requirements: 13.2, 13.3, 13.4_

- [ ] 13. Implement HeroSection
  - Replace the stub `src/sections/HeroSection.tsx`:
    - Import `useEffect`, `useRef` from React
    - Import `gsap` from `'gsap'`
    - Import `useLenisContext` from `'../context/LenisContext'`
    - Import `useReducedMotion` from `'../hooks/useReducedMotion'`
    - Define inline constants: `HEADLINE = 'Advertising Built for the Modern World'` (≤80 chars), `SUBTITLE = 'Kryptic.studio is an independent creative studio producing campaigns, films, and brand visuals for ambitious brands.'` (≤160 chars)
    - Refs: `sectionRef`, `headlineRef`, `subtitleRef`, `ctaRef`
    - Lenis: `const lenis = useLenisContext()`
    - Reduced motion: `const prefersReduced = useReducedMotion()`
    - CTA click handler `handleCtaClick`:
      - `const el = document.getElementById('contact')`
      - If `!el` return (null-check, no throw)
      - If lenis: `lenis.scrollTo(el)`; else: `el.scrollIntoView({ behavior: 'smooth' })`
    - Entrance animation `useEffect` on `[prefersReduced]`:
      - `const ctx = gsap.context(() => { ... }, sectionRef)`
      - If `prefersReduced`: `gsap.set([headlineRef.current, subtitleRef.current, ctaRef.current], { opacity: 1, y: 0 }); return`
      - Else: build timeline with `gsap.timeline({ delay: 0.2 })`:
        - Headline: `fromTo({ opacity: 0, y: 30 } → { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' })`
        - Subtitle: same with `duration: 0.6`, offset `'-=0.4'`
        - CTA: `duration: 0.5`, offset `'-=0.3'`
      - Return `() => ctx.revert()`
    - Render:
      ```tsx
      <section id="hero" ref={sectionRef} className="hero">
        <div data-slot="3d-layer" aria-hidden="true" className="hero__3d-slot" />
        <div className="hero__content">
          <h1 ref={headlineRef} className="hero__headline">{HEADLINE}</h1>
          <p ref={subtitleRef} className="hero__subtitle">{SUBTITLE}</p>
          <button ref={ctaRef} type="button" className="hero__cta" onClick={handleCtaClick}>
            Talk to Our Team
          </button>
        </div>
      </section>
      ```
    - CSS:
      - `.hero { position: relative; min-height: 100svh; display: flex; align-items: center; justify-content: center; background: var(--color-bg); overflow: hidden; }`
      - `.hero__3d-slot { position: absolute; inset: 0; pointer-events: none; z-index: 0; }`
      - `.hero__content { position: relative; z-index: var(--z-content); text-align: center; padding: var(--space-6) var(--space-5); max-width: 860px; }`
      - `.hero__headline { font-family: var(--font-display); font-size: clamp(1.75rem, 5.5vw + 0.5rem, var(--font-size-display)); font-weight: var(--font-weight-display); color: var(--color-text-primary); letter-spacing: var(--letter-spacing-display); line-height: var(--line-height-display); margin: 0 0 var(--space-4); }`
      - `.hero__subtitle { font-size: var(--font-size-body); color: var(--color-text-secondary); max-width: 560px; margin: 0 auto var(--space-5); line-height: var(--line-height-body); }`
      - `.hero__cta { min-width: 44px; min-height: 44px; padding: var(--space-3) var(--space-5); background: var(--color-accent); color: var(--color-accent-fg); border: none; border-radius: 4px; font-family: var(--font-body); font-weight: var(--font-weight-label); font-size: var(--font-size-body); letter-spacing: var(--letter-spacing-label); cursor: pointer; transition: background var(--duration-fast) var(--ease-out); }`
      - `.hero__cta:hover { background: var(--color-accent-hover); }`
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 3.10, 3.11, 17.3, 17.5, 18.1_

---

### Phase 6 — Spiral Experience

- [ ] 14. Implement FeatureCard component
  - Create `src/components/FeatureCard.tsx`:
    - Props interface: `{ title: string; description: string; index: number }`
    - Render:
      ```tsx
      <article className="feature-card" aria-label={`Feature ${index + 1}: ${title}`}>
        <h3 className="feature-card__title">{title}</h3>
        <p className="feature-card__description">{description}</p>
      </article>
      ```
    - CSS:
      - `.feature-card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 8px; padding: var(--space-5); }`
      - `.feature-card__title { font-family: var(--font-display); font-size: var(--font-size-h3); font-weight: var(--font-weight-heading); color: var(--color-text-primary); letter-spacing: var(--letter-spacing-heading); margin: 0 0 var(--space-3); }`
      - `.feature-card__description { font-size: var(--font-size-body); color: var(--color-text-secondary); line-height: var(--line-height-body); margin: 0; }`
  - _Requirements: 4.7, 4.13, 18.3_

- [ ] 15. Implement SpiralExperienceSection (HTML/CSS shell + FeatureCard reveals)
  - Replace the stub `src/sections/SpiralExperienceSection.tsx`:
    - Import `lazy`, `Suspense`, `useEffect`, `useRef` from React
    - Import `gsap` from `'gsap'`
    - Import `useReducedMotion` from `'../hooks/useReducedMotion'`
    - Import `useWebGLSupport` from `'../hooks/useWebGLSupport'`
    - Import `FeatureCard` from `'../components/FeatureCard'`
    - Import `{ features }` from `'../data/features'`
    - Lazy-load: `const SpiralCanvas = lazy(() => import('../three/SpiralCanvas'))`
    - Create `src/three/SpiralCanvas.tsx` stub at this point if it doesn't exist: `export default function SpiralCanvas() { return null }` — the real implementation is task 16
    - Refs: `sectionRef`, `cardsRef = useRef<HTMLElement[]>([])`
    - `const prefersReduced = useReducedMotion()`
    - `const webGLSupported = useWebGLSupport()`
    - Feature card reveal `useEffect` on `[prefersReduced]`:
      - `const ctx = gsap.context(() => { ... }, sectionRef)`
      - `const cards = cardsRef.current.filter(Boolean)`
      - If `prefersReduced`: `gsap.set(cards, { opacity: 1, y: 0 }); return`
      - Else forEach card: `gsap.fromTo(cardEl, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out', scrollTrigger: { trigger: cardEl, start: 'top 80%', end: 'top 50%', scrub: false, toggleActions: 'play none none reverse' } })`
      - Return `() => ctx.revert()`
    - Render:
      ```tsx
      <section id="spiral-experience" ref={sectionRef} className="spiral-experience">
        <div data-slot="spiral-canvas" className="spiral-experience__canvas">
          {webGLSupported && (
            <Suspense fallback={null}>
              <SpiralCanvas />
            </Suspense>
          )}
        </div>
        <div data-slot="spiral-content" className="spiral-experience__content">
          <h2 className="spiral-experience__heading">What We Do</h2>
          {features.map((feature, i) => (
            <FeatureCard
              key={feature.id}
              ref={(el) => { if (el) cardsRef.current[i] = el }}
              title={feature.title}
              description={feature.description}
              index={i}
            />
          ))}
        </div>
      </section>
      ```
    - Note: `FeatureCard` needs a `ref` forwarded — update `FeatureCard.tsx` to use `forwardRef<HTMLElement, FeatureCardProps>` and apply the ref to the `<article>` element
    - CSS:
      - `.spiral-experience { position: relative; min-height: 300vh; }`
      - `.spiral-experience__canvas { position: sticky; top: 0; height: 100vh; pointer-events: none; z-index: var(--z-spiral-canvas); }`
      - `.spiral-experience__content { position: relative; z-index: var(--z-spiral-content); display: flex; flex-direction: column; align-items: center; padding: var(--space-8) var(--space-5); gap: var(--space-7); max-width: 520px; margin: 0 auto; }`
      - `.spiral-experience__heading { font-family: var(--font-display); font-size: var(--font-size-h2); font-weight: var(--font-weight-heading); color: var(--color-text-primary); letter-spacing: var(--letter-spacing-heading); margin: 0 0 var(--space-6); text-align: center; }`
      - Mobile: `.spiral-experience__content { max-width: 100%; }`
      - Tablet: `.spiral-experience__content { max-width: 70%; }`
      - Feature cards start at `opacity: 0` in CSS if reduced-motion is not active (GSAP controls reveal); for reduced-motion users CSS sets `opacity: 1`
  - _Requirements: 4.1, 4.2, 4.6, 4.7, 4.8, 4.9, 4.10, 4.11, 4.12, 4.13, 4.14, 4.15, 15.1, 15.2, 15.3, 15.4, 15.5, 15.6, 15.7_

- [ ] 16. Implement SpiralCanvas — R3F scene with scroll-driven rotation
  - Replace the stub `src/three/SpiralCanvas.tsx` with the full implementation:
    - Imports:
      - `useEffect`, `useRef` from React
      - `Canvas`, `useFrame`, `useThree` from `'@react-three/fiber'`
      - `PerspectiveCamera` from `'@react-three/drei'`
      - `CatmullRomCurve3`, `Vector3`, `TubeGeometry`, `MeshBasicMaterial`, `type Mesh` from `'three'`
      - `gsap` from `'gsap'`; `ScrollTrigger` from `'gsap/ScrollTrigger'`
    - Define `buildHelixPoints(turns: number, pointsPerTurn: number, radius: number, height: number): Vector3[]`:
      - `const points: Vector3[] = []`
      - `const total = turns * pointsPerTurn`
      - Loop `i = 0` to `total` inclusive:
        - `const t = i / total`
        - `const angle = t * turns * Math.PI * 2`
        - Push `new Vector3(Math.cos(angle) * radius, (t - 0.5) * height, Math.sin(angle) * radius)`
      - Return `points`
    - Define inner component `SpiralMesh()`:
      - `const meshRef = useRef<Mesh>(null)`
      - `const rotationRef = useRef({ z: 0 })`
      - `const { invalidate } = useThree()`
      - Build geometry once using `useMemo` (or outside the component):
        - `const points = buildHelixPoints(4, 60, 1.2, 4)`
        - `const curve = new CatmullRomCurve3(points)`
        - `const geometry = new TubeGeometry(curve, 300, 0.012, 6, false)`
        - `const material = new MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.25, depthWrite: false })`
      - `useEffect`:
        - `const trigger = ScrollTrigger.create({ trigger: '[data-slot="spiral-canvas"]', start: 'top top', end: 'bottom bottom', scrub: 1, onUpdate: (self) => { rotationRef.current.z = -Math.PI * 4 * self.progress; invalidate() } })`
        - Return `() => trigger.kill()`
        - Dep array: `[invalidate]`
      - `useFrame(() => { if (meshRef.current) { meshRef.current.rotation.z = rotationRef.current.z } })`
      - Render: `<mesh ref={meshRef} geometry={geometry} material={material} />`
      - **No lights** — `MeshBasicMaterial` is unlit
    - Export default `SpiralCanvas()`:
      - Return:
        ```tsx
        <Canvas
          frameloop="demand"
          dpr={[1, 2]}
          style={{ background: 'transparent', position: 'absolute', inset: 0 }}
          gl={{ alpha: true, antialias: true }}
        >
          <PerspectiveCamera makeDefault position={[0, 0, 6]} fov={45} />
          <SpiralMesh />
        </Canvas>
        ```
    - Wrap `<Suspense>` with an error boundary in `SpiralExperienceSection` — add a minimal `SpiralErrorBoundary` class component as a separate file `src/three/SpiralErrorBoundary.tsx` that catches errors and renders `null`; wrap the `<Suspense>` block with it in `SpiralExperienceSection.tsx`
  - _Requirements: 4.3, 4.4, 4.5, 4.10, 4.11, 4.15, 15.1, 15.2, 15.3, 15.6, 15.7, 16.2, 16.5_

---

### Phase 7 — Content Sections

- [ ] 17. Implement ServicesSection
  - Replace the stub `src/sections/ServicesSection.tsx`:
    - Import `useEffect`, `useRef` from React
    - Import `gsap` from `'gsap'`
    - Import `sectionReveal` from `'../animations/sectionReveal'`
    - Import `useReducedMotion` from `'../hooks/useReducedMotion'`
    - Import `{ services }` from `'../data/services'`
    - Refs: `sectionRef`, `headingRef`, `itemsRef = useRef<HTMLElement[]>([])`
    - `const prefersReduced = useReducedMotion()`
    - Animation `useEffect` on `[prefersReduced]`:
      - `const ctx = gsap.context(() => { sectionReveal(headingRef.current!, itemsRef.current.filter(Boolean), prefersReduced) }, sectionRef)`
      - Return `() => ctx.revert()`
    - Render:
      ```tsx
      <section id="services" ref={sectionRef} className="services">
        <h2 ref={headingRef} className="section-heading">Services</h2>
        <ul className="services__grid">
          {services.map((svc, i) => (
            <li key={svc.id} ref={(el) => { if (el) itemsRef.current[i] = el }} className="service-item">
              <h3 className="service-item__label">{svc.label}</h3>
              <p className="service-item__description">{svc.description}</p>
            </li>
          ))}
        </ul>
      </section>
      ```
    - CSS:
      - `.services { padding: var(--space-8) var(--space-5); background: var(--color-bg); }`
      - `.section-heading { font-family: var(--font-display); font-size: var(--font-size-h2); font-weight: var(--font-weight-heading); color: var(--color-text-primary); letter-spacing: var(--letter-spacing-heading); margin: 0 0 var(--space-6); text-align: center; }`
      - `.services__grid { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: 1fr; gap: var(--space-4); max-width: 860px; margin-inline: auto; }`
      - `@media (min-width: 768px) { .services__grid { grid-template-columns: repeat(2, 1fr); } }`
      - `.service-item { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 8px; padding: var(--space-5); }`
      - `.service-item__label { font-family: var(--font-display); font-size: var(--font-size-h3); font-weight: var(--font-weight-heading); color: var(--color-text-primary); margin: 0 0 var(--space-2); }`
      - `.service-item__description { font-size: var(--font-size-body); color: var(--color-text-secondary); line-height: var(--line-height-body); margin: 0; }`
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [ ] 18. Implement WorkSection
  - Replace the stub `src/sections/WorkSection.tsx`:
    - Import `useEffect`, `useRef` from React
    - Import `gsap` from `'gsap'`
    - Import `sectionReveal` from `'../animations/sectionReveal'`
    - Import `useReducedMotion` from `'../hooks/useReducedMotion'`
    - Import `{ workItems }` from `'../data/work'`
    - Refs: `sectionRef`, `headingRef`, `itemsRef`
    - Animation pattern identical to ServicesSection
    - Render:
      ```tsx
      <section id="work" ref={sectionRef} className="work">
        <h2 ref={headingRef} className="section-heading">Work</h2>
        <ul className="work__grid">
          {workItems.map((item, i) => (
            <li key={item.id} ref={(el) => { if (el) itemsRef.current[i] = el }} className="work-item">
              <div className="work-item__image-wrapper">
                {item.imageSrc ? (
                  <img
                    src={item.imageSrc}
                    alt={item.imageAlt ?? ''}
                    className="work-item__image"
                    loading="lazy"
                  />
                ) : (
                  <div className="work-item__placeholder" aria-hidden="true" />
                )}
              </div>
              <p className="work-item__category">{item.category}</p>
              <h3 className="work-item__title">{item.title}</h3>
            </li>
          ))}
        </ul>
      </section>
      ```
    - CSS:
      - `.work { padding: var(--space-8) var(--space-5); background: var(--color-bg); }`
      - `.work__grid { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: 1fr; gap: var(--space-5); max-width: 860px; margin-inline: auto; }`
      - `@media (min-width: 768px) { .work__grid { grid-template-columns: repeat(2, 1fr); } }`
      - `.work-item__image-wrapper { aspect-ratio: 16/9; overflow: hidden; border-radius: 6px; background: var(--color-surface); margin-bottom: var(--space-3); }`
      - `.work-item__image { width: 100%; height: 100%; object-fit: cover; display: block; }`
      - `.work-item__placeholder { width: 100%; height: 100%; background: var(--color-surface); }`
      - `.work-item__category { font-size: var(--font-size-label); letter-spacing: var(--letter-spacing-label); color: var(--color-accent); text-transform: uppercase; margin: 0 0 var(--space-1); font-weight: var(--font-weight-label); }`
      - `.work-item__title { font-size: var(--font-size-h3); color: var(--color-text-primary); font-weight: var(--font-weight-heading); margin: 0; }`
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 16.4_

- [ ] 19. Implement AboutSection
  - Replace the stub `src/sections/AboutSection.tsx`:
    - Import pattern identical to ServicesSection
    - Import `{ aboutData }` from `'../data/about'`
    - Refs: `sectionRef`, `headingRef`, `itemsRef`
    - Animation via `sectionReveal`
    - Render:
      ```tsx
      <section id="about" ref={sectionRef} className="about">
        <h2 ref={headingRef} className="section-heading">About</h2>
        <p className="about__description">{aboutData.description}</p>
        <ul className="about__values">
          {aboutData.values.map((v, i) => (
            <li key={v.id} ref={(el) => { if (el) itemsRef.current[i] = el }} className="about__value">
              {v.statement}
            </li>
          ))}
        </ul>
      </section>
      ```
    - CSS:
      - `.about { padding: var(--space-8) var(--space-5); background: var(--color-bg); max-width: 720px; margin-inline: auto; }`
      - `.about__description { font-size: var(--font-size-body); color: var(--color-text-secondary); line-height: var(--line-height-body); margin: 0 0 var(--space-6); text-align: center; }`
      - `.about__values { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: var(--space-4); }`
      - `.about__value { font-size: var(--font-size-body); color: var(--color-text-primary); line-height: var(--line-height-body); border-left: 2px solid var(--color-accent); padding-left: var(--space-4); }`
  - _Requirements: 7.1, 7.2, 7.3_

---

### Phase 8 — Contact and Footer

- [ ] 20. Implement ContactSection
  - Replace the stub `src/sections/ContactSection.tsx`:
    - No animation needed — static CTA section
    - Render:
      ```tsx
      <footer id="contact" className="contact">
        <h2 className="contact__headline">Ready to Start a Project?</h2>
        <p className="contact__supporting">Tell us about your brief and we'll respond within one business day.</p>
        <a
          href="mailto:hello@kryptic.studio"
          className="contact__cta"
        >
          Start a Project
        </a>
        <p className="contact__email">
          <a href="mailto:hello@kryptic.studio">hello@kryptic.studio</a>
        </p>
      </footer>
      ```
    - CSS:
      - `.contact { padding: var(--space-8) var(--space-5); background: var(--color-bg); text-align: center; }`
      - `.contact__headline { font-family: var(--font-display); font-size: var(--font-size-h2); font-weight: var(--font-weight-heading); color: var(--color-text-primary); letter-spacing: var(--letter-spacing-heading); margin: 0 0 var(--space-4); }`
      - `.contact__supporting { font-size: var(--font-size-body); color: var(--color-text-secondary); max-width: 480px; margin: 0 auto var(--space-6); line-height: var(--line-height-body); }`
      - `.contact__cta { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; min-width: 44px; padding: var(--space-3) var(--space-6); background: var(--color-accent); color: var(--color-accent-fg); text-decoration: none; border-radius: 4px; font-weight: var(--font-weight-label); font-size: var(--font-size-body); letter-spacing: var(--letter-spacing-label); transition: background var(--duration-fast) var(--ease-out); }`
      - `.contact__cta:hover { background: var(--color-accent-hover); }`
      - `.contact__email { margin-top: var(--space-5); font-size: var(--font-size-small); color: var(--color-text-secondary); }`
      - `.contact__email a { color: var(--color-text-secondary); text-decoration: underline; }`
    - Verify: CTA `href` begins with `mailto:` — no JS required for core function
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 17.5, 18.4, 18.5_

- [ ] 21. Implement Footer
  - Replace the stub `src/sections/Footer.tsx`:
    - Render:
      ```tsx
      <footer className="footer">
        <span className="footer__logo">Kryptic.studio</span>
        <p className="footer__copy">© {new Date().getFullYear()} Kryptic.studio. All rights reserved.</p>
        <a
          href="https://instagram.com/kryptik.studio"
          target="_blank"
          rel="noopener noreferrer"
          className="footer__social"
          aria-label="Kryptic.studio on Instagram"
        >
          Instagram
        </a>
      </footer>
      ```
    - CSS:
      - `.footer { padding: var(--space-6) var(--space-5); background: var(--color-bg); border-top: 1px solid var(--color-border); display: flex; flex-direction: column; align-items: center; gap: var(--space-3); text-align: center; }`
      - `.footer__logo { font-family: var(--font-display); font-size: var(--font-size-body); font-weight: var(--font-weight-heading); color: var(--color-text-primary); letter-spacing: var(--letter-spacing-heading); }`
      - `.footer__copy { font-size: var(--font-size-small); color: var(--color-text-secondary); margin: 0; }`
      - `.footer__social { font-size: var(--font-size-small); color: var(--color-text-secondary); text-decoration: underline; }`
  - _Requirements: 9.1, 9.2, 9.3, 9.4_

---

### Phase 9 — Polish and Verification

- [ ] 22. Responsive audit and fixes
  - Run `npm run build` and fix any TypeScript errors before proceeding
  - Test at 375px viewport width:
    - No horizontal overflow on any section
    - Hero headline ≥28px computed font-size (verify `clamp(1.75rem, 5.5vw + 0.5rem, 5rem)` resolves correctly)
    - CTA button hit area ≥44×44px
    - Navigation shows hamburger toggle, links hidden
    - Services and Work grids collapse to 1 column
  - Test at 768px viewport width:
    - Services and Work grids show 2 columns
    - Navigation links visible inline
  - Test at 1280px+:
    - All sections max-width constrained, no full-bleed text
  - Fix any overflow, font-size, or grid issues found
  - Verify no `position: fixed` element causes horizontal scroll
  - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5, 17.6, 17.7, 17.8_

- [ ] 23. Accessibility audit and fixes
  - Confirm exactly one `<h1>` in the page DOM (Hero headline)
  - Confirm heading hierarchy: h1 → h2 (each section) → h3 (service labels, work titles) with no skipped levels
  - Confirm all informational images have descriptive `alt` text; decorative elements have `alt=""`
  - Check keyboard tab order: SkipLink → Navigation → Hero CTA → section links → Contact CTA → Footer social
  - Verify SkipLink is visible on keyboard focus
  - Verify Navigation toggle has correct `aria-expanded` and `aria-label` state on open/close
  - Verify `<main id="main-content" tabIndex={-1}>` receives focus when SkipLink is activated
  - Check focus indicators visible on all interactive elements (2px accent outline)
  - Verify colour contrast: primary text (`--color-text-primary` hsl 240 10% 94%) on background (`--color-bg` hsl 240 8% 6%) — confirm ≥7:1; secondary text ≥4.5:1; CTA button label on accent ≥3:1
  - Fix any violations found
  - _Requirements: 18.1, 18.2, 18.3, 18.4, 18.5, 18.6, 18.7, 18.8_

- [ ] 24. Performance and build verification
  - Run `npm run build` — must complete with zero TypeScript errors
  - Inspect `dist/assets/`: confirm a separate chunk file exists containing `three` / `@react-three/fiber` / `@react-three/drei` (SpiralCanvas chunk)
  - Confirm main `index-[hash].js` does NOT contain `TubeGeometry`, `CatmullRomCurve3`, or `@react-three/fiber`
  - Confirm `loading="lazy"` is present on all `<img>` elements below the initial viewport (WorkSection images)
  - Confirm no more than two external font file network requests (Syne is one family, two weights = one Google Fonts request)
  - Open built `dist/` with `npm run preview` and confirm no console errors in the browser at startup
  - Confirm the page renders and is usable with WebGL disabled (use browser devtools to block WebGL; Spiral canvas slot should be empty, all cards still visible)
  - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5, 16.6, 16.7, 16.8, 16.9_

- [ ] 25. Final checkpoint — ensure all tasks are complete and build passes
  - Verify all section stubs have been replaced with real implementations
  - Confirm `src/App.tsx` imports all real section components (no stubs remaining)
  - Confirm `src/main.tsx` imports only the three CSS files and App — no `./index.css` import
  - Run `npm run build` one final time
  - Resolve any remaining TypeScript or lint warnings
  - Confirm the page structure matches Requirement 1.1: Navigation, Hero, Spiral Experience, Services, Work, About, Contact, Footer — in that order

---

## Notes

- Tasks marked with `*` are optional — there are none in this plan because the design explicitly states property-based testing does not apply to this feature (pure UI/rendering/CSS, no algorithmic functions with wide input space)
- Unit tests are not included as tasks here; they are recommended post-implementation using Vitest + @testing-library/react per the design's testing strategy section
- The design document contains all implementation details for each component — refer to it for exact class names, CSS values, or GSAP configuration if needed during execution
- Task 4 (`useLenis`) depends on Task 10 (`useReducedMotion`); if executing sequentially implement Task 10 before Task 4, or create the `useReducedMotion` stub as a temporary inline return of `false` in Task 4 and update it when Task 10 is complete
- `App.tsx` (Task 8) should import stub section components initially; each stub gets replaced in-place when the corresponding section task is complete — App.tsx does not need re-editing after Task 8
- SpiralCanvas stub created in Task 15 is replaced in Task 16 — both tasks write to `src/three/SpiralCanvas.tsx`

---

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1", "2", "9"] },
    { "id": 1, "tasks": ["3", "10", "11"] },
    { "id": 2, "tasks": ["4", "12"] },
    { "id": 3, "tasks": ["5", "6"] },
    { "id": 4, "tasks": ["7", "14"] },
    { "id": 5, "tasks": ["8", "13"] },
    { "id": 6, "tasks": ["15", "17", "18", "19"] },
    { "id": 7, "tasks": ["16", "20", "21"] },
    { "id": 8, "tasks": ["22", "23", "24"] },
    { "id": 9, "tasks": ["25"] }
  ]
}
```

### Explicit dependency list (task → must complete first)

| Task | Depends on |
|------|-----------|
| 1 | — |
| 2 | — |
| 3 | 1 |
| 4 | 3, 10 |
| 5 | 1 |
| 6 | 1 |
| 7 | 1, 3, 4 |
| 8 | 4, 6, 7 |
| 9 | — |
| 10 | — |
| 11 | — |
| 12 | 1, 5 |
| 13 | 1, 4, 6, 10, 12 |
| 14 | 1 |
| 15 | 1, 9, 10, 11, 14 |
| 16 | 15 |
| 17 | 1, 9, 10, 12 |
| 18 | 1, 9, 10, 12 |
| 19 | 1, 9, 10, 12 |
| 20 | 1 |
| 21 | 1 |
| 22 | 8, 13, 15, 16, 17, 18, 19, 20, 21 |
| 23 | 8, 13, 15, 16, 17, 18, 19, 20, 21 |
| 24 | 8, 13, 15, 16, 17, 18, 19, 20, 21 |
| 25 | 22, 23, 24 |
