export const SITE_CONFIG = {
  name: 'KRYPTIC.STUDIO',
  tagline: 'Advertising Built for the Modern World',
  description:
    'A high-end creative and production studio engineering cinematic advertisements, AI-powered visuals, product films, and culture-defining commercial campaigns.',
  url: 'https://kryptic.studio',
  contactEmail: 'contact@kryptic.studio',
  socials: {
    instagram: 'https://www.instagram.com/krypticstudio.co/?utm_source=ig_web_button_share_sheet',
    twitter: 'https://x.com/KrypticStudio1?s=20',
    linkedin: 'https://linkedin.com/company/krypticstudio',
    vimeo: 'https://vimeo.com/krypticstudio',
  },
} as const;

export const CANVAS_CONFIG = {
  totalFrames: 262,
  framesPath: '/frames',
  desktopPath: '/frames',
  mobilePath: '/frames',
  filePrefix: 'ezgif-frame-',
  fileExtension: '.webp',
  padLength: 3,
  width: 1920,
  height: 1080,
  aspectRatio: 16 / 9,
  posterDesktop: '/frames/ezgif-frame-001.webp',
  cacheLimit: 48,
  chunkSize: 12,
} as const;

export const NAV_LINKS = [
  { label: 'WORK', href: '#experience' },
  { label: 'SERVICES', href: '#services' },
  { label: 'PROCESS', href: '#process' },
  { label: 'ABOUT', href: '#about' },
  { label: 'CONTACT', href: '#contact' },
] as const;
