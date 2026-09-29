export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  tagline: string;
  description: string;
  capabilities: string[];
}

export const SERVICES_DATA: ServiceItem[] = [
  {
    id: 'ai-advertising',
    number: '01',
    title: 'AI Advertising',
    tagline: 'High-fidelity generative film production',
    description:
      'We combine bleeding-edge neural synthesis with precision film editing to deliver high-concept commercial narratives at unprecedented velocity and scale.',
    capabilities: ['Generative Scene Synthesis', 'AI Character Continuity', 'Hyper-stylized Art Direction', 'Rapid Creative Prototyping'],
  },
  {
    id: 'product-films',
    number: '02',
    title: 'Product Films',
    tagline: 'Cinematic brand and hardware reveals',
    description:
      'Turn engineering excellence into visual poetry. We craft deliberate, tactile launch films with dramatic lighting, rhythmic pacing, and meticulous sound design.',
    capabilities: ['Hero Launch Films', 'Macro Cinematography', 'Precision Lighting Rigs', 'Product Narrative Direction'],
  },
  {
    id: '3d-cgi',
    number: '03',
    title: '3D / CGI',
    tagline: 'Hyper-detailed spatial rendering',
    description:
      'Unconstrained by reality. We build photorealistic worlds, procedural simulations, and stylized 3D imagery that elevate the visual stature of your brand.',
    capabilities: ['Photoreal 3D Rendering', 'Fluid & Particle Dynamics', 'Hard-Surface Engineering', 'Abstract Motion Studies'],
  },
  {
    id: 'social-campaigns',
    number: '04',
    title: 'Social Campaigns',
    tagline: 'Culture-defining visual hooks',
    description:
      'Motion engineered for speed and retention. We design high-impact social-first video campaigns that stop thumbs without compromising on luxury aesthetics.',
    capabilities: ['Vertical 9:16 Video Production', 'High-Retention Hook Design', 'Paid Media Asset Suites', 'Platform-Optimized Grading'],
  },
  {
    id: 'brand-visuals',
    number: '05',
    title: 'Brand Visuals',
    tagline: 'Cohesive visual identity universes',
    description:
      'Develop comprehensive, art-directed visual languages that anchor your brand across digital touchpoints, billboards, and flagship brand experiences.',
    capabilities: ['Brand Motion Guidelines', 'Visual Identity Architecture', 'Key Visual Art Direction', 'Multi-channel Asset Kits'],
  },
  {
    id: 'creative-direction',
    number: '06',
    title: 'Creative Direction',
    tagline: 'End-to-end vision and execution strategy',
    description:
      'From foundational concept to final master delivery, we establish the aesthetic tone, narrative strategy, and visual standards for ambitious brands.',
    capabilities: ['Treatment & Concepting', 'Editorial Strategy', 'Production Supervision', 'Color & Sound Mastering'],
  },
];
