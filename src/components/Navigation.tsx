import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useLenisContext } from '../context/LenisContext'

const navigationItems = [
  { id: 'services', label: 'Services' },
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
]

export default function Navigation() {
  const lenis = useLenisContext()
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const firstMobileLinkRef = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 60)

    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollState)
  }, [])

  useEffect(() => {
    if (isMobileMenuOpen) {
      firstMobileLinkRef.current?.focus()
    }
  }, [isMobileMenuOpen])

  const scrollToSection = (id: string) => {
    const section = document.getElementById(id)

    if (!section) {
      return
    }

    if (lenis) {
      lenis.scrollTo(section, { offset: 0 })
      return
    }

    section.scrollIntoView({ behavior: 'smooth' })
  }

  const handleNavClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault()

    if (isMobileMenuOpen) {
      setIsMobileMenuOpen(false)
      window.setTimeout(() => scrollToSection(id), 0)
      return
    }

    scrollToSection(id)
  }

  return (
    <header className="nav" data-scrolled={String(isScrolled)}>
      <span className="nav__logo">Kryptic.studio</span>

      <nav className="nav__links" aria-label="Primary navigation">
        {navigationItems.map((item) => (
          <a key={item.id} href={`#${item.id}`} onClick={(event) => handleNavClick(event, item.id)}>
            {item.label}
          </a>
        ))}
      </nav>

      <button
        ref={toggleRef}
        type="button"
        className="nav__toggle"
        aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={isMobileMenuOpen}
        aria-controls="mobile-navigation"
        onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
      >
        <span aria-hidden="true">{isMobileMenuOpen ? 'Close' : 'Menu'}</span>
      </button>

      <div
        id="mobile-navigation"
        className={isMobileMenuOpen ? 'nav__mobile-menu nav__mobile-menu--open' : 'nav__mobile-menu'}
      >
        <nav aria-label="Mobile navigation">
          {navigationItems.map((item, index) => (
            <a
              key={item.id}
              ref={index === 0 ? firstMobileLinkRef : undefined}
              href={`#${item.id}`}
              onClick={(event) => handleNavClick(event, item.id)}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}
