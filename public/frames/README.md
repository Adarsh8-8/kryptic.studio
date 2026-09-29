# Cinematic Frame Sequence Assets

This directory hosts pre-rendered image frames scrubbed by the HTML5 Canvas engine.

## Directory Structure

- `public/frames/desktop/` — Desktop cinematic frames (16:9 aspect ratio recommended)
- `public/frames/mobile/`  — Mobile-optimized cinematic frames (9:16 or portrait aspect ratio)

## File Naming Convention

Zero-padded 4-digit `.webp` sequence:

```
frame-0001.webp
frame-0002.webp
frame-0003.webp
...
frame-0120.webp
```

## System Behavior

- **Auto-detection**: When images are placed into the respective directory, the `FramePreloader` automatically detects and streams them progressively based on scroll position.
- **Temporary Fallback**: If frames are absent, `CanvasRenderer` automatically renders an art-directed studio obsidian monolith sculpture so layouts and interactions remain intact.
- **Poster Fallback**: If reduced motion is enabled or images are loading, the system cleanly displays `public/images/hero.png`.
