import { useEffect, useState } from 'react'

export default function Navbar({ names, badgeRetracted, onToggleBadge }) {
  const [active, setActive] = useState(names[0])

  useEffect(() => {
    const sections = names
      .map((name) => document.getElementById(name))
      .filter(Boolean)
    let frame = 0

    const updateActive = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const marker = window.innerHeight / 2
        const section = sections.find((item) => {
          const bounds = item.getBoundingClientRect()
          return bounds.top <= marker && bounds.bottom > marker
        })
        if (section) setActive((current) => current === section.id ? current : section.id)
      })
    }

    window.addEventListener('scroll', updateActive, { passive: true })
    window.addEventListener('resize', updateActive)
    updateActive()
    return () => {
      window.removeEventListener('scroll', updateActive)
      window.removeEventListener('resize', updateActive)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <header className="navbar-shell">
      <nav aria-label="Main navigation">
        <span className="pill" style={{ transform: `translateX(${names.indexOf(active) * 100}%)` }} />
        {names.map((name) => (
          <a key={name} href={`#${name}`}>{name}</a>
        ))}
      </nav>
      <button
        type="button"
        className="badge-toggle-btn"
        aria-pressed={badgeRetracted}
        onClick={onToggleBadge}
      >
        {badgeRetracted ? 'โชว์บัตร' : 'เก็บบัตร'}
      </button>
    </header>
  )
}
