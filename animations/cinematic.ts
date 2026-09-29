import { gsap } from '@/lib/gsap';

export interface SetupCinematicTimelineParams {
  featureElements: HTMLElement[];
  onProgress?: (progress: number, activeIndex: number) => void;
}

/**
 * Builds a single, strictly reversible GSAP timeline for feature transitions.
 *
 * FORWARD:
 * Current feature: CENTER -> RIGHT (fade out, blur)
 * Incoming feature: LEFT -> CENTER (fade in, settle)
 *
 * BACKWARD (scrubbed reverse):
 * Incoming feature: CENTER -> LEFT (fade out)
 * Current feature: RIGHT -> CENTER (fade in)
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
        opacity: 1,
        filter: 'blur(0px)',
        pointerEvents: 'auto',
        visibility: 'visible',
      });
    } else {
      gsap.set(el, {
        x: -90, // Positioned on LEFT ready to enter
        opacity: 0,
        filter: 'blur(8px)',
        pointerEvents: 'none',
        visibility: 'hidden',
      });
    }
  });

  // Build sequential transition stages
  const stepDuration = 1.0;
  const transitionDuration = 0.55;

  for (let i = 0; i < count - 1; i++) {
    const current = featureElements[i];
    const next = featureElements[i + 1];
    const startTime = (i + 1) * stepDuration - transitionDuration * 0.5;

    // Current feature: CENTER -> RIGHT
    tl.to(
      current,
      {
        x: 90,
        opacity: 0,
        filter: 'blur(8px)',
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
        x: -90,
        opacity: 0,
        filter: 'blur(8px)',
        pointerEvents: 'none',
      },
      {
        x: 0,
        opacity: 1,
        filter: 'blur(0px)',
        pointerEvents: 'auto',
        duration: transitionDuration,
      },
      startTime + 0.05
    );
  }

  // Hook timeline updates to track normalized progress and activeIndex
  tl.eventCallback('onUpdate', () => {
    if (onProgress) {
      const p = tl.progress();
      // Calculate active index based on normalized progress
      const activeIdx = Math.min(count - 1, Math.floor(p * count));
      onProgress(p, activeIdx);
    }
  });

  return tl;
}
