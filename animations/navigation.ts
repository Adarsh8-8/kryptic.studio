import { gsap } from '@/lib/gsap';

export function animateNavScrolled(headerEl: HTMLElement, isScrolled: boolean): void {
  gsap.to(headerEl, {
    backgroundColor: isScrolled ? 'rgba(7, 7, 9, 0.85)' : 'rgba(7, 7, 9, 0)',
    backdropFilter: isScrolled ? 'blur(16px)' : 'blur(0px)',
    borderBottomColor: isScrolled ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0)',
    duration: 0.35,
    ease: 'power2.out',
  });
}
