const projects = [
  {
    title: "Project 1",
    desc: "Short description",
    link: "https://github.com/",
  },
  {
    title: "Project 2",
    desc: "Short description",
    link: "https://github.com/",
  },
  {
    title: "Project 3",
    desc: "Short description",
    link: "https://github.com/",
  },
];

export default function Projects() {
  return (
    <div className="projects">
      <h1>Projects</h1>
      <div className="cards">
        {projects.map((p) => (
          <div
            className="card"
            key={p.title}
            id={`p${projects.indexOf(p) + 1}`}
          >
            <h2>{p.title}</h2>
            <p>{p.desc}</p>
            <a className="btn" href={p.link} target="_blank" rel="noreferrer">
              GitHub
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
