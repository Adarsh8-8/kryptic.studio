# Kryptic.studio

High-end creative and commercial production studio website.

## Technology Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Animation**: GSAP & ScrollTrigger
- **Smooth Scroll**: Lenis
- **Cinematic Core**: HTML5 Canvas frame scrubbing engine
- **Styling**: Vanilla CSS & Custom Design Tokens (editorial dark aesthetic)

## Architecture

```
app/
  layout.tsx           # Root layout with metadata and atmosphere layers
  page.tsx             # Composed page hierarchy
  globals.css          # Design system, typography scale, tokens

components/
  navigation/
    Navigation.tsx     # Fixed responsive header
    MobileMenu.tsx     # Accessible mobile drawer
  canvas/
    FrameSequenceCanvas.tsx # Canvas presentation container
    FramePreloader.ts       # Priority LRU frame loader
    CanvasRenderer.ts       # High-DPI responsive canvas renderer
  cinematic/
    CinematicExperience.tsx # Pinned 550vh ScrollTrigger experience
    FeatureStage.tsx        # Viewport stage
    FeatureContent.tsx      # Semantic HTML feature items
    ProgressIndicator.tsx   # Scrubbed progress indicator
  ui/
    MagneticButton.tsx      # Interactive magnetic button
    SectionLabel.tsx        # Editorial badge indicator

sections/
  Hero.tsx             # 100vh statement and primary CTA
  Services.tsx         # Editorial capabilities with hover dynamics
  Work.tsx             # Curated portfolio with responsive aspect frames
  About.tsx            # Studio beliefs & 4 core values
  Contact.tsx          # Major headline & direct collaboration channels
  Footer.tsx           # Minimal brand footer

public/
  frames/
    desktop/           # Target directory for frame-0001.webp sequence
    mobile/            # Mobile-optimized frame sequence
```

## Adding Pre-rendered Frame Sequences

Drop pre-rendered image frames into:
`public/frames/desktop/` or `public/frames/mobile/`

Using the naming convention:
`frame-0001.webp`
`frame-0002.webp`
...
`frame-0120.webp`

If external frames are not yet placed on disk, the system automatically renders an art-directed geometric cinematic monolith on canvas and falls back cleanly to the poster image.
