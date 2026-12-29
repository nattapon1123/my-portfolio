import Home from './Home'
import About from './About'
import Projects from './Projects'
import Contact from './Contact'

const sections = { Home, About, Projects, Contact }

export default function App() {
  return (
    <>
      <nav>
        {Object.keys(sections).map((name) => (
          <a key={name} href={`#${name}`}>{name}</a>
        ))}
      </nav>

      {Object.entries(sections).map(([name, Section]) => (
        <section key={name} id={name}>
          <Section />
        </section>
      ))}
    </>
  )
}