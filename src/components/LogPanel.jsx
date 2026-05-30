import { exportCSV } from '../utils'
export default function LogPanel({ logs, onClear, stats, bg }) {
  return (
    <div style={{ marginTop:'1rem', background: bg.panel, borderRadius:12,
      border:'1px solid #1e3028', overflow:'hidden', width:'100%', maxWidth:480 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
        padding:'12px 16px', borderBottom:'1px solid #1e3028' }}>
        <span style={{ fontFamily:'monospace', fontSize:'0.85rem', color:'#00ffcc', letterSpacing:'0.1em' }}>📋 LOG HISTORY</span>
        <div style={{ display:'flex', gap:8 }}>
          <button onClick={() => exportCSV(logs)} disabled={!logs.length}
            style={{ padding:'4px 10px', background:'#0d1520', border:'1px solid #1e3028',
              borderRadius:6, color:'#e0ffe0', fontFamily:'monospace', fontSize:'0.68rem', cursor:'pointer' }}>
            ⬇ CSV
          </button>
          <button onClick={onClear} disabled={!logs.length}
            style={{ padding:'4px 10px', background:'#0d1520', border:'1px solid #1e3028',
              borderRadius:6, color:'#e0ffe0', fontFamily:'monospace', fontSize:'0.68rem', cursor:'pointer' }}>
            🗑 Clear
          </button>
        </div>
      </div>
      <div style={{ padding:'8px 16px', display:'flex', gap:16, fontSize:'0.68rem',
        fontFamily:'monospace', color:'#5a7a6a', borderBottom:'1px solid #1e3028', flexWrap:'wrap' }}>
        <span>Entries: <b style={{color:'#00ffcc'}}>{logs.length}</b></span>
        <span>Max tilt: <b style={{color:'#00ffcc'}}>{stats.maxTilt.toFixed(1)}°</b></span>
        <span>Time level: <b style={{color:'#00ffcc'}}>{Math.round(stats.timeLevelMs/1000)}s</b></span>
      </div>
      <div style={{ maxHeight:260, overflowY:'auto', padding:'0 16px' }}>
        {logs.length === 0
          ? <div style={{ color:'#5a7a6a', fontFamily:'monospace', fontSize:'0.75rem', padding:'24px 0', textAlign:'center' }}>
              No entries. Tap 📌 Log to record a reading.
            </div>
          : logs.map(l => (
            <div key={l.id} style={{ borderBottom:'1px solid #1e3028', padding:'8px 0', fontFamily:'monospace', fontSize:'0.68rem' }}>
              <div style={{ display:'flex', justifyContent:'space-between', color:'#5a7a6a', marginBottom:3 }}>
                <span>{new Date(l.time).toLocaleTimeString()}</span>
                <span>{l.mode?.toUpperCase()}</span>
              </div>
              <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
                <span>X: {l.tiltX}°</span><span>Y: {l.tiltY}°</span>
                {l.isLevel && <span style={{color:'#00ffcc'}}>✦ LEVEL</span>}
              </div>
            </div>
          ))
        }
      </div>
    </div>
  )
}
