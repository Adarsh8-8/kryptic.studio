export interface AboutValue {
  id: string
  statement: string
}

export interface AboutData {
  description: string
  values: AboutValue[]
}

export const aboutData: AboutData = {
  description:
    'Kryptic.studio is an independent advertising and creative studio. We produce campaigns, films, and brand visuals for ambitious brands that demand precision and presence.',
  values: [
    { id: 'craft', statement: 'Craft-first — every frame, word, and pixel is intentional.' },
    { id: 'cinematic', statement: 'Cinematic thinking applied to advertising and digital.' },
    { id: 'independent', statement: 'Independent and opinionated — no committees, no compromise.' },
  ],
}
