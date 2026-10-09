import { gsap } from '@/lib/gsap';

export interface SetupCinematicTimelineParams {
  featureElements: HTMLElement[];
  onProgress?: (progress: number, activeIndex: number) => void;
}

/**
 * Builds a single, strictly reversible GSAP timeline for feature transitions.
 *
 * All features remain strictly inside the left safe zone without drifting into
 * the center 3D artwork.
 *
 * FORWARD SCROLL:
 * Current feature: REST -> FADE OUT UP (y: 0 -> -16, opacity: 1 -> 0, blur: 0 -> 4px)
 * Incoming feature: BELOW -> REST (y: 16 -> 0, opacity: 0 -> 1, blur: 4px -> 0)
 *
 * Generous active rest zones (68% stationary hold, 32% crisp transition) guarantee
 * that feature cards remain clean, crisp, and readable at all scroll positions.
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
        y: 0,
        x: 0,
        opacity: 1,
        filter: 'blur(0px)',
        pointerEvents: 'auto',
        visibility: 'visible',
      });
    } else {
      gsap.set(el, {
        y: 18,
        x: 0,
        opacity: 0,
        filter: 'blur(4px)',
        pointerEvents: 'none',
        visibility: 'hidden',
      });
    }
  });

  // Generous hold window per step with crisp transitions
  const stepDuration = 1.0;
  const transitionDuration = 0.32;

  for (let i = 0; i < count - 1; i++) {
    const current = featureElements[i];
    const next = featureElements[i + 1];
    const startTime = (i + 1) * stepDuration - transitionDuration * 0.5;

    // Current feature fades up and out
    tl.to(
      current,
      {
        y: -16,
        opacity: 0,
        filter: 'blur(4px)',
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

    // Make next element visible before animating in
    tl.set(next, { visibility: 'visible' }, startTime);

    // Next feature fades up from below into rest
    tl.fromTo(
      next,
      {
        y: 18,
        opacity: 0,
        filter: 'blur(4px)',
        pointerEvents: 'none',
      },
      {
        y: 0,
        opacity: 1,
        filter: 'blur(0px)',
        pointerEvents: 'auto',
        duration: transitionDuration,
      },
      startTime + 0.02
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

