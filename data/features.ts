export interface CinematicFeature {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: string[];
}

export const CINEMATIC_FEATURES: CinematicFeature[] = [
  {
    id: 'ai-advertising',
    index: '01',
    title: 'AI ADVERTISING',
    subtitle: 'Next-Gen Commercials',
    description:
      'Create cinematic advertisements using modern AI production workflows. Blending generative neural pipelines with high-end editorial direction.',
    deliverables: ['Custom Diffusion Pipelines', 'Neural Scene Composition', 'Virtual Production', 'Cinematic Soundscapes'],
  },
  {
    id: 'product-films',
    index: '02',
    title: 'PRODUCT FILMS',
    subtitle: 'Hero Showcase',
    description:
      'Transform physical and digital products into premium cinematic visual stories with hyper-tactile materials, dramatic lighting, and fluid camera choreography.',
    deliverables: ['Hero Keynote Sequences', 'Macro Material Motion', 'Exploded Mechanical Views', 'Dynamic Lighting Studies'],
  },
  {
    id: '3d-cgi',
    index: '03',
    title: '3D / CGI',
    subtitle: 'Spatial Engineering',
    description:
      'Create realistic and stylized 3D visuals for products, campaigns, and interactive brand ecosystems without traditional physical set limitations.',
    deliverables: ['Photoreal CGI Rendering', 'Complex Simulations', 'Architectural Staging', 'Dynamic Asset Libraries'],
  },
  {
    id: 'social-campaigns',
    index: '04',
    title: 'SOCIAL CAMPAIGNS',
    subtitle: 'High-Retention Creative',
    description:
      'Build visually strong campaigns engineered specifically for modern social surfaces — arresting attention in the first three seconds with uncompromising visual polish.',
    deliverables: ['Vertical Native Formats', 'Algorithmic Hook Architecture', 'Multi-variant Rollouts', 'Motion Identity Kits'],
  },
  {
    id: 'brand-visuals',
    index: '05',
    title: 'BRAND VISUALS',
    subtitle: 'Enduring Identity Systems',
    description:
      'Create premium visual systems and art-directed asset suites that strengthen brand identity, elevate perception, and scale cohesively across every touchpoint.',
    deliverables: ['Visual Guidelines', 'Motion Design Systems', 'Campaign Style Guides', 'Global Asset Toolkits'],
  },
];
