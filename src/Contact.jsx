import { useState } from 'react'
import { FaGithub, FaInstagram, FaTiktok } from 'react-icons/fa6'

const KEY = '3a5010a5-e8cc-4d95-9e8e-94d31f1e18bd'

const socials = [
  {
    id: 'instagram',
    name: 'Instagram',
    handle: '@your_instagram',
    url: 'https://instagram.com/',
    Icon: FaInstagram,
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    handle: '@your_tiktok',
    url: 'https://tiktok.com/',
    Icon: FaTiktok,
  },
  {
    id: 'github',
    name: 'GitHub',
    handle: '@your_github',
    url: 'https://github.com/',
    Icon: FaGithub,
  },
]

// ไอคอน SVG ขนาดเล็กสำหรับ UI (ไม่ต้องติดตั้งไลบรารีเพิ่ม)
const Icons = {
  User: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20c0-3.8 3.1-6 7-6s7 2.2 7 6" />
    </svg>
  ),
  Mail: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </svg>
  ),
  Message: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15a2.5 2.5 0 0 1-2.5 2.5H8l-4 3.5V6.5A2.5 2.5 0 0 1 6.5 4h12A2.5 2.5 0 0 1 21 6.5z" />
    </svg>
  ),
  Send: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 2 11 13" />
      <path d="M22 2 15 22l-4-9-9-4Z" />
    </svg>
  ),
  ArrowUpRight: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17 17 7" />
      <path d="M9 7h8v8" />
    </svg>
  ),
  Cap: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 10 12 5l10 5-10 5-10-5Z" />
      <path d="M6 12v4.5c0 1.7 2.7 3 6 3s6-1.3 6-3V12" />
    </svg>
  ),
  Briefcase: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="7" width="18" height="13" rx="2.5" />
      <path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7" />
      <path d="M3 12.5h18" />
    </svg>
  ),
  Download: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M4 19.5h16" />
    </svg>
  ),
}

export default function Contact() {
  const [status, setStatus] = useState('')

  const send = async (e) => {
    e.preventDefault()
    const form = e.target
    const body = new FormData(form)
    body.append('access_key', KEY)
    setStatus('กำลังส่ง...')
    try {
      const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body })
      const result = await res.json()
      if (!result.success) throw new Error()
      form.reset()
      setStatus('ส่งเรียบร้อยครับ ✅')
    } catch {
      setStatus('ส่งไม่สำเร็จ ลองใหม่อีกครั้ง')
    }
  }

  const statusType = status.includes('✅')
    ? 'is-success'
    : status.includes('ไม่สำเร็จ')
      ? 'is-error'
      : 'is-loading'

  return (
    <div className="contact">
      <h1 className="title">ติดต่อฉัน</h1>

      <div className="contact-grid">
        {/* ฝั่งซ้าย: ฟอร์มติดต่อ + โซเชียล */}
        <div className="box">
          <div className="box-head">
            <h2>ติดต่อ</h2>
            <p className="subtitle">มีคำถามหรือไอเดียที่น่าสนใจไหม? ผมยินดีรับฟังทุกความคิดเห็น!</p>
          </div>

          <form onSubmit={send} className="contact-form">
            <label className="field">
              <span className="field-label">ชื่อ</span>
              <div className="field-wrap">
                <span className="field-icon"><Icons.User /></span>
                <input name="name" placeholder="ชื่อของคุณ" required />
              </div>
            </label>

            <label className="field">
              <span className="field-label">อีเมล</span>
              <div className="field-wrap">
                <span className="field-icon"><Icons.Mail /></span>
                <input name="email" type="email" placeholder="อีเมลของคุณ" required />
              </div>
            </label>

            <label className="field">
              <span className="field-label">ข้อความ</span>
              <div className="field-wrap is-textarea">
                <span className="field-icon"><Icons.Message /></span>
                <textarea name="message" placeholder="ข้อความของคุณ" rows="5" required />
              </div>
            </label>

            <button className="btn" type="submit">
              <Icons.Send />
              <span>ส่งข้อความ</span>
            </button>

            {status && <p className={`form-status ${statusType}`}>{status}</p>}
          </form>

          <div className="divider" />

          <h3 className="social-heading">หาฉันให้เจอ</h3>
          <div className="social-list">
            {socials.map(({ id, name, handle, url, Icon }) => (
              <a className="link" key={name} href={url} target="_blank" rel="noreferrer">
                <span className={`social-badge ${id}`}>
                  <Icon />
                </span>
                <span className="social-meta">
                  <span className="social-name">{name}</span>
                  <span className="social-handle">{handle}</span>
                </span>
                <span className="social-arrow">
                  <Icons.ArrowUpRight />
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* ฝั่งขวา: ข้อมูลของฉัน */}
        <div className="box info-box">
          <div className="panel-header">
            <span className="panel-icon">
              <Icons.User />
            </span>
            <h2 className="panel-title">ข้อมูลของฉัน</h2>
          </div>

          <div className="info-list">
            <div className="info-item">
              <span className="info-icon"><Icons.Mail /></span>
              <div className="info-text">
                <span className="info-label">อีเมล</span>
                <a className="info-value info-mail" href="mailto:you@example.com">you@example.com</a>
              </div>
            </div>

            <div className="info-item">
              <span className="info-icon"><Icons.Cap /></span>
              <div className="info-text">
                <span className="info-label">การศึกษา</span>
                <p className="info-value">มหาวิทยาลัยขอนแก่น (วิทยาเขตหนองคาย) ปี 3</p>
              </div>
            </div>

            <div className="info-item">
              <span className="info-icon"><Icons.Briefcase /></span>
              <div className="info-text">
                <span className="info-label">ความสนใจ</span>
                <p className="info-value">สนใจงานด้านเขียนโปรแกรมและ Machine Learning</p>
              </div>
            </div>
          </div>

          <a className="btn btn-resume" href={`${import.meta.env.BASE_URL}resume.pdf`} download>
            <Icons.Download />
            <span>ดาวน์โหลด Resume</span>
          </a>
        </div>
      </div>
    </div>
  )
}