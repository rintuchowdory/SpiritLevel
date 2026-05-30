export default function PlumbMode({ adjG, bubbleColor }) {
  const clamp = Math.max(-45, Math.min(45, adjG))
  const lx = 140 + Math.sin((clamp * Math.PI) / 180) * 180
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:12 }}>
      <svg width="280" height="300" viewBox="0 0 280 310">
        <rect width="280" height="310" rx="16" fill="#0d1520"/>
        <line x1="140" y1="20" x2="140" y2="290" stroke="#1e3028" strokeWidth="1" strokeDasharray="6 6"/>
        {[-30,-20,-10,10,20,30].map(a => {
          const ex = 140 + Math.sin((a * Math.PI)/180) * 180
          return <g key={a}>
            <line x1="140" y1="20" x2={ex} y2="285" stroke="#1e3028" strokeWidth="0.5"/>
            <text x={ex} y="302" textAnchor="middle" fill="#5a7a6a" fontSize="9" fontFamily="monospace">{a}°</text>
          </g>
        })}
        <line x1="140" y1="20" x2={lx} y2="285" stroke={bubbleColor} strokeWidth="2.5"/>
        <circle cx={lx} cy="285" r="13" fill={bubbleColor} opacity="0.9"/>
        <circle cx={lx-4} cy="278" r="4" fill="white" opacity="0.2"/>
        <circle cx="140" cy="20" r="5" fill="#1e3028" stroke={bubbleColor} strokeWidth="1"/>
        <text x="140" y="158" textAnchor="middle" fill={bubbleColor} fontSize="26" fontFamily="monospace">{adjG.toFixed(1)}°</text>
        <text x="140" y="175" textAnchor="middle" fill="#5a7a6a" fontSize="10" fontFamily="monospace">
          {Math.abs(adjG) < 1.5 ? 'PLUMB' : 'OFF PLUMB'}
        </text>
      </svg>
      <div style={{ fontFamily:'monospace', fontSize:'0.72rem', color:'#5a7a6a' }}>
        Deviation: <span style={{ color: bubbleColor }}>{(Math.tan(Math.abs(adjG)*Math.PI/180)*1000).toFixed(1)} mm/m</span>
      </div>
    </div>
  )
}
