import { useEffect, useState } from 'react'
import { FaGithub, FaInstagram, FaFacebook } from 'react-icons/fa6'
import Badge from './Badge'

const words = ['Backend Developer', 'Machine Learning', 'Web Developer', 'AI Prompt', 'เก่งขึ้นวันละ 1%', 'ไม่หยุดที่จะเรียนรู้']

function Typing() {
  const [index, setIndex] = useState(0)
  const [text, setText] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const word = words[index]
    const full = !deleting && text === word
    const timer = setTimeout(() => {
      if (full) setDeleting(true)
      else if (deleting && text === '') {
        setDeleting(false)
        setIndex((index + 1) % words.length)
      } else setText(word.slice(0, text.length + (deleting ? -1 : 1)))
    }, full ? 1500 : deleting ? 50 : 100)
    return () => clearTimeout(timer)
  }, [text, deleting, index])

  return <h3 className="typing">{text}|</h3>
}

export default function Home({ badgeRetracted = false }) {
  return (
    <div className="home">
      <Badge retracted={badgeRetracted} />
      <div className="info">
        <h1><span>Welcome to</span><br />My Portfolio</h1>
        <Typing />
        <p>ผมชอบเปลี่ยนไอเดียจากความคิดเรื่อยเปื่อยให้กลายเป็นสิ่งที่ใช้งานได้จริงด้วยโค้ด สนใจทั้งการพัฒนาเว็บพัฒนาแอพและ Machine Learning 
          ทุกโปรเจกต์คือการได้ลองทำในสิ่งที่คิดได้ลองทำในสิ่งใหม่ๆเหมือนได้รังสรรค์เมนูที่ไม่เคยลอง ทั้งการแก้ปัญหา และการทำให้สำเร็จ เพื่อให้ตัวเองเก่งขึ้นวันละนิดในทุกวัน</p>
        <div className="actions">
          <a className="btn" href="#Portfolio">View Projects →</a>
          <a className="btn outline" href="#Contact">Contact Me</a>
        </div>
        <div className="social">
          <small>FIND ME</small>
          <a href="https://github.com/nattapon1123" aria-label="GitHub"><FaGithub /></a>
          <a href="https://www.instagram.com/n.natxxpaz/" aria-label="Instagram"><FaInstagram /></a>
          <a href="https://www.facebook.com/ponthip.sangkeaw" aria-label="Facebook"><FaFacebook /></a>
        </div>
      </div>
    </div>
  )
}
