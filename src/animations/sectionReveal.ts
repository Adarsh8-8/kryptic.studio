import { gsap } from 'gsap'

export function sectionReveal(
  headingEl: Element,
  itemEls: Element[],
  prefersReduced: boolean,
): void {
  if (prefersReduced) {
    gsap.set([headingEl, ...itemEls], { opacity: 1, y: 0 })
    return
  }

  gsap.fromTo(
    headingEl,
    { opacity: 0, y: 24 },
    {
      opacity: 1,
      y: 0,
      duration: 0.6,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: headingEl,
        start: 'top 85%',
        toggleActions: 'play none none reverse',
      },
    },
  )

  if (itemEls.length === 0) {
    return
  }

  gsap.fromTo(
    itemEls,
    { opacity: 0, y: 32 },
    {
      opacity: 1,
      y: 0,
      duration: 0.5,
      ease: 'power3.out',
      stagger: 0.08,
      scrollTrigger: {
        trigger: itemEls[0],
        start: 'top 80%',
        toggleActions: 'play none none reverse',
      },
    },
  )
}
