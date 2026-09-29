import { forwardRef } from 'react'

interface FeatureCardProps {
  title: string
  description: string
  index: number
}

const FeatureCard = forwardRef<HTMLElement, FeatureCardProps>(function FeatureCard(
  { title, description, index },
  ref,
) {
  return (
    <article ref={ref} className="feature-card" aria-label={`Feature ${index + 1}: ${title}`}>
      <h3 className="feature-card__title">{title}</h3>
      <p className="feature-card__description">{description}</p>
    </article>
  )
})

export default FeatureCard
