const DIRS = ['N','NE','E','SE','S','SW','W','NW']
const CARDS = ['N','E','S','W']
function getDir(d) { return DIRS[Math.round(d/45)%8] }
export default function CompassMode({ alpha, adjB, adjG }) {
  const heading = ((360 - alpha) % 360)
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:12 }}>
      <svg width="260" height="260" viewBox="0 0 280 280">
        <circle cx="140" cy="140" r="138" fill="#0d1520" stroke="#1e3028" strokeWidth="1"/>
        <g transform={`rotate(${-heading}, 140, 140)`}>
          {Array.from({length:72},(_,i)=>i*5).map(deg => {
            const isC = deg%90===0, is10=deg%10===0
            const r1=isC?95:is10?100:105, r2=112
            const rd=(deg-90)*Math.PI/180
            return <line key={deg} x1={140+r1*Math.cos(rd)} y1={140+r1*Math.sin(rd)}
              x2={140+r2*Math.cos(rd)} y2={140+r2*Math.sin(rd)}
              stroke={isC?'#00ffcc':'#2a4a3a'} strokeWidth={isC?2:1}/>
          })}
          {CARDS.map((c,i) => {
            const rd=(i*90-90)*Math.PI/180
            return <text key={c} x={140+75*Math.cos(rd)} y={140+75*Math.sin(rd)+5}
              textAnchor="middle" fill={c==='N'?'#ff5252':'#00ffcc'}
              fontSize={c==='N'?20:14} fontFamily="monospace" fontWeight="bold">{c}</text>
          })}
          <polygon points="140,28 134,140 140,120 146,140" fill="#ff5252" opacity="0.9"/>
          <polygon points="140,252 134,140 140,158 146,140" fill="#2a4a3a" opacity="0.7"/>
        </g>
        <circle cx="140" cy="140" r="14" fill="#0a0f14" stroke="#1e3028"/>
        <circle cx="140" cy="140" r="5" fill="#00ffcc"/>
      </svg>
      <div style={{ textAlign:'center', fontFamily:'monospace' }}>
        <div style={{ fontSize:'2.2rem', color:'#00ffcc', lineHeight:1 }}>{heading.toFixed(0)}°</div>
        <div style={{ fontSize:'1rem', color:'#ffd740', marginTop:4 }}>{getDir(heading)}</div>
        <div style={{ fontSize:'0.65rem', color:'#5a7a6a', marginTop:6 }}>
          X: {adjG.toFixed(1)}° | Y: {adjB.toFixed(1)}°
        </div>
        <div style={{ fontSize:'0.62rem', color:'#3a5a4a', marginTop:3 }}>⚠ Requires device magnetometer</div>
      </div>
    </div>
  )
}
