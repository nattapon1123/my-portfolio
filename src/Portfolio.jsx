import { useEffect, useState } from 'react'
import useProximityGlow from './useProximityGlow'
import { TbAward, TbCode, TbCpu, TbDatabase, TbTrophy } from 'react-icons/tb'
import {
  SiCss,
  SiGit,
  SiHtml5,
  SiJavascript,
  SiNodedotjs,
  SiPhp,
  SiPython,
  SiReact,
} from 'react-icons/si'

const make = (items) =>
  items.map(([id, title, desc, image]) => ({ id, title, desc, image }))

const data = {
  Projects: make([
    ['p1', 'Project 1', 'รายละเอียดสั้นๆ ของงานนี้', 'p1.jpg'],
    ['p2', 'Project 2', 'รายละเอียดสั้นๆ ของงานนี้', 'p2.jpg'],
    ['p3', 'Project 3', 'รายละเอียดสั้นๆ ของงานนี้', 'p3.jpeg'],
  ]),
  Certificates: make([
    ['c1', 'Certificate 1', 'รายละเอียดสั้นๆ ของใบรับรองนี้', 'c1.jpg'],
    ['c2', 'Certificate 2', 'รายละเอียดสั้นๆ ของใบรับรองนี้', 'c2.jpg'],
    ['c3', 'Certificate 3', 'รายละเอียดสั้นๆ ของใบรับรองนี้', 'c3.jpeg'],
  ]),
  Achievements: make([
    ['a1', 'Achievement 1', 'รายละเอียดสั้นๆ ของรางวัลนี้', 'a1.jpg'],
    ['a2', 'Achievement 2', 'รายละเอียดสั้นๆ ของรางวัลนี้', 'a2.jpg'],
    ['a3', 'Achievement 3', 'รายละเอียดสั้นๆ ของรางวัลนี้', 'a3.jpeg'],
  ]),
  'Tech Stack': ['Python', 'JavaScript', 'HTML', 'CSS', 'React', 'Node.js', 'C#', 'PHP', 'SQL', 'Git'],
}
const stackIcons = {
  Python: [SiPython, '#3776ab'],
  JavaScript: [SiJavascript, '#f7df1e'],
  HTML: [SiHtml5, '#e34f26'],
  CSS: [SiCss, '#1572b6'],
  React: [SiReact, '#61dafb'],
  'Node.js': [SiNodedotjs, '#5fa04e'],
  'C#': [TbCode, '#9b4f96'],
  PHP: [SiPhp, '#777bb4'],
  SQL: [TbDatabase, '#56b6c2'],
  Git: [SiGit, '#f05032'],
}
const tabIcons = { Projects: TbCode, Certificates: TbAward, Achievements: TbTrophy, 'Tech Stack': TbCpu }
const tabOf = { p: 'Projects', c: 'Certificates', a: 'Achievements' }
const img = (file) => `${import.meta.env.BASE_URL}${file}`

export default function Portfolio() {
  const [tab, setTab] = useState('Projects')
  const [animationRun, setAnimationRun] = useState(0)
  const [focus, setFocus] = useState('')
  const [detail, setDetail] = useState(null)
  const glowEvents = useProximityGlow('.portfolio-glow-card')

  useEffect(() => {
    const portfolioSection = document.getElementById('Portfolio')
    if (!portfolioSection) return undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setAnimationRun((run) => run + 1)
      },
      { threshold: 0.1 },
    )
    observer.observe(portfolioSection)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const show = (e) => {
      const destination = e.detail
      const destinationTab = tabOf[destination[0]] || (data[destination] ? destination : '')
      if (!destinationTab) return

      setTab(destinationTab)
      setAnimationRun((run) => run + 1)
      if (document.getElementById(destination)) {
        setFocus(destination)
      } else {
        setFocus('')
        document.getElementById('Portfolio')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
    window.addEventListener('show-work', show)
    return () => window.removeEventListener('show-work', show)
  }, [])

  useEffect(() => {
    if (!focus) return
    document.getElementById(focus)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    const timer = setTimeout(() => setFocus(''), 2000)
    return () => clearTimeout(timer)
  }, [focus])

  return (
    <div className="portfolio">
      <h1 className="title">Portfolio</h1>
      <div className="tabs">
        {Object.keys(data).map((name) => {
          const Icon = tabIcons[name]
          return (
            <button
              key={name}
              className={name === tab ? 'on' : ''}
              onClick={() => {
                setTab(name)
                setAnimationRun((run) => run + 1)
              }}
            >
              <Icon aria-hidden="true" />
              <span>{name}</span>
            </button>
          )
        })}
      </div>

      {tab === 'Tech Stack' ? (
        <div
          key={`${tab}-${animationRun}`}
          ref={glowEvents.ref}
          className="stack portfolio-tab-content"
          onPointerMove={glowEvents.onPointerMove}
          onPointerLeave={glowEvents.onPointerLeave}
        >
          {data[tab].map((name, index) => {
            const [Icon, color] = stackIcons[name]
            return (
              <div
                className="stack-card portfolio-glow-card"
                key={name}
                style={{
                  '--stack-accent': color,
                  '--card-delay': `${index * 130}ms`,
                  '--glow-color': color,
                  '--bloom-color': `color-mix(in srgb, ${color} 60%, transparent)`,
                  '--bloom-core': `color-mix(in srgb, ${color} 35%, white)`,
                  '--glow-core': `color-mix(in srgb, ${color} 15%, white)`,
                }}
              >
                <div className="stack-card-inner">
                  <Icon aria-hidden="true" />
                  <span>{name}</span>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div
          key={`${tab}-${animationRun}`}
          ref={glowEvents.ref}
          className="grid portfolio-tab-content"
          onPointerMove={glowEvents.onPointerMove}
          onPointerLeave={glowEvents.onPointerLeave}
        >
          {data[tab].map((item, index) => (
            <div
              key={item.id}
              id={item.id}
              className={`card portfolio-glow-card${focus === item.id ? ' flash' : ''}`}
              style={{ '--card-delay': `${index * 130}ms` }}
            >
              <div className="portfolio-work-card-inner">
                <img src={img(item.image)} alt={item.title} />
                <h2>{item.title}</h2>
                <p>{item.desc}</p>
                <button onClick={() => setDetail(item)}>Details →</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {detail && (
        <div className="modal" onClick={() => setDetail(null)}>
          <div onClick={(e) => e.stopPropagation()}>
            <img src={img(detail.image)} alt={detail.title} />
            <h2>{detail.title}</h2>
            <p>{detail.desc}</p>
            <button onClick={() => setDetail(null)}>ปิด</button>
          </div>
        </div>
      )}
    </div>
  )
}