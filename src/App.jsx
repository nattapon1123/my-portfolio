import Home from './Home'
import About from './About'
import Portfolio from './Portfolio'
import Contact from './Contact'
import { useState } from 'react'
import Loader from './Loader'
import Navbar from './Navbar'

const sections = { Home, About, Portfolio, Contact }

export default function App() {
      const [loading, setLoading] = useState(() => !sessionStorage.getItem('loaded'))
  return (
    <>
              {loading && (
        <Loader onDone={() => {
          sessionStorage.setItem('loaded', 'yes')
          setLoading(false)
        }} />
      )}
            <Navbar names={Object.keys(sections)} />

      {Object.entries(sections).map(([name, Section]) => (
        <section key={name} id={name}>
          <Section />
        </section>
      ))}
    </>
  )
}