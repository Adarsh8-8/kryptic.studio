export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  specId: string;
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
    id: 'monolith-study',
    title: 'Monolith / Hardware Study',
    category: 'Product Film Direction',
    specId: 'STUDY 01',
    format: 'Cinematic Film & AI Workflow',
    description:
      'An exploratory film study in obsidian, brushed metal, and controlled light. Demonstrating macro camera choreography and microscopic surface detail.',
    aspect: 'wide',
    featured: true,
    accentColor: '#9353d3',
    gradient: 'linear-gradient(135deg, #181126 0%, #0d0b14 100%)',
    image: '/images/hero.png',
  },
  {
    id: 'aerodynamics-study',
    title: 'Aerodynamics & Surface Motion',
    category: '3D / CGI & AI Production',
    specId: 'STUDY 02',
    format: 'CGI Motion Study & Visuals',
    description:
      'Computational fluid motion and neural lighting passes exploring high-speed surface tension, volume, and sculptural aerodynamics.',
    aspect: 'tall',
    accentColor: '#a855f7',
    gradient: 'linear-gradient(135deg, #140e24 0%, #09080e 100%)',
  },
  {
    id: 'waveform-study',
    title: 'Acoustic Waveform Architecture',
    category: 'Brand Visual System',
    specId: 'STUDY 03',
    format: 'Motion Identity & Social Formats',
    description:
      'Translating sonic frequency into procedural visual motion across high-retention digital surfaces and physical brand staging.',
    aspect: 'landscape',
    accentColor: '#8b5cf6',
    gradient: 'linear-gradient(135deg, #161220 0%, #0c0a12 100%)',
  },
  {
    id: 'macro-study',
    title: 'Crystalline Macro Direction',
    category: 'Tactile Commercial Direction',
    specId: 'STUDY 04',
    format: 'Social Campaign & 9:16 Formats',
    description:
      'High-definition tactile cinematography exploring raw crystalline minerals, liquid viscosity, and dramatic key lighting.',
    aspect: 'landscape',
    accentColor: '#c084fc',
    gradient: 'linear-gradient(135deg, #1f1432 0%, #0e0a16 100%)',
  },
];
