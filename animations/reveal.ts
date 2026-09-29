import { gsap, ScrollTrigger } from '@/lib/gsap';

export function setupScrollReveal(elements: HTMLElement[] | NodeListOf<HTMLElement>): void {
  if (typeof window === 'undefined') return;

  elements.forEach((el) => {
    gsap.fromTo(
      el,
      {
        opacity: 0,
        y: 35,
      },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      }
    );
  });
}
