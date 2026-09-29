export const SITE_CONFIG = {
  name: 'KRYPTIC.STUDIO',
  tagline: 'Advertising Built for the Modern World',
  description:
    'A high-end creative and production studio engineering cinematic advertisements, AI-powered visuals, product films, and culture-defining commercial campaigns.',
  url: 'https://kryptic.studio',
  contactEmail: 'contact@kryptic.studio',
  socials: {
    instagram: 'https://instagram.com/krypticstudio',
    twitter: 'https://x.com/krypticstudio',
    linkedin: 'https://linkedin.com/company/krypticstudio',
    vimeo: 'https://vimeo.com/krypticstudio',
  },
} as const;

export const CANVAS_CONFIG = {
  totalFrames: 120,
  desktopPath: '/frames/desktop',
  mobilePath: '/frames/mobile',
  filePrefix: 'frame-',
  fileExtension: '.webp',
  padLength: 4,
  aspectRatio: 16 / 9,
  mobileAspectRatio: 9 / 16,
  posterDesktop: '/images/hero.png',
  posterMobile: '/images/hero.png',
  cacheLimit: 80,
  chunkSize: 12,
} as const;

export const NAV_LINKS = [
  { label: 'WORK', href: '#work' },
  { label: 'SERVICES', href: '#services' },
  { label: 'ABOUT', href: '#about' },
  { label: 'CONTACT', href: '#contact' },
] as const;
