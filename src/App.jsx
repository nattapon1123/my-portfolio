const sections = ['Home', 'About', 'Projects', 'Contact']

export default function App() {
  return (
    <>
      <nav>
        {sections.map((name) => (
          <a key={name} href={`#${name}`}>{name}</a>
        ))}
      </nav>

      {sections.map((name) => (
        <section key={name} id={name}>
          <h1>{name}</h1>
        </section>
      ))}
    </>
  )
}