import { gsap } from '@/lib/gsap';

export function animateHeroEntrance(container: HTMLElement): void {
  const elements = container.querySelectorAll('[data-hero-reveal]');
  if (!elements.length) return;

  gsap.fromTo(
    elements,
    {
      opacity: 0,
      y: 28,
    },
    {
      opacity: 1,
      y: 0,
      duration: 1.1,
      stagger: 0.12,
      ease: 'power3.out',
      delay: 0.15,
      clearProps: 'transform',
    }
  );
}
