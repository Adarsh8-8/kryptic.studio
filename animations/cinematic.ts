import { gsap } from '@/lib/gsap';

export interface SetupCinematicTimelineParams {
  featureElements: HTMLElement[];
  onProgress?: (progress: number, activeIndex: number) => void;
}

/**
 * Builds a single, strictly reversible GSAP timeline for feature transitions.
 *
 * FORWARD SCROLL:
 * Current feature: CENTER -> RIGHT (x: 75, scale: 0.96, opacity: 0, blur: 6px)
 * Incoming feature: LEFT -> CENTER (x: -75 -> 0, scale: 0.96 -> 1, opacity: 0 -> 1, blur: 6px -> 0px)
 *
 * BACKWARD SCROLL (Scrubbed reverse):
 * Incoming feature: CENTER -> LEFT (x: 0 -> -75, opacity: 1 -> 0)
 * Current feature: RIGHT -> CENTER (x: 75 -> 0, opacity: 0 -> 1)
 */
export function buildCinematicTimeline({
  featureElements,
  onProgress,
}: SetupCinematicTimelineParams): gsap.core.Timeline {
  const count = featureElements.length;
  const tl = gsap.timeline({
    paused: true,
    defaults: { ease: 'power2.inOut' },
  });

  // Initial state setup for each feature element
  featureElements.forEach((el, i) => {
    if (i === 0) {
      gsap.set(el, {
        x: 0,
        scale: 1,
        opacity: 1,
        filter: 'blur(0px)',
        pointerEvents: 'auto',
        visibility: 'visible',
      });
    } else {
      gsap.set(el, {
        x: -75, // Pre-positioned on LEFT
        scale: 0.96,
        opacity: 0,
        filter: 'blur(6px)',
        pointerEvents: 'none',
        visibility: 'hidden',
      });
    }
  });

  // Balanced duration window per step with generous active rest zones
  const stepDuration = 1.0;
  const transitionDuration = 0.48;

  for (let i = 0; i < count - 1; i++) {
    const current = featureElements[i];
    const next = featureElements[i + 1];
    const startTime = (i + 1) * stepDuration - transitionDuration * 0.5;

    // Current feature: CENTER -> RIGHT
    tl.to(
      current,
      {
        x: 75,
        scale: 0.96,
        opacity: 0,
        filter: 'blur(6px)',
        pointerEvents: 'none',
        duration: transitionDuration,
        onStart: () => {
          current.style.pointerEvents = 'none';
        },
        onReverseComplete: () => {
          current.style.pointerEvents = 'auto';
          current.style.visibility = 'visible';
        },
      },
      startTime
    );

    // Make next element visible before animating
    tl.set(next, { visibility: 'visible' }, startTime);

    // Next feature: LEFT -> CENTER
    tl.fromTo(
      next,
      {
        x: -75,
        scale: 0.96,
        opacity: 0,
        filter: 'blur(6px)',
        pointerEvents: 'none',
      },
      {
        x: 0,
        scale: 1,
        opacity: 1,
        filter: 'blur(0px)',
        pointerEvents: 'auto',
        duration: transitionDuration,
      },
      startTime + 0.04
    );
  }

  // Hook timeline updates to track normalized progress and activeIndex
  tl.eventCallback('onUpdate', () => {
    if (onProgress) {
      const p = tl.progress();
      const activeIdx = Math.min(count - 1, Math.floor(p * count));
      onProgress(p, activeIdx);
    }
  });

  return tl;
}
