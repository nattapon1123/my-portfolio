import History from './History'
import Folders from './Folders'
import Music from './Music'

export default function About() {
  const move = (e) => {
    const box = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--x', `${e.clientX - box.left}px`)
    e.currentTarget.style.setProperty('--y', `${e.clientY - box.top}px`)
    e.currentTarget.style.setProperty('--r', '70px')
  }
  const hide = (e) => e.currentTarget.style.setProperty('--r', '-50px')

  return (
    <div className="about-me">
      <h1 className="title">About Me</h1>
      <div className="about-row">
        <div className="reveal" onPointerMove={move} onPointerDown={move}
          onPointerLeave={hide} onPointerCancel={hide}>
          <img className="base" src={`${import.meta.env.BASE_URL}me1.png`} alt="Nattapon" />
          <img className="hidden" src={`${import.meta.env.BASE_URL}me2.png`} alt="" />
        </div>
        <div className="about-text">
          <h2>Hi, I'm<br /><span>Nattapon Saengkhiao</span></h2>
          <p>ผมเป็นนักศึกษา ที่สนใจด้าน<b>การเขียนโปรแกรมการทำเว็บแอพและการสร้างระบบต่างๆ</b> ชอบลองสร้างสิ่งใหม่ๆ ตั้งแต่เว็บไซต์ไปจนถึงโมเดลที่เรียนรู้จากข้อมูล เวลาเจอปัญหาผมชอบแกะทีละส่วนและใช้เครื่องมือ AI ในการช่วยเพื่อลดเวลาและ
             และตามทันในเทคโนโลยีในยุคปัจจุบัน แล้วแก้ให้ใช้งานได้จริง เพื่อให้งานเป็นไปตามที่ต้องการไม่ว่าจะเครื่องมือไหนล้วนแต่มีประโยชน์</p>
          <p>ตอนนี้กำลังฝึกฝีมือด้วย Python และเทคโนโลยีหรือเครื่องมือต่างๆร่วมไปถึง AI เป้าหมายคือสร้างงานที่ใช้ง่าย มีประโยชน์ และพัฒนาตัวเองไปเรื่อยๆ ดั่งคำที่ว่า "จงพัฒนาตัวเองให้ได้วันละ 1%"</p>
          <a className="btn" href="#Portfolio">View Projects →</a>
        </div>
      </div>
      <History />
      <Folders />
      <Music />
    </div>
  )
}