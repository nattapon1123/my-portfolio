import { useState } from 'react'

const folders = [
  {
    name: 'Projects',
    files: [
      { id: 'p1', image: 'p1.jpg' },
      { id: 'p2', image: 'p2.jpg' },
      { id: 'p3', image: 'p3.jpeg' },
    ],
  },
  {
    name: 'Certificates',
    files: [
      { id: 'c1', image: 'c1.jpg' },
      { id: 'c2', image: 'c2.jpg' },
      { id: 'c3', image: 'c3.jpeg' },
    ],
  },
  {
    name: 'Achievements',
    files: [
      { id: 'a1', image: 'a1.jpg' },
      { id: 'a2', image: 'a2.jpg' },
      { id: 'a3', image: 'a3.jpeg' },
    ],
  },
]

const backOutline = 'M1 48V23C1 13 9 5 20 5H108C120 5 126 9 132 19C136 26 140 28 150 28H280C291 28 299 36 299 48V220C299 231 291 239 280 239H20C9 239 1 231 1 220V48Z'
const frontOutline = 'M1 110V85C1 75 9 67 20 67H108C120 67 126 71 132 81C136 88 140 90 150 90H280C291 90 299 98 299 110V220C299 231 291 239 280 239H20C9 239 1 231 1 220V110Z'

function goTo(id) {
  window.dispatchEvent(new CustomEvent('show-work', { detail: id }))
}

function trackPointer(e) {
  const bounds = e.currentTarget.getBoundingClientRect()
  const x = (e.clientX - bounds.left) / bounds.width
  const y = (e.clientY - bounds.top) / bounds.height
  e.currentTarget.style.setProperty('--x', `${e.clientX - bounds.left}px`)
  e.currentTarget.style.setProperty('--y', `${e.clientY - bounds.top}px`)
  e.currentTarget.style.setProperty('--tilt-x', `${(x - 0.5) * 10}deg`)
  e.currentTarget.style.setProperty('--tilt-y', `${(0.5 - y) * 10}deg`)
}

function resetPointer(e) {
  e.currentTarget.style.setProperty('--x', '50%')
  e.currentTarget.style.setProperty('--y', '50%')
  e.currentTarget.style.setProperty('--tilt-x', '0deg')
  e.currentTarget.style.setProperty('--tilt-y', '0deg')
}

export default function Folders() {
  const [open, setOpen] = useState('')
  const [menu, setMenu] = useState('')

  return (
    <div className="folders">
      {folders.map(({ name, files }) => {
        const isOpen = open === name
        const toggle = () => {
          setOpen(isOpen ? '' : name)
          setMenu('')
        }
        return (
          <div key={name} className={isOpen ? 'folder open' : 'folder'}
            onPointerMove={trackPointer} onPointerLeave={resetPointer}>
            <div className="back">
              <svg className="folder-rim back-rim" viewBox="0 0 300 240" preserveAspectRatio="none" aria-hidden="true">
                <path d={backOutline} />
              </svg>
            </div>
            {files.map(({ id, image }, i) => (
              <button key={id} className="file"
                style={{ '--i': i, '--o': i - (files.length - 1) / 2 }}
                onClick={() => (isOpen ? goTo(id) : toggle())}>
                <img src={`${import.meta.env.BASE_URL}${image}`} alt={id} />
              </button>
            ))}
            <button className="front" onClick={toggle}>
              <svg className="folder-rim front-rim" viewBox="0 0 300 240" preserveAspectRatio="none" aria-hidden="true">
                <path d={frontOutline} />
              </svg>
              <b>{files.length}</b>
              <span>{name}</span>
            </button>
            <button
              type="button"
              className="folder-menu-button"
              aria-label={`${name} folder options`}
              aria-haspopup="menu"
              aria-expanded={menu === name}
              onClick={() => setMenu(menu === name ? '' : name)}
            >
              •••
            </button>
            {menu === name && (
              <div className="folder-menu" role="menu" aria-label={`${name} folder options`}>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(name)
                    setMenu('')
                  }}
                >
                  เปิดโฟลเดอร์
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen('')
                    setMenu('')
                    goTo('Projects')
                  }}
                >
                  ไปที่หน้า Projects
                </button>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}