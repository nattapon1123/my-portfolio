const skills = ['Python', 'JavaScript', 'HTML', 'CSS', 'C#', 'PHP', 'SQL', 'Node.js', 'Git']

export default function About() {
  return (
    <div className="about">
      <h1>About Me</h1>
      <p>I'm a third-year student interested in coding and machine learning.</p>

      <h2>Education</h2>
      <p>[University] - [Major], Year 3</p>

      <h2>Experience</h2>
      <p>[Your projects or activities]</p>

      <h2>Skills</h2>
      <div className="skills">
        {skills.map((s) => <span key={s}>{s}</span>)}
      </div>
    </div>
  )
}