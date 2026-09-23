# Kryptic.studio — Development Rules

## Project

Kryptic.studio is a professional advertising agency website.

The website should feel:
- Premium
- Professional
- Minimal
- Cinematic
- Fast
- Smooth
- Comfortable to navigate

The visual experience must never come at the cost of usability or performance.

---

## Core Principles

1. Preserve existing functionality.
2. Do not rewrite unrelated code.
3. Do not introduce unnecessary dependencies.
4. Prefer simple solutions over complicated implementations.
5. Keep components reusable and maintainable.
6. Keep the website responsive across desktop, tablet, and mobile.
7. Performance is a first-class requirement.
8. Accessibility and usability must not be sacrificed for visual effects.
9. Test changes before considering a task complete.
10. Do not make large architectural changes without first explaining why they are necessary.

---

## Technology

The project currently uses:

- React
- TypeScript
- Vite
- Three.js
- React Three Fiber
- Drei
- GSAP
- Lenis

Do not replace these technologies unless there is a clear technical reason.

Do not add another library when the existing stack can reasonably solve the problem.

---

## 3D Rules

3D is an enhancement, not the entire website.

Use Three.js / React Three Fiber for the 3D environment.

3D must:
- Be optimized
- Avoid unnecessary geometry
- Avoid unnecessarily large textures
- Avoid excessive lights
- Avoid excessive post-processing
- Avoid unnecessary particles
- Avoid continuous expensive calculations
- Support graceful fallback on weaker devices

The website must remain usable if the 3D layer is disabled.

Do not make important text, navigation, forms, or core content dependent on WebGL.

---

## Animation Rules

Animations should feel:
- Smooth
- Subtle
- Cinematic
- Intentional

Avoid:
- Excessive animations
- Constant motion
- Animation on every element
- Unnecessary parallax
- Scroll-jacking
- Animations that interfere with navigation
- Animations that cause layout shifts

Scrolling must remain natural and responsive.

Lenis and GSAP should only be used where they provide a meaningful benefit.

---

## Performance

Always consider performance before adding visual effects.

Prefer:
- Lazy loading
- Code splitting where useful
- Optimized images
- Compressed 3D assets
- Efficient React rendering
- Reusable components
- Minimal DOM complexity

Avoid:
- Huge assets
- Unnecessary dependencies
- Repeated expensive calculations
- Uncontrolled animation loops
- Excessive React state updates
- Rendering expensive 3D content when it is not visible

The site should target smooth interaction on normal laptops and modern mobile devices.

---

## Responsive Design

The website must work on:

- Desktop
- Laptop
- Tablet
- Mobile

Never assume desktop dimensions.

Important content must remain accessible on mobile even if advanced 3D effects are reduced or disabled.

---

## Code Quality

Use:
- TypeScript
- Clear component names
- Small reusable components
- Meaningful variable names
- Simple functions
- Existing project patterns

Avoid:
- `any` unless genuinely necessary
- Dead code
- Duplicate logic
- Huge monolithic components
- Hardcoded values when reusable configuration is more appropriate

Do not leave debugging logs or temporary code in production code.

---

## AI Agent Rules

Before modifying code:

1. Inspect the existing implementation.
2. Understand how the relevant files are connected.
3. Make the smallest reasonable change.
4. Do not modify unrelated files.

After modifying code:

1. Check for TypeScript errors.
2. Run the relevant build/test command.
3. Confirm that existing functionality still works.
4. Summarize what was changed.

Never claim that something works without verifying it.

---

## Dependencies

Before installing a new dependency:

- Check whether the current stack can already solve the problem.
- Consider bundle size.
- Consider maintenance.
- Consider whether the dependency is actually necessary.

Do not install libraries just because they are popular.

---

## MCP

MCP tools may be used when they improve development.

Currently available:

- Spline MCP

MCP tools must not be used to make unnecessary changes.

Before making substantial changes through an MCP tool:
- Understand the current scene/state.
- Make targeted changes.
- Preserve existing work.

---

## Git

Create a Git checkpoint before major architectural changes.

Do not:
- Force push
- Delete branches
- Reset or discard user work
- Rewrite history

unless the user explicitly requests it.

Keep commits focused and descriptive.

---

## Important

The goal is not to make the most technically complicated website.

The goal is to create a website that looks premium while remaining:

FAST
SMOOTH
RESPONSIVE
MAINTAINABLE
PROFESSIONAL