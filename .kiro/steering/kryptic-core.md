# Kryptic.studio Core Steering Rules

## Project Identity

Kryptic.studio is a professional advertising and creative studio website.

The website should communicate:

- Premium
- Professional
- Cinematic
- Minimal
- Modern
- Fast
- Trustworthy

The visual design should support the business rather than distract from it.

---

## Development Philosophy

Build the simplest reliable solution that achieves the required result.

Prioritize:

1. Performance
2. Usability
3. Maintainability
4. Responsiveness
5. Visual quality
6. Advanced effects

Do not sacrifice the first five priorities for visual effects.

The website should feel premium without becoming unnecessarily complicated.

---

## Existing Technology Stack

The current project uses:

- React
- TypeScript
- Vite
- Three.js
- React Three Fiber
- Drei
- GSAP
- Lenis

Prefer the existing stack when solving problems.

Do not replace an existing technology unless there is a clear technical reason.

Do not install additional libraries unless they provide a real benefit that cannot reasonably be achieved with the existing stack.

Before adding a dependency, consider:

- Bundle size
- Runtime performance
- Maintenance
- Compatibility
- Whether the existing stack can already solve the problem

---

## Component Architecture

Prefer small, focused, reusable React components.

Keep the following reasonably separated:

- UI components
- 3D components
- Animation logic
- Data
- Utility functions
- Hooks

Avoid:

- Huge monolithic components
- Duplicate logic
- Unnecessary abstractions
- Mixing unrelated systems in one file

Use clear and meaningful component names.

Follow the existing project structure and conventions before introducing a new architecture.

---

## 3D Environment

The 3D environment is an enhancement to the website, not the website itself.

The website must remain usable if the 3D layer is disabled, unavailable, or simplified.

3D implementation should prioritize:

- Optimized geometry
- Optimized textures
- Efficient materials
- Limited lights
- Limited post-processing
- Efficient rendering
- Lazy loading where appropriate
- Mobile-friendly fallbacks
- Minimal unnecessary scene complexity

Avoid unnecessary:

- Particles
- Physics
- Objects
- Lights
- Post-processing
- High-resolution textures
- Expensive shaders
- Continuous calculations
- Object duplication

Do not make important navigation, text, forms, or core content dependent on WebGL.

---

## Spline MCP

Spline MCP is available for 3D scene development.

When using Spline MCP:

1. Inspect the current scene before modifying it.
2. Understand the existing scene structure.
3. Make targeted changes.
4. Avoid unnecessary modifications.
5. Preserve existing work.
6. Verify the result after changes.

Do not use MCP simply because it is available.

Do not recreate or replace an existing scene when a targeted modification is sufficient.

Do not modify unrelated parts of a Spline scene.

---

## Animation

Use GSAP and Lenis intentionally.

Animations should feel:

- Smooth
- Subtle
- Cinematic
- Controlled
- Natural

Scrolling should always remain comfortable and responsive.

Avoid:

- Scroll-jacking
- Excessive motion
- Constant movement
- Unnecessary parallax
- Animation on every element
- Excessive hover effects
- Animations that interfere with reading
- Animations that interfere with interaction
- Animations that cause layout shifts

Every animation should have a visual or functional purpose.

---

## Responsive Design

Every feature must be considered for:

- Desktop
- Laptop
- Tablet
- Mobile

Do not treat mobile as an afterthought.

The experience should remain usable across different screen sizes and aspect ratios.

If an advanced visual effect is too expensive on a weaker device, reduce or disable the effect rather than degrading the entire website.

Important content must remain accessible without advanced visual effects.

---

## Performance

Performance is a primary requirement of Kryptic.studio.

Prioritize:

- Fast initial loading
- Smooth scrolling
- Efficient rendering
- Optimized images
- Optimized 3D assets
- Lazy loading
- Code splitting where useful
- Minimal DOM complexity
- Controlled animation loops
- Efficient React rendering
- Minimal unnecessary state updates

Avoid:

- Unnecessarily large assets
- Unnecessary dependencies
- Excessive React re-renders
- Expensive calculations every frame
- Unnecessary WebGL rendering
- Large unoptimized textures
- Excessive DOM elements
- Heavy effects that provide little visual benefit

Do not optimize only for high-end desktop hardware.

Consider normal laptops and modern mobile devices.

---

## Before Making Changes

Before implementing any task:

1. Inspect the existing code.
2. Understand how the relevant files and systems are connected.
3. Identify the smallest reasonable set of files that need modification.
4. Preserve unrelated functionality.
5. Implement the requested change.

Do not rewrite the project simply because another implementation is possible.

Do not replace working code unnecessarily.

Do not modify unrelated files without a reason.

---

## After Making Changes

Always verify the implementation.

Use appropriate checks depending on the change.

At minimum, when appropriate, run:

npm run build

Also check for:

- TypeScript errors
- Runtime errors
- Broken imports
- Broken routes
- Visual regressions
- Responsive issues
- Console errors

Do not claim a task is complete without verifying the relevant functionality.

---

## Dependency Rules

Before adding a dependency:

1. Check whether the existing stack can solve the problem.
2. Consider bundle size.
3. Consider runtime performance.
4. Consider maintenance.
5. Consider compatibility.
6. Add the dependency only when it is justified.

Do not install libraries just because they are popular or convenient.

Keep the dependency list intentionally small.

---

## Code Quality

Prefer:

- TypeScript
- Meaningful names
- Reusable components
- Simple functions
- Clear architecture
- Existing project conventions
- Type-safe solutions

Avoid:

- Unnecessary any
- Duplicate logic
- Dead code
- Temporary debugging code
- Giant components
- Unnecessary abstractions
- Unclear variable names
- Magic values when reusable configuration is more appropriate

Remove temporary debugging code before completing a task.

---

## AI Agent Behavior

Before modifying the project, understand the existing implementation.

Use the smallest reasonable change.

Do not:

- Rewrite unrelated files
- Replace the existing architecture without reason
- Remove working functionality
- Add unnecessary dependencies
- Introduce unnecessary complexity
- Assume a library is required without checking the existing stack

When a task affects architecture or multiple systems, explain the intended approach before making large changes.

When a task can be completed with a focused change, prefer that approach.

---

## Git Safety

Git is used to maintain safe checkpoints during development.

Create a Git checkpoint before major architectural changes.

Never:

- Force push
- Reset user work
- Delete branches
- Discard user changes
- Rewrite Git history

unless explicitly requested.

Keep commits focused and descriptive.

Do not commit generated secrets, API keys, passwords, tokens, or private credentials.

---

## Security

Never hardcode:

- API keys
- Passwords
- Access tokens
- Private credentials
- Secret environment variables

Use environment variables for secrets.

Never expose private credentials through frontend code or public assets.

---

## File and Asset Rules

Keep assets organized.

Prefer:

- Optimized images
- Compressed textures
- Reasonable resolutions
- Descriptive filenames
- Reusable assets

Avoid storing unnecessary duplicate assets.

Do not add large files to the repository without considering their impact on the website and Git history.

---

## Design Direction

Kryptic.studio should feel like a real professional advertising studio.

The visual direction should lean toward:

- Premium editorial design
- Strong typography
- Cinematic atmosphere
- Clean layouts
- Intentional whitespace
- Modern composition
- Subtle motion
- High-quality imagery
- Controlled 3D

Avoid generic AI-generated website patterns such as:

- Excessive gradients
- Unnecessary glassmorphism
- Excessive glowing effects
- Constant floating elements
- Excessive particles
- Meaningless animations
- Overly complicated navigation
- Effects that exist only to demonstrate technology

The website should feel intentional rather than technically impressive for its own sake.

---

## Business-first Principle

Kryptic.studio is an advertising agency website.

The website should clearly communicate:

1. Who Kryptic.studio is
2. What the studio does
3. What kind of work it produces
4. Why a potential client should trust the studio
5. How a client can start a project

Visual effects must support this communication rather than hide it.

Clear communication, usability, and conversion are more important than visual complexity.

---

## Final Principle

Build Kryptic.studio as a premium professional website first and an experimental 3D experience second.

The final result should be:

FAST

SMOOTH

RESPONSIVE

PROFESSIONAL

CINEMATIC

MAINTAINABLE

USER-FRIENDLY