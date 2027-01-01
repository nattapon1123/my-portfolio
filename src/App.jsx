import Home from './Home'
import About from './About'
import Portfolio from './Portfolio'
import Contact from './Contact'
import { useState } from 'react'
import Loader from './Loader'
import Navbar from './Navbar'
import Starfield from './Starfield'

const sections = { Home, About, Portfolio, Contact }

export default function App() {
  const [loading, setLoading] = useState(() => !sessionStorage.getItem('loaded'))
  const [badgeRetracted, setBadgeRetracted] = useState(false)

  return (
    <>
      <Starfield />
      {loading && (
        <Loader onDone={() => {
          sessionStorage.setItem('loaded', 'yes')
          setLoading(false)
        }} />
      )}
      <Navbar
        names={Object.keys(sections)}
        badgeRetracted={badgeRetracted}
        onToggleBadge={() => setBadgeRetracted((prev) => !prev)}
      />

      {Object.entries(sections).map(([name, Section]) => (
        <section key={name} id={name}>
          {name === 'Home' ? <Home badgeRetracted={badgeRetracted} /> : <Section />}
        </section>
      ))}
    </>
  )
}
