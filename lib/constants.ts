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
  totalFrames: 100,
  framesPath: '/frames',
  desktopPath: '/frames',
  mobilePath: '/frames',
  filePrefix: 'ezgif-frame-',
  fileExtension: '.png',
  padLength: 3,
  width: 1920,
  height: 1080,
  aspectRatio: 16 / 9,
  posterDesktop: '/frames/ezgif-frame-001.png',
  cacheLimit: 28,
  chunkSize: 8,
} as const;

export const NAV_LINKS = [
  { label: 'WORK', href: '#work' },
  { label: 'SERVICES', href: '#services' },
  { label: 'ABOUT', href: '#about' },
  { label: 'CONTACT', href: '#contact' },
] as const;
