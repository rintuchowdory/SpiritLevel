import { useState, useEffect, useRef, useCallback } from 'react'

const THEMES = {
  cyan:   { bubble: '#00ffcc', glow: 'rgba(0,255,204,0.5)', ring: '#00ffcc33' },
  green:  { bubble: '#00ff88', glow: 'rgba(0,255,136,0.5)', ring: '#00ff8833' },
  blue:   { bubble: '#00aaff', glow: 'rgba(0,170,255,0.5)', ring: '#00aaff33' },
  purple: { bubble: '#aa66ff', glow: 'rgba(170,102,255,0.5)', ring: '#aa66ff33' },
  orange: { bubble: '#ff8800', glow: 'rgba(255,136,0,0.5)', ring: '#ff880033' },
}
const BGTHEM = {
  dark:  { bg: '#0a0f14', panel: '#0d1520', text: '#e0ffe0' },
  black: { bg: '#000000', panel: '#0a0a0a', text: '#e0ffe0' },
  light: { bg: '#e8f0e8', panel: '#f0f8f0', text: '#1a2a1a' },
}

export default function SpiritLevel() {
  const [beta, setBeta]   = useState(0)   // front-back tilt
  const [gamma, setGamma] = useState(0)   // left-right tilt
  const [calibBeta, setCalibBeta]   = useState(0)
  const [calibGamma, setCalibGamma] = useState(0)
  const [frozen, setFrozen]   = useState(false)
  const [frozenB, setFrozenB] = useState(0)
  const [frozenG, setFrozenG] = useState(0)
  const [locked, setLocked]   = useState(false)
  const [hasPermission, setHasPermission] = useState(false)
  const [sensorMsg, setSensorMsg] = useState('Waiting...')
  const [colorTheme, setColorTheme] = useState('cyan')
  const [bgTheme, setBgTheme]       = useState('dark')
  const [showSettings, setShowSettings] = useState(false)
  const [showHelp, setShowHelp]         = useState(false)
  const [logs, setLogs]   = useState([])
  const [showLog, setShowLog] = useState(false)

  const rawB = frozen ? frozenB : beta
  const rawG = frozen ? frozenG : gamma
  const adjB = rawB - calibBeta
  const adjG = rawG - calibGamma

  const theme = THEMES[colorTheme]
  const bg    = BGTHEM[bgTheme]

  const isLevel = Math.abs(adjB) < 0.3 && Math.abs(adjG) < 0.3
  const isClose = Math.abs(adjB) < 2   && Math.abs(adjG) < 2

  const bubbleColor = isLevel ? '#00ff44'
                    : isClose ? theme.bubble
                    : '#ff4444'

  const requestPermission = useCallback(async () => {
    if (typeof DeviceOrientationEvent !== 'undefined' &&
        typeof DeviceOrientationEvent.requestPermission === 'function') {
      try {
        const res = await DeviceOrientationEvent.requestPermission()
        if (res === 'granted') setHasPermission(true)
      } catch(e) { setSensorMsg('Permission denied') }
    } else {
      setHasPermission(true)
    }
  }, [])

  useEffect(() => { requestPermission() }, [requestPermission])

  useEffect(() => {
    if (!hasPermission) return
    const handler = (e) => {
      if (!frozen && !locked) {
        setBeta(e.beta  ?? 0)
        setGamma(e.gamma ?? 0)
        setSensorMsg('Active')
      }
    }
    window.addEventListener('deviceorientation', handler, true)
    // simulate on desktop
    const sim = setInterval(() => {
      if (!frozen && !locked) setSensorMsg(p => p === 'Active' ? 'Active' : 'Waiting...')
    }, 2000)
    return () => { window.removeEventListener('deviceorientation', handler, true); clearInterval(sim) }
  }, [hasPermission, frozen, locked])

  const calibrate = () => { setCalibBeta(beta); setCalibGamma(gamma) }
  const toggleFreeze = () => {
    if (!frozen) { setFrozenB(beta); setFrozenG(gamma) }
    setFrozen(f => !f)
  }
  const addLog = () => {
    const entry = { time: new Date().toLocaleTimeString(), b: adjB.toFixed(2), g: adjG.toFixed(2) }
    setLogs(l => [entry, ...l.slice(0,49)])
  }

  // Bubble position (clamp to circle)
  const maxOff = 42
  const bx = Math.max(-maxOff, Math.min(maxOff, adjG * 4))
  const by = Math.max(-maxOff, Math.min(maxOff, adjB * 4))

  return (
    <div style={{ minHeight:'100vh', background: bg.bg, color: bg.text,
                  fontFamily:"'Courier New',monospace", display:'flex',
                  flexDirection:'column', alignItems:'center', padding:'1rem' }}>

      {/* Header */}
      <div style={{ width:'100%', maxWidth:500, display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.5rem' }}>
        <div style={{ flex:1 }} />
        <div style={{ textAlign:'center' }}>
          <div style={{ letterSpacing:'0.3em', fontSize:'1.1rem', fontWeight:700 }}>SPIRIT LEVEL</div>
          <div style={{ color: isLevel ? '#00ff44' : theme.bubble, fontSize:'0.8rem', letterSpacing:'0.2em' }}>
            {isLevel ? 'PERFECTLY LEVEL' : isClose ? 'ALMOST LEVEL' : 'NOT LEVEL'}
          </div>
        </div>
        <div style={{ flex:1, display:'flex', justifyContent:'flex-end', gap:'0.5rem' }}>
          <button onClick={() => setShowLog(s=>!s)} style={iconBtn(bg)}
            title="Log">🗃</button>
          <button onClick={() => setShowSettings(s=>!s)} style={iconBtn(bg)}
            title="Settings">⚙</button>
        </div>
      </div>

      {/* Sensor status */}
      {sensorMsg !== 'Active' && (
        <div style={{ background:'#3a2a00', border:'1px solid #aa8800', borderRadius:8,
                      padding:'0.5rem 1rem', fontSize:'0.8rem', marginBottom:'0.8rem',
                      maxWidth:440, textAlign:'center', color:'#ffdd88' }}>
          ⚠ No sensor data received – Try moving your device<br/>
          Permission: {hasPermission ? '✓' : '✗'} | Events: {sensorMsg}
        </div>
      )}

      {/* Buttons */}
      <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1rem', flexWrap:'wrap', justifyContent:'center' }}>
        {[
          { label:'Help',      action:() => setShowHelp(s=>!s),   active: showHelp },
          { label:'Calibrate', action: calibrate,                  active: false    },
          { label:'Lock',      action:() => setLocked(l=>!l),      active: locked   },
          { label:'Freeze',    action: toggleFreeze,               active: frozen   },
          { label:'Log',       action: addLog,                     active: false    },
        ].map(b => (
          <button key={b.label} onClick={b.action}
            style={{ padding:'0.4rem 0.9rem', borderRadius:6, fontSize:'0.8rem', cursor:'pointer',
                     background: b.active ? theme.bubble+'33' : bg.panel,
                     border:`1px solid ${b.active ? theme.bubble : bg.text+'44'}`,
                     color: b.active ? theme.bubble : bg.text, letterSpacing:'0.05em' }}>
            {b.label}
          </button>
        ))}
      </div>

      {/* Circular Level */}
      <div style={{ position:'relative', width:280, height:280, marginBottom:'1.5rem' }}>
        <svg width="280" height="280" style={{ position:'absolute', top:0, left:0 }}>
          {/* rings */}
          {[130, 90, 50, 20].map(r => (
            <circle key={r} cx="140" cy="140" r={r}
              fill="none" stroke={theme.ring} strokeWidth="1" />
          ))}
          {/* crosshairs */}
          <line x1="10" y1="140" x2="270" y2="140" stroke={theme.ring} strokeWidth="1"/>
          <line x1="140" y1="10" x2="140" y2="270" stroke={theme.ring} strokeWidth="1"/>
          {/* degree labels */}
          {['0°','0°','0°','0°'].map((t,i) => {
            const positions = [{x:140,y:8},{x:272,y:144},{x:140,y:278},{x:4,y:144}]
            return <text key={i} x={positions[i].x} y={positions[i].y}
              fill={bg.text+'99'} fontSize="10" textAnchor="middle">{t}</text>
          })}
        </svg>
        {/* Bubble */}
        <div style={{
          position:'absolute',
          left: `calc(50% + ${bx}px - 22px)`,
          top:  `calc(50% + ${by}px - 22px)`,
          width:44, height:44, borderRadius:'50%',
          background: `radial-gradient(circle at 35% 35%, ${bubbleColor}cc, ${bubbleColor}88)`,
          boxShadow: `0 0 20px ${bubbleColor}88, 0 0 40px ${bubbleColor}44`,
          transition: frozen ? 'none' : 'left 0.1s, top 0.1s',
        }} />
      </div>

      {/* Horizontal Bar */}
      <div style={{ width:'100%', maxWidth:440, marginBottom:'1rem' }}>
        <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.75rem',
                      letterSpacing:'0.1em', marginBottom:'0.3rem', color: bg.text+'cc' }}>
          <span>HORIZONTAL</span>
          <span style={{ color: theme.bubble }}>{adjG.toFixed(1)}°</span>
        </div>
        <LevelBar value={adjG} color={bubbleColor} bg={bg} theme={theme} />
      </div>

      {/* Vertical Bar */}
      <div style={{ width:'100%', maxWidth:440 }}>
        <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.75rem',
                      letterSpacing:'0.1em', marginBottom:'0.3rem', color: bg.text+'cc' }}>
          <span>VERTICAL</span>
          <span style={{ color: theme.bubble }}>{adjB.toFixed(1)}°</span>
        </div>
        <LevelBar value={adjB} color={bubbleColor} bg={bg} theme={theme} />
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div style={{ marginTop:'1.5rem', background: bg.panel, borderRadius:10,
                      padding:'1rem', width:'100%', maxWidth:440,
                      border:`1px solid ${bg.text}22` }}>
          <div style={{ fontWeight:700, marginBottom:'0.8rem', letterSpacing:'0.1em' }}>SETTINGS</div>
          <div style={{ marginBottom:'0.5rem', fontSize:'0.82rem' }}>Accent Color</div>
          <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1rem' }}>
            {Object.keys(THEMES).map(t => (
              <button key={t} onClick={() => setColorTheme(t)}
                style={{ width:28, height:28, borderRadius:'50%', border: colorTheme===t?'2px solid #fff':'2px solid transparent',
                         background: THEMES[t].bubble, cursor:'pointer' }} />
            ))}
          </div>
          <div style={{ marginBottom:'0.5rem', fontSize:'0.82rem' }}>Background</div>
          <div style={{ display:'flex', gap:'0.5rem' }}>
            {Object.keys(BGTHEM).map(t => (
              <button key={t} onClick={() => setBgTheme(t)}
                style={{ padding:'0.3rem 0.7rem', borderRadius:6, cursor:'pointer', fontSize:'0.8rem',
                         background: BGTHEM[t].bg, color: BGTHEM[t].text,
                         border: bgTheme===t?`2px solid ${theme.bubble}`:'2px solid #ffffff33' }}>
                {t}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Help Panel */}
      {showHelp && (
        <div style={{ marginTop:'1.5rem', background: bg.panel, borderRadius:10,
                      padding:'1rem', width:'100%', maxWidth:440,
                      border:`1px solid ${bg.text}22`, fontSize:'0.82rem', lineHeight:1.7 }}>
          <div style={{ fontWeight:700, marginBottom:'0.8rem', letterSpacing:'0.1em' }}>HELP</div>
          <p><b>Calibrate</b> — sets current position as reference zero.</p>
          <p><b>Lock</b> — freezes readings while you step away.</p>
          <p><b>Freeze</b> — locks the bubble in place (shown in blue).</p>
          <p><b>Log</b> — saves current reading with timestamp.</p>
          <p><b>Green bubble</b> — perfectly level (within 0.3°).</p>
          <p><b>Theme color</b> — close to level (within 2°).</p>
          <p><b>Red bubble</b> — not level.</p>
        </div>
      )}

      {/* Log Panel */}
      {showLog && (
        <div style={{ marginTop:'1.5rem', background: bg.panel, borderRadius:10,
                      padding:'1rem', width:'100%', maxWidth:440,
                      border:`1px solid ${bg.text}22`, fontSize:'0.8rem' }}>
          <div style={{ fontWeight:700, marginBottom:'0.8rem', letterSpacing:'0.1em' }}>DATA LOG</div>
          {logs.length === 0 && <div style={{ color: bg.text+'66' }}>No entries yet. Press Log button to record.</div>}
          {logs.map((l,i) => (
            <div key={i} style={{ display:'flex', gap:'1rem', padding:'0.3rem 0',
                                   borderBottom:`1px solid ${bg.text}11` }}>
              <span style={{ color: bg.text+'66' }}>{l.time}</span>
              <span>H: {l.g}°</span>
              <span>V: {l.b}°</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function LevelBar({ value, color, bg, theme }) {
  const pos = Math.max(0, Math.min(100, 50 + value * 4))
  const ticks = [-3,-2,-1,0,1,2,3]
  return (
    <div style={{ position:'relative', height:44, background: bg.panel,
                  borderRadius:22, border:`1px solid ${bg.text}22`, overflow:'hidden' }}>
      {ticks.map(t => (
        <div key={t} style={{ position:'absolute', left:`${50 + t*14.2}%`,
                               top:'20%', height:'60%', width:1,
                               background: bg.text+'33', transform:'translateX(-50%)' }} />
      ))}
      <div style={{
        position:'absolute', top:'50%', transform:'translate(-50%,-50%)',
        left:`${pos}%`,
        width:32, height:32, borderRadius:'50%',
        background: `radial-gradient(circle at 35% 35%, ${color}cc, ${color}88)`,
        boxShadow: `0 0 12px ${color}88`,
        transition: 'left 0.1s',
      }} />
    </div>
  )
}

function iconBtn(bg) {
  return {
    background: bg.panel, border:`1px solid ${bg.text}33`,
    borderRadius:8, padding:'0.3rem 0.5rem', cursor:'pointer',
    color: bg.text, fontSize:'1rem',
  }
}
