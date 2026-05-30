import { useEffect, useRef } from 'react'
export default function Sparkline({ data, color = '#00ffcc', height = 36, label }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas || data.length < 2) return
    const w = canvas.offsetWidth || 300
    const dpr = window.devicePixelRatio || 1
    canvas.width = w * dpr; canvas.height = height * dpr
    const ctx = canvas.getContext('2d')
    ctx.scale(dpr, dpr)
    ctx.clearRect(0, 0, w, height)
    const min = Math.min(...data), max = Math.max(...data)
    const range = max - min || 1
    const pad = 4
    const pts = data.map((v, i) => ({
      x: pad + (i / (data.length - 1)) * (w - pad * 2),
      y: pad + (1 - (v - min) / range) * (height - pad * 2)
    }))
    ctx.beginPath(); ctx.moveTo(pts[0].x, height)
    pts.forEach(p => ctx.lineTo(p.x, p.y))
    ctx.lineTo(pts[pts.length-1].x, height); ctx.closePath()
    ctx.fillStyle = color + '22'; ctx.fill()
    ctx.beginPath(); pts.forEach((p,i) => i===0 ? ctx.moveTo(p.x,p.y) : ctx.lineTo(p.x,p.y))
    ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke()
  }, [data, color, height])
  return (
    <div style={{ marginBottom: 8 }}>
      {label && <div style={{ fontSize:'0.6rem', color:'#5a7a6a', fontFamily:'monospace', marginBottom:2 }}>{label}</div>}
      <canvas ref={ref} style={{ width:'100%', height, display:'block' }} />
    </div>
  )
}
