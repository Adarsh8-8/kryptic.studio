export interface Service {
  id: string
  label: string
  description: string
}

export const services: Service[] = [
  {
    id: 'advertising',
    label: 'Advertising',
    description: 'Full-funnel campaigns from strategy through production — TV, digital, OOH, and social.',
  },
  {
    id: 'film-production',
    label: 'Film Production',
    description: 'Commercial film and branded content, shot and finished to broadcast and streaming standards.',
  },
  {
    id: 'cgi-motion',
    label: 'CGI & Motion',
    description: '3D visualisation, motion graphics, and real-time 3D for product and brand applications.',
  },
  {
    id: 'brand-identity',
    label: 'Brand Identity',
    description: 'Visual identity, art direction, and brand systems designed for premium market positioning.',
  },
]
