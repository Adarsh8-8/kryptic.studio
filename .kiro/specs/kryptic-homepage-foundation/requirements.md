# Requirements Document

## Introduction

This document defines the requirements for the Kryptic.studio homepage foundation.
The homepage is the primary entry point for the Kryptic.studio advertising agency website.

The foundation establishes:
- The full homepage structure and section layout
- The component architecture that all future sections will follow
- The visual design system (typography, colour, spacing, motion tokens)
- The responsive layout across desktop, laptop, tablet, and mobile
- Performance constraints and loading strategy
- Integration seams for a future architectural 3D background and spiral-based scroll interaction

The homepage must be fully usable without WebGL. The 3D layer and spiral interaction are enhancements that sit on top of a complete, working HTML/CSS/React foundation.

---

## Glossary

- **Homepage**: The root page of Kryptic.studio served at `/`
- **Hero**: The first full-viewport section of the homepage that introduces Kryptic.studio and presents the primary call to action
- **Section**: A discrete full-width content block within the homepage scroll flow
- **Navigation**: The persistent top bar containing the Kryptic.studio logotype and primary navigation links
- **CTA**: Call-to-action — the primary interactive element prompting a visitor to start a project
- **Design_System**: The set of CSS custom properties, typography scales, spacing values, and colour tokens that define the visual language of the site
- **Layout**: The React component responsible for wrapping all pages with Navigation and global providers
- **3D_Layer**: A future optional WebGL canvas rendered behind page content using React Three Fiber
- **Spiral_Experience**: The dedicated homepage section immediately after the Hero, containing the scroll-driven 3D spiral and progressive Feature_Cards that showcase Kryptic.studio's capabilities
- **Spiral_Interaction**: The scroll-driven rotation behaviour of the 3D spiral within the Spiral_Experience section — the spiral rotates anticlockwise as the user scrolls down, driven exclusively by GSAP ScrollTrigger mapped to scroll progress
- **Feature_Card**: An HTML/CSS content element within the Spiral_Experience section that represents one Kryptic.studio capability, appearing progressively during scroll via GSAP ScrollTrigger transitions
- **Lenis_Instance**: The global Lenis smooth-scroll instance initialised once at the application root
- **GSAP_Context**: A GSAP context or ScrollTrigger scope scoped to a React component lifecycle
- **Viewport**: The visible browser window area
- **Breakpoint**: A CSS media-query threshold dividing layout behaviour — defined as Mobile (≤ 767 px), Tablet (768 px – 1023 px), Desktop (≥ 1024 px)
- **Performance_Budget**: The maximum acceptable load and runtime cost thresholds for the homepage
- **WebGL_Support**: The availability and capability of hardware-accelerated WebGL rendering in the current browser and device
- **Reduced_Motion**: The `prefers-reduced-motion: reduce` media query indicating the user prefers less animation

---

## Requirements

---

### Requirement 1: Homepage Section Structure

**User Story:** As a potential client, I want a clearly structured homepage so that I can quickly understand what Kryptic.studio does and how to get in touch.

#### Acceptance Criteria

1. THE Homepage SHALL contain the following sections rendered in this order: Navigation, Hero, Spiral Experience, Services, Work, About, Contact, and Footer, with no other sections interleaved between them.
2. THE Homepage SHALL render the Navigation as a `<header>` element, the Hero, Spiral Experience, Services, Work, and About sections each as a `<section>` element with a unique `id` attribute, the Contact section as a `<footer>` element, and the Footer as a `<footer>` element or dedicated `<div>` landmark below the Contact section.
3. THE Homepage SHALL maintain a tab order that follows the visual top-to-bottom, left-to-right reading order of sections at all breakpoints (≤767px mobile, 768px–1199px tablet, ≥1200px desktop), such that no focusable element within a lower section precedes a focusable element in a higher section in the tab sequence.
4. WHEN the Homepage renders, THE Navigation SHALL be fully visible within the top of the viewport, occupying a fixed or sticky position with a height no greater than 100px, without requiring the user to scroll.
5. THE Homepage SHALL include a skip-to-main-content link as the first element in tab order, which becomes visible on keyboard focus and moves focus to the `<main>` content area when activated.

---

### Requirement 2: Navigation Component

**User Story:** As a visitor, I want a persistent, unobtrusive navigation bar so that I can move between sections at any time while scrolling.

#### Acceptance Criteria

1. THE Navigation SHALL display the Kryptic.studio logotype on the left and navigation links on the right.
2. THE Navigation SHALL remain fixed to the top of the Viewport at all scroll positions.
3. WHEN the user scrolls more than 60 px from the top of the page, THE Navigation SHALL transition to a visually distinct scrolled state within 300 ms, applying a background with opacity between 0.85 and 1.0.
4. WHEN the user scrolls back to 60 px or less from the top of the page, THE Navigation SHALL transition back to its default transparent state within 300 ms.
5. THE Navigation SHALL include links to exactly these four sections in this order: Services, Work, About, and Contact.
6. WHEN a navigation link is activated, THE Navigation SHALL scroll the page to the corresponding section such that the section's top edge is within 80 px of the Viewport top within 800 ms of activation.
7. WHEN the Viewport width is less than 768 px, THE Navigation SHALL hide the navigation link list and display a single menu toggle button no smaller than 44 × 44 px.
8. WHEN the mobile menu toggle is activated, THE Navigation SHALL reveal the full navigation link list in an overlay or expanded state within 300 ms, and the toggle button SHALL indicate the open state via an accessible label change (e.g., aria-label switching from "Open menu" to "Close menu").
9. WHEN the mobile menu is open and the user activates a navigation link, THE Navigation SHALL close the mobile menu within 150 ms before initiating the scroll.
10. THE Navigation SHALL be implemented without WebGL dependency — it must render and function identically whether or not the 3D_Layer is present.
11. IF the target section element corresponding to a navigation link is not found in the DOM, THEN THE Navigation SHALL not initiate a scroll and SHALL not throw a runtime error.

---

### Requirement 3: Hero Section

**User Story:** As a potential client landing on the homepage, I want to immediately understand what Kryptic.studio is and how to start a project so that I can decide quickly whether to engage.

#### Acceptance Criteria

1. THE Hero SHALL occupy 100 viewport height units (100svh) on initial page load.
2. THE Hero SHALL be a complete, standalone section that communicates Kryptic.studio as a professional advertising and creative studio — it is not a placeholder, lead-in, or loading screen, and SHALL be visually complete and meaningful without any 3D layer or spiral interaction present.
3. THE Hero SHALL display a primary headline of no more than 80 characters communicating Kryptic.studio's core value proposition, visible above the fold without scrolling.
4. THE Hero SHALL display a secondary line of no more than 160 characters positioned directly below the headline, providing a concise supporting description of the studio's services.
5. THE Hero SHALL display a single primary CTA button labelled "Talk to Our Team" with a minimum touch target of 44 × 44 px.
6. WHEN the CTA button is activated, THE Hero SHALL scroll the page smoothly to the Contact section within 1000 ms.
7. IF the Contact section element is not found in the DOM, THEN THE Hero CTA button SHALL not initiate a scroll and SHALL not throw a runtime error.
8. THE Hero SHALL be fully readable and functional without the 3D_Layer — a CSS background colour with a contrast ratio of at least 4.5:1 against the Hero text SHALL be present at all times.
9. THE Hero SHALL include a reserved mounting point — a `<div>` with `data-slot="3d-layer"` — positioned absolutely behind Hero content, into which the 3D_Layer canvas will be injected in the future without modifying Hero markup.
10. WHILE the Reduced_Motion media query is active, THE Hero SHALL display with no entrance animations, resolving all animated properties immediately to their final visible state with no transitional frames.
11. THE Hero headline SHALL render at a computed font-size of no less than 28 px at the Mobile Breakpoint (375 px viewport width) and SHALL NOT overflow its container at any Breakpoint.

---

### Requirement 4: Spiral Experience Section

**User Story:** As a potential client scrolling through the homepage, I want to experience a cinematic, scroll-driven showcase of Kryptic.studio's capabilities so that I can understand the studio's range of services in an engaging and memorable way.

#### Acceptance Criteria

1. THE Spiral_Experience SHALL be a full-width section immediately after the Hero section in the document flow, rendered as a `<section>` element with a unique `id` attribute.
2. THE Spiral_Experience section SHALL have a minimum height of 300 viewport height units (300vh) to accommodate the full scroll-driven interaction.
3. THE Spiral_Experience SHALL contain a transparent, minimal, cinematic 3D spiral rendered using React Three Fiber, positioned behind the HTML content layer as a visual centrepiece.
4. THE 3D spiral SHALL be controlled exclusively by scroll position — it SHALL rotate anticlockwise as the user scrolls down through the Spiral_Experience section, and SHALL NOT rotate continuously or independently of scroll input.
5. THE 3D spiral rotation SHALL be driven by GSAP ScrollTrigger, mapping scroll progress within the Spiral_Experience section to the spiral rotation angle.
6. THE Spiral_Experience SHALL display Feature_Cards that appear progressively as the user scrolls through the section — each Feature_Card represents one Kryptic.studio capability (e.g. AI Advertising, Product Films, 3D/CGI, Social Campaigns, Brand Visuals).
7. Feature_Cards SHALL be implemented as HTML/CSS elements, not as 3D objects within the WebGL scene, to ensure performance and accessibility.
8. Feature_Cards SHALL be populated from a typed TypeScript data file.
9. WHEN the user scrolls to the position associated with a Feature_Card, that card SHALL animate into view using a GSAP ScrollTrigger transition.
10. THE 3D spiral canvas SHALL have `pointer-events: none` applied and SHALL NOT intercept scrolling, navigation, button clicks, or any other user interaction.
11. THE 3D spiral canvas SHALL have a `z-index` value lower than the HTML Feature_Card layer and lower than the Navigation.
12. WHEN WebGL is unavailable or the device is determined to be low-performance, THE Spiral_Experience SHALL display the Feature_Cards without the 3D spiral — the section SHALL remain fully readable and the scroll-driven card animations SHALL still function.
13. THE Spiral_Experience SHALL be fully navigable via keyboard and screen reader — all Feature_Card content SHALL be present in the DOM and accessible regardless of scroll position or WebGL availability.
14. WHILE the Reduced_Motion media query is active, THE Spiral_Experience SHALL display all Feature_Cards in their final visible state without scroll-driven animations, and the 3D spiral SHALL remain static.
15. THE Spiral_Experience 3D canvas SHALL be loaded via `React.lazy` and `Suspense`, keeping Three.js, React Three Fiber, and Drei out of the main bundle.

---

### Requirement 5: Services Section

**User Story:** As a potential client, I want to understand which services Kryptic.studio offers so that I can evaluate whether they match my needs.

#### Acceptance Criteria

1. THE Services section SHALL display a section heading and a list of at least four service categories offered by Kryptic.studio.
2. THE Services section SHALL describe each service category with a label of no more than 40 characters and a supporting sentence of no more than 160 characters.
3. THE Services section SHALL render service items in a responsive grid that displays a minimum of two columns at the Tablet Breakpoint and collapses to a single column at the Mobile Breakpoint.
4. THE Services section SHALL be populated from a typed TypeScript data file rather than hardcoded JSX strings, enabling future content updates without component changes.
5. THE Services section SHALL be fully readable and functional without the 3D_Layer.

---

### Requirement 6: Work / Portfolio Section

**User Story:** As a potential client, I want to see examples of Kryptic.studio's output so that I can assess quality and creative direction.

#### Acceptance Criteria

1. THE Work section SHALL display a section heading and a grid of at least two portfolio items.
2. EACH portfolio item SHALL display at minimum: a project title of no more than 80 characters, a category label of no more than 40 characters, and either a loaded image or an aspect-ratio-reserved placeholder container maintaining a 16:9 aspect ratio.
3. THE Work section SHALL be populated from a typed TypeScript data file to allow future content updates without component changes.
4. THE Work section SHALL render the portfolio grid responsively — a minimum of two columns at the Tablet Breakpoint and a single column at the Mobile Breakpoint.
5. WHEN a portfolio item image has not completed loading, THE Work section SHALL display a placeholder container with identical dimensions to the expected image to prevent cumulative layout shift.
6. THE Work section SHALL be fully readable without the 3D_Layer.

---

### Requirement 7: About Section

**User Story:** As a potential client, I want to know who Kryptic.studio is so that I can build trust before reaching out.

#### Acceptance Criteria

1. THE About section SHALL display a section heading, a studio description of no more than 300 characters, and a minimum of three studio value or differentiator statements each no more than 100 characters.
2. THE About section SHALL be fully readable and functional without the 3D_Layer.
3. THE About section content SHALL be populated from a typed TypeScript data file.

---

### Requirement 8: Contact / CTA Section

**User Story:** As a potential client who is ready to engage, I want a clear and simple way to start a conversation with Kryptic.studio so that I can begin a project.

#### Acceptance Criteria

1. THE Contact section SHALL display a headline, a supporting line of no more than 160 characters, and a prominently styled "Start a Project" CTA button visually distinct from body text through size and accent colour.
2. WHEN the Contact CTA button is activated, THE Contact section SHALL open the user's default email client pre-addressed to the Kryptic.studio contact email address with no other fields pre-populated.
3. THE Contact section SHALL display the Kryptic.studio contact email address as visible, selectable plain text in addition to the CTA button.
4. THE Contact section SHALL be fully accessible and functional without JavaScript — the email link SHALL be a valid `mailto:` anchor that resolves correctly when JavaScript is disabled.
5. THE Contact section SHALL be the last content section before the page footer, with no other content sections appearing between them.

---

### Requirement 9: Page Footer

**User Story:** As a visitor at the bottom of the page, I want to see basic studio information and links so that the page feels complete and professional.

#### Acceptance Criteria

1. THE Footer SHALL display the Kryptic.studio logotype or studio name as text or an inline SVG asset.
2. THE Footer SHALL display a copyright notice including the current year and the studio name.
3. THE Footer SHALL display at least one link to a relevant social or external profile, and each link SHALL open in a new tab with `rel="noopener noreferrer"` applied.
4. THE Footer SHALL be fully readable without the 3D_Layer.

---

### Requirement 10: Design System Tokens

**User Story:** As a developer implementing the homepage, I want a single source of truth for all visual values so that the design remains consistent across all components and future pages.

#### Acceptance Criteria

1. THE Design_System SHALL define all colour values as CSS custom properties on `:root`.
2. THE Design_System SHALL define a dark background as the primary background colour using a near-black value with a minimum lightness of 3% and a maximum lightness of 10% in HSL to support the cinematic aesthetic without pure black.
3. THE Design_System SHALL define a light-on-dark typographic palette — primary text at a minimum contrast ratio of 7:1 against the primary background, and secondary text at a minimum contrast ratio of 4.5:1 against the primary background, both measured per WCAG 2.1.
4. THE Design_System SHALL define a single accent colour applied consistently to CTAs, highlights, and interactive states, with no other colour used for those purposes.
5. THE Design_System SHALL define a typographic scale as CSS custom properties covering at minimum: display, heading-1, heading-2, heading-3, body, small, and label, each with a defined font-size value in rem.
6. THE Design_System SHALL define a spatial scale as CSS custom properties covering at minimum six incremental steps used for margin and padding values across components.
7. THE Design_System SHALL define animation duration tokens covering at minimum fast (100–200 ms), standard (300–400 ms), and slow (600–900 ms) durations, and at minimum two easing tokens, all as CSS custom properties.
8. THE Design_System SHALL be defined in a single file importable by all components, with no colour, spacing, or animation values duplicated outside that file.
9. WHERE the `prefers-color-scheme: dark` media query is active, THE Design_System SHALL maintain the existing dark theme values without inversion or substitution.

---

### Requirement 11: Typography

**User Story:** As a visitor, I want clear, premium typography so that the studio's professionalism is immediately communicated.

#### Acceptance Criteria

1. THE Homepage SHALL load a single custom typeface for display and heading use via a performant method (local font, self-hosted, or `font-display: swap`).
2. THE Homepage SHALL use a system font stack as the fallback for body text to minimise layout shift and loading time.
3. THE Homepage SHALL apply `font-display: swap` to all custom font declarations to prevent invisible text during loading.
4. THE Homepage headline font SHALL support at minimum the Latin character set required for English copy (Basic Latin Unicode block U+0020–U+007E).
5. WHEN a custom font is not yet loaded, THE Homepage SHALL display text using the declared fallback font such that no content is hidden and cumulative layout shift attributable to the font swap does not exceed 0.1.

---

### Requirement 12: Smooth Scrolling with Lenis

**User Story:** As a visitor, I want scrolling to feel smooth and cinematic so that the browsing experience matches the studio's premium identity.

#### Acceptance Criteria

1. THE Homepage SHALL initialise a single Lenis_Instance at the application root for the full page scroll.
2. THE Lenis_Instance SHALL be created once and destroyed when the application unmounts.
3. THE Lenis_Instance SHALL run its animation loop via a GSAP ticker to remain synchronised with GSAP ScrollTrigger.
4. WHILE the Reduced_Motion media query is active, THE Lenis_Instance SHALL use a lerp value of 1 to disable smooth scrolling and revert to native scroll behaviour.
5. THE Lenis_Instance SHALL be accessible to child components through a React context or exported ref so that future scroll-driven interactions can attach to the same instance without creating a second one.
6. IF Lenis fails to initialise, THE Homepage SHALL fall back to native browser scroll without any loss of content visibility, layout integrity, or JavaScript errors in the console.

---

### Requirement 13: GSAP Animation Foundation

**User Story:** As a developer, I want a consistent GSAP animation pattern established so that all homepage animations share the same performance and lifecycle conventions.

#### Acceptance Criteria

1. THE Homepage SHALL register `ScrollTrigger` as a GSAP plugin exactly once at the application entry point before any component renders.
2. EACH component that creates GSAP animations SHALL initialise those animations inside a GSAP_Context scoped to that component's DOM ref.
3. WHEN a component unmounts, THE GSAP_Context for that component SHALL be reverted to clean up all associated animations and ScrollTriggers before the DOM node is removed.
4. WHILE the Reduced_Motion media query is active, THE Homepage SHALL skip all GSAP entrance and scroll-triggered animations, leaving all animated elements immediately in their final visible state without any transitional frames.
5. THE Homepage SHALL not schedule any GSAP ticker callback that executes unconditionally every frame except for the single callback required for Lenis synchronisation defined in Requirement 11.

---

### Requirement 14: 3D Layer Integration Seam

**User Story:** As a developer, I want the homepage to define clear, stable integration points for the future 3D background so that adding the 3D layer does not require modifying existing components.

#### Acceptance Criteria

1. THE Layout SHALL include a dedicated full-screen container element positioned absolutely behind all page content, identified by the stable data attribute `data-slot="3d-layer"`, into which the future 3D_Layer component will be mounted.
2. THE 3D_Layer container SHALL have `pointer-events: none` set so it does not intercept any user interaction with page content.
3. THE 3D_Layer container SHALL have a `z-index` value lower than all page content layers.
4. THE Homepage SHALL render all text, navigation, and interactive elements correctly and completely when the 3D_Layer container is empty.
5. THE 3D_Layer component SHALL be importable via `React.lazy` and wrapped in `Suspense` without requiring any modification to homepage or section components.
6. WHEN WebGL_Support is unavailable or the 3D_Layer is absent, THE Homepage SHALL display with no missing content regions, no broken layout, and no uncaught JavaScript errors.

---

### Requirement 15: Spiral Experience Section Architecture

**User Story:** As a developer, I want the Spiral Experience section to have a clearly defined internal structure so that the 3D canvas and HTML content layers can be developed and maintained independently.

#### Acceptance Criteria

1. THE Spiral_Experience section SHALL contain two distinct child layers: a canvas container positioned absolutely behind all section content (identified by the stable data attribute `data-slot="spiral-canvas"`) and an HTML content overlay layer positioned above the canvas (identified by the stable data attribute `data-slot="spiral-content"`).
2. THE canvas container (`data-slot="spiral-canvas"`) SHALL have `pointer-events: none` applied so it does not intercept any user interaction with the HTML content layer.
3. THE canvas container SHALL have a `z-index` value lower than the HTML content overlay layer (`data-slot="spiral-content"`) and lower than the Navigation.
4. THE HTML content overlay layer (`data-slot="spiral-content"`) SHALL contain all Feature_Cards and any text content within the Spiral_Experience section.
5. THE Spiral_Experience SHALL render all Feature_Cards and textual content correctly and completely when the canvas container is empty (i.e. when WebGL is unavailable or the 3D canvas has not yet loaded).
6. THE R3F canvas component for the 3D spiral SHALL be mountable into the canvas container via `React.lazy` and `Suspense` without requiring any modification to the Spiral_Experience section's JSX structure or the HTML content overlay layer.
7. WHEN the R3F canvas component is absent or suspended, THE Spiral_Experience section SHALL display with no missing content regions, no broken layout, and no uncaught JavaScript errors.

---

### Requirement 16: Performance Budget

**User Story:** As a visitor on a normal laptop or modern mobile device, I want the homepage to load quickly and scroll smoothly so that slow performance does not undermine the premium impression.

#### Acceptance Criteria

1. THE Homepage initial HTML document SHALL be less than 50 kB (uncompressed) to enable fast first render.
2. THE Homepage SHALL defer loading of the 3D_Layer and any heavy Three.js assets until after the initial page paint, using dynamic import or `React.lazy`.
3. THE Homepage SHALL achieve a Largest Contentful Paint (LCP) of under 2.5 seconds when measured using Lighthouse in simulated mobile mode with no throttling override (Lighthouse default mid-tier mobile profile).
4. THE Homepage SHALL use `loading="lazy"` on all `<img>` elements whose top edge falls below the initial 100 vh viewport boundary.
5. THE Homepage SHALL avoid importing Three.js, React Three Fiber, or Drei in the main bundle — these SHALL be code-split into a separate lazy chunk, verifiable by inspecting the production build output for a distinct chunk file containing these libraries.
6. THE Homepage CSS SHALL load no more than two external custom font files for the foundation implementation, counted as distinct network requests to font origins in the production build.
7. THE Homepage SHALL produce zero console errors or warnings in production build mode when opened in a standard browser with no browser extensions active.
8. WHEN running `npm run build`, THE Homepage SHALL compile without TypeScript errors.
9. IF the 3D_Layer canvas fails to initialise (WebGL unavailable or load error), THEN THE Homepage SHALL remain fully usable with all non-3D content visible and no console errors attributable to the 3D_Layer failure.

---

### Requirement 17: Responsive Layout

**User Story:** As a visitor on any device, I want the homepage to be fully usable and legible so that the experience is not degraded on smaller screens.

#### Acceptance Criteria

1. THE Homepage SHALL render without horizontal scroll at the Mobile Breakpoint (375 px viewport width).
2. THE Homepage SHALL render without horizontal scroll at the Tablet Breakpoint (768 px viewport width).
3. THE Hero headline SHALL render at a computed font-size of no less than 28 px at the Mobile Breakpoint (375 px viewport width).
4. THE Navigation SHALL remain fully operable at all Breakpoints, meaning every navigation link is reachable and activatable without horizontal scroll or element overlap.
5. THE CTA button SHALL have a minimum touch target of 44 × 44 px at the Mobile Breakpoint, measured as the rendered height and width of the interactive hit area including any padding.
6. THE Homepage SHALL not use fixed pixel widths on block-level elements that would cause overflow at the Mobile Breakpoint.
7. WHILE the device pixel ratio is 2 or greater, THE Homepage SHALL serve image assets whose intrinsic pixel dimensions are at least 2× the rendered CSS dimensions to avoid blurry assets on high-DPI screens.
8. IF a Navigation item cannot fit in a single row at the Mobile Breakpoint, THEN THE Homepage SHALL display a collapsed menu toggle that expands the navigation items without causing horizontal overflow.

---

### Requirement 18: Accessibility Foundation

**User Story:** As a visitor using assistive technology, I want the homepage to be navigable and understandable so that I can access all content regardless of how I interact with the page.

#### Acceptance Criteria

1. THE Homepage SHALL use exactly one `<h1>` element containing the Hero headline, with no other `<h1>` elements present in the page DOM.
2. THE Homepage SHALL use a logical heading hierarchy (`h1` → `h2` → `h3`) throughout all sections, with no heading level skipped (e.g., no `<h3>` appearing without a preceding `<h2>`).
3. THE Homepage SHALL provide descriptive `alt` text on all informational images; decorative images SHALL use `alt=""` to be skipped by screen readers.
4. THE Homepage SHALL achieve a colour contrast ratio of at least 4.5:1 between body text and its background, measured against the Design_System colour tokens using the WCAG 2.1 relative luminance formula.
5. THE Homepage SHALL achieve a colour contrast ratio of at least 3:1 between the CTA button label and the button background, measured using the WCAG 2.1 relative luminance formula.
6. THE Homepage SHALL be fully operable using keyboard navigation alone, meaning all interactive elements (links, buttons, form inputs) are reachable via Tab key and activatable via Enter or Space without requiring a mouse.
7. WHEN any interactive element receives keyboard focus, THE Homepage SHALL display a focus indicator with a minimum visible outline of 2 px and a contrast ratio of at least 3:1 against the adjacent background.
8. THE Navigation mobile menu toggle SHALL have an `aria-label` attribute or visible text label that describes its purpose (e.g., "Open navigation menu"), and SHALL update to reflect the open/closed state via `aria-expanded`.

---

### Requirement 19: Component File Structure

**User Story:** As a developer, I want a well-organised component file structure so that the codebase remains navigable and maintainable as the project grows.

#### Acceptance Criteria

1. THE Homepage SHALL follow a directory structure separating: `src/components` (reusable UI), `src/sections` (full-width homepage sections), `src/three` (future 3D components), `src/animations` (GSAP/Lenis logic), `src/hooks` (custom React hooks), `src/data` (typed content data files), `src/styles` (global CSS and tokens).
2. EACH section component SHALL live in its own file within `src/sections`, with no two distinct section components defined in the same file.
3. THE Design_System tokens SHALL live in `src/styles/tokens.css` or equivalent and be imported once at the application root, with no duplicate token definitions across other files.
4. THE Lenis initialisation logic SHALL be encapsulated in a custom hook or a dedicated module in `src/animations` or `src/hooks`, not inlined in `App.tsx`.
5. EACH component file SHALL export exactly one default component, with no additional default exports present in the same file.
6. THE data files in `src/data` SHALL be TypeScript files exporting typed arrays or objects — not raw JSON imports — to ensure type safety, with each exported value carrying an explicit TypeScript type annotation.
7. IF a file in `src/components` or `src/sections` contains more than one default export or defines logic unrelated to its named component, THEN THE build process SHALL surface a TypeScript or lint error identifying the violation.
