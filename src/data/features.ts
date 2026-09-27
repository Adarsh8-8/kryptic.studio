export interface Feature {
  id: string
  title: string
  description: string
}

export const features: Feature[] = [
  {
    id: 'ai-advertising',
    title: 'AI Advertising',
    description: 'Data-informed creative powered by generative AI — campaigns that adapt and perform across every channel.',
  },
  {
    id: 'product-films',
    title: 'Product Films',
    description: 'Cinematic product storytelling from concept to final frame, built for broadcast, digital, and social.',
  },
  {
    id: '3d-cgi',
    title: '3D / CGI',
    description: 'Photo-real 3D visualisation and motion graphics for products, environments, and brand campaigns.',
  },
  {
    id: 'social-campaigns',
    title: 'Social Campaigns',
    description: 'Platform-native creative built for attention — short-form video, motion graphics, and campaign assets.',
  },
  {
    id: 'brand-visuals',
    title: 'Brand Visuals',
    description: 'Visual identity systems, art direction, and brand imagery that establish a distinctive, ownable presence.',
  },
]
