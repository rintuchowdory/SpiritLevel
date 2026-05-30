export default function ClinoMode({ adjB, adjG, bubbleColor }) {
  const angle = adjB
  const slope = Math.tan(angle * Math.PI / 180) * 100
  const ratio = Math.abs(slope) > 0.1 ? (100/Math.abs(slope)).toFixed(1) : '∞'
  const cx = 140, cy = 150, r = 105
  const clamp = Math.max(-90, Math.min(90, angle))
  const rad = ((clamp - 90) * Math.PI) / 180
  const nx = cx + r * Math.cos(rad), ny = cy + r * Math.sin(rad)
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:12 }}>
      <svg width="280" height="175" viewBox="0 0 280 175">
        <rect width="280" height="175" rx="16" fill="#0d1520"/>
        <path d={`M ${cx-r} ${cy} A ${r} ${r} 0 0 1 ${cx+r} ${cy}`} fill="none" stroke="#1e3028" strokeWidth="18" strokeLinecap="round"/>
        {Math.abs(clamp) > 0.5 && (() => {
          const sweep = clamp >= 0 ? 1 : 0
          const er = ((clamp-90)*Math.PI)/180
          const ex = cx + r*Math.cos(er), ey = cy + r*Math.sin(er)
          const large = Math.abs(clamp) > 90 ? 1 : 0
          return <path d={`M ${cx} ${cy-r} A ${r} ${r} 0 ${large} ${sweep} ${ex} ${ey}`}
            fill="none" stroke={bubbleColor} strokeWidth="18" strokeLinecap="round" opacity="0.6"/>
        })()}
        {[-90,-60,-30,0,30,60,90].map(t => {
          const tr = ((t-90)*Math.PI)/180
          const ix = cx+(r-8)*Math.cos(tr), iy = cy+(r-8)*Math.sin(tr)
          const ox = cx+(r+8)*Math.cos(tr), oy = cy+(r+8)*Math.sin(tr)
          const lx = cx+(r+20)*Math.cos(tr), ly = cy+(r+20)*Math.sin(tr)
          return <g key={t}>
            <line x1={ix} y1={iy} x2={ox} y2={oy} stroke="#2a4a3a" strokeWidth={t%30===0?2:1}/>
            {t%30===0 && <text x={lx} y={ly+4} textAnchor="middle" fill="#5a7a6a" fontSize="9" fontFamily="monospace">{t}°</text>}
          </g>
        })}
        <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={bubbleColor} strokeWidth="3" strokeLinecap="round"/>
        <circle cx={cx} cy={cy} r="6" fill={bubbleColor}/>
        <circle cx={cx} cy={cy} r="3" fill="#0a0f14"/>
      </svg>
      <div style={{ display:'flex', gap:10, flexWrap:'wrap', justifyContent:'center' }}>
        {[
          { label:'DEGREES', val: `${angle.toFixed(1)}°` },
          { label:'SLOPE %', val: `${slope.toFixed(1)}%` },
          { label:'RISE:RUN', val: `1:${ratio}` },
        ].map(c => (
          <div key={c.label} style={{ background:'#0d1520', border:'1px solid #1e3028', borderRadius:12,
            padding:'12px 18px', textAlign:'center', minWidth:80 }}>
            <div style={{ fontFamily:'monospace', fontSize:'1.8rem', color: bubbleColor, lineHeight:1 }}>{c.val}</div>
            <div style={{ fontFamily:'monospace', fontSize:'0.65rem', color:'#5a7a6a', marginTop:4 }}>{c.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
