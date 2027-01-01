import { useEffect, useState } from 'react'

export default function Loader({ onDone }) {
  const [percent, setPercent] = useState(0)

  useEffect(() => {
    if (percent === 100) {
      const wait = setTimeout(onDone, 300)
      return () => clearTimeout(wait)
    }
    const timer = setTimeout(() => setPercent(percent + 1), 20)
    return () => clearTimeout(timer)
  }, [percent, onDone])

    return (
    <div className="loader">
      <div className="num">{percent}<span>%</span></div>
      <div className="bar"><div style={{ width: `${percent}%` }} /></div>
      <p>Loading assets...</p>
    </div>
  )
}