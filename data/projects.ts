export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  year: string;
  format: string;
  description: string;
  aspect: 'landscape' | 'wide' | 'tall';
  featured?: boolean;
  accentColor?: string;
  gradient?: string;
  image?: string;
}

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'chronos-monolith',
    title: 'Chronos Monolith',
    category: 'Cinematic Product Film',
    year: '2025',
    format: '4K Commercial / AI Integration',
    description:
      'A study in obsidian, brushed titanium, and controlled light. A multi-channel launch campaign highlighting microscopic precision engineering.',
    aspect: 'wide',
    featured: true,
    accentColor: '#9353d3',
    gradient: 'linear-gradient(135deg, #181126 0%, #0d0b14 100%)',
    image: '/images/hero.png',
  },
  {
    id: 'aether-speculative',
    title: 'Aether Automotive',
    category: '3D / CGI & AI Production',
    year: '2025',
    format: 'Concept Film & Brand Visuals',
    description:
      'Speculative aerodynamics visualized through computational fluid dynamics and custom diffusion-assisted lighting passes.',
    aspect: 'tall',
    accentColor: '#a855f7',
    gradient: 'linear-gradient(135deg, #140e24 0%, #09080e 100%)',
  },
  {
    id: 'lumina-sound',
    title: 'Lumina Acoustic Lab',
    category: 'Brand Visual System',
    year: '2024',
    format: 'Motion Identity & Social Suite',
    description:
      'Translating acoustic resonance into procedural visual waveforms across digital platforms and physical gallery installations.',
    aspect: 'landscape',
    accentColor: '#8b5cf6',
    gradient: 'linear-gradient(135deg, #161220 0%, #0c0a12 100%)',
  },
  {
    id: 'strata-orbital',
    title: 'Strata Fragrance',
    category: 'Commercial Direction',
    year: '2024',
    format: 'Social Campaign & 9:16 Cuts',
    description:
      'High-speed tactile macro cinematography exploring raw crystalline minerals, distilled botanicals, and liquid tension.',
    aspect: 'landscape',
    accentColor: '#c084fc',
    gradient: 'linear-gradient(135deg, #1f1432 0%, #0e0a16 100%)',
  },
];
