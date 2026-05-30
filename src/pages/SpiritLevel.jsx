import { useState, useEffect, useRef, useCallback } from 'react'
import Sparkline from '../components/Sparkline'
import PlumbMode from '../components/PlumbMode'
import ClinoMode from '../components/ClinoMode'
import CompassMode from '../components/CompassMode'
import LogPanel from '../components/LogPanel'
import { useWakeLock } from '../hooks/useWakeLock'
import { useSoundFeedback } from '../hooks/useSoundFeedback'

const THEMES = {
  cyan:   { bubble:'#00ffcc', glow:'rgba(0,255,204,0.5)', ring:'#00ffcc33' },
  green:  { bubble:'#00ff88', glow:'rgba(0,255,136,0.5)', ring:'#00ff8833' },
  blue:   { bubble:'#00aaff', glow:'rgba(0,170,255,0.5)', ring:'#00aaff33' },
  purple: { bubble:'#aa66ff', glow:'rgba(170,102,255,0.5)', ring:'#aa66ff33' },
  orange: { bubble:'#ff8800', glow:'rgba(255,136,0,0.5)', ring:'#ff880033' },
}
const BGTHEM = {
  dark:  { bg:'#0a0f14', panel:'#0d1520', text:'#e0ffe0' },
  black: { bg:'#000000', panel:'#0a0a0a', text:'#e0ffe0' },
  light: { bg:'#e8f0e8', panel:'#f0f8f0', text:'#1a2a1a' },
}
const MODES = ['level','plumb','clinometer','compass']
const MODE_ICONS = { level:'⊕ Level', plumb:'⬍ Plumb', clinometer:'⟋ Clino', compass:'🧭 Compass' }
const MAX_HIST = 80

export default function SpiritLevel() {
  const [beta, setBeta]   = useState(0)
  const [gamma, setGamma] = useState(0)
  const [alpha, setAlpha] = useState(0)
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
  const [showLog, setShowLog]           = useState(false)
  const [mode, setMode] = useState('level')
  const [logs, setLogs] = useState([])
  const [sound, setSound] = useState(true)
  const [refAngle, setRefAngle] = useState(0)
  const [tick, setTick] = useState(0)

  const histX = useRef([])
  const histY = useRef([])
  const levelStartTime = useRef(null)
  const sessionStats = useRef({ maxTilt: 0, timeLevelMs: 0 })
  const touchStartX = useRef(0)

  const { active: wakeLockActive, request: requestWakeLock, release: releaseWakeLock } = useWakeLock()
  const { playLevel, playTick } = useSoundFeedback(sound)

  const rawB = frozen ? frozenB : beta
  const rawG = frozen ? frozenG : gamma
  const adjB = rawB - calibBeta - refAngle
  const adjG = rawG - calibGamma - refAngle

  const theme = THEMES[colorTheme]
  const bg    = BGTHEM[bgTheme]

  const isLevel = Math.abs(adjB) < 1.5 && Math.abs(adjG) < 1.5
  const isClose = Math.abs(adjB) < 5   && Math.abs(adjG) < 5
  const bubbleColor = isLevel ? '#00ff44' : isClose ? theme.bubble : '#ff4444'

  // Sensor
  const requestPermission = useCallback(async () => {
    if (typeof DeviceOrientationEvent !== 'undefined' &&
        typeof DeviceOrientationEvent.requestPermission === 'function') {
      try {
        const res = await DeviceOrientationEvent.requestPermission()
        if (res === 'granted') setHasPermission(true)
      } catch(e) { setSensorMsg('Permission denied') }
    } else { setHasPermission(true) }
  }, [])
  useEffect(() => { requestPermission() }, [requestPermission])
  useEffect(() => {
    if (!hasPermission) return
    const handler = (e) => {
      if (!frozen && !locked) {
        setBeta(e.beta ?? 0); setGamma(e.gamma ?? 0); setAlpha(e.alpha ?? 0)
        setSensorMsg('Active')
      }
    }
    window.addEventListener('deviceorientation', handler, true)
    return () => window.removeEventListener('deviceorientation', handler, true)
  }, [hasPermission, frozen, locked])

  // History
  useEffect(() => {
    histX.current = [...histX.current, adjG].slice(-MAX_HIST)
    histY.current = [...histY.current, adjB].slice(-MAX_HIST)
    const tilt = Math.sqrt(adjG*adjG + adjB*adjB)
    if (tilt > sessionStats.current.maxTilt) sessionStats.current.maxTilt = tilt
    setTick(t => t+1)
  }, [adjB, adjG])

  // Level feedback
  useEffect(() => {
    if (frozen) return
    if (isLevel) {
      if (!levelStartTime.current) {
        levelStartTime.current = Date.now()
        playLevel()
        if (navigator.vibrate) navigator.vibrate([80, 40, 80])
      }
    } else {
      if (levelStartTime.current) {
        sessionStats.current.timeLevelMs += Date.now() - levelStartTime.current
        levelStartTime.current = null
      }
    }
  }, [isLevel, frozen, playLevel])

  // Wake lock on mount
  useEffect(() => { requestWakeLock() }, [])

  // Swipe
  const handleTouchStart = (e) => { touchStartX.current = e.touches[0].clientX }
  const handleTouchEnd = (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(dx) > 60) {
      const cur = MODES.indexOf(mode)
      setMode(dx < 0 ? MODES[(cur+1)%MODES.length] : MODES[(cur-1+MODES.length)%MODES.length])
    }
  }

  const calibrate = () => { setCalibBeta(beta); setCalibGamma(gamma) }
  const toggleFreeze = () => { if (!frozen) { setFrozenB(beta); setFrozenG(gamma) }; setFrozen(f=>!f) }
  const addLog = () => {
    playTick()
    setLogs(l => [{
      id: Date.now(), time: new Date().toISOString(), mode,
      tiltX: +adjG.toFixed(2), tiltY: +adjB.toFixed(2),
      compass: +alpha.toFixed(1), isLevel
    }, ...l])
  }

  // Bubble position
  const maxOff = 42
  const bx = Math.max(-maxOff, Math.min(maxOff, adjG * 4))
  const by = Math.max(-maxOff, Math.min(maxOff, adjB * 4))
  const barX = Math.max(5, Math.min(95, 50 + adjG * 4))
  const barY = Math.max(5, Math.min(95, 50 + adjB * 4))

  const timeLevelSec = Math.round(
    (sessionStats.current.timeLevelMs + (levelStartTime.current ? Date.now() - levelStartTime.current : 0)) / 1000
  )

  return (
    <div style={{ minHeight:'100dvh', background: bg.bg, color: bg.text,
      fontFamily:"'Courier New',monospace", display:'flex', flexDirection:'column',
      alignItems:'center', padding:'0.75rem', userSelect:'none' }}
      onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>

      {/* Header */}
      <div style={{ width:'100%', maxWidth:500, display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.4rem' }}>
        <div style={{ flex:1 }} />
        <div style={{ textAlign:'center' }}>
          <div style={{ letterSpacing:'0.3em', fontSize:'1.05rem', fontWeight:700 }}>SPIRIT LEVEL</div>
          <div style={{ color: bubbleColor, fontSize:'0.75rem', letterSpacing:'0.15em' }}>
            {isLevel ? '✦ PERFECTLY LEVEL' : `${adjG.toFixed(1)}° / ${adjB.toFixed(1)}°`}
          </div>
        </div>
        <div style={{ flex:1, display:'flex', justifyContent:'flex-end', gap:6 }}>
          <button onClick={() => wakeLockActive ? releaseWakeLock() : requestWakeLock()}
            style={iconBtn(bg, wakeLockActive, theme)} title="Wake Lock">☀</button>
          <button onClick={() => setShowSettings(s=>!s)} style={iconBtn(bg, showSettings, theme)} title="Settings">⚙</button>
        </div>
      </div>

      {/* Sensor warning */}
      {sensorMsg !== 'Active' && (
        <div style={{ background:'#3a2a00', border:'1px solid #aa8800', borderRadius:8,
          padding:'0.4rem 0.8rem', fontSize:'0.75rem', marginBottom:'0.5rem',
          maxWidth:440, textAlign:'center', color:'#ffdd88', width:'100%' }}>
          ⚠ No sensor — move device | Permission: {hasPermission ? '✓' : '✗'}
        </div>
      )}

      {/* Mode tabs */}
      <div style={{ display:'flex', gap:5, marginBottom:'0.5rem', overflowX:'auto',
        width:'100%', maxWidth:500, scrollbarWidth:'none' }}>
        {MODES.map(m => (
          <button key={m} onClick={() => setMode(m)} style={{
            flexShrink:0, padding:'5px 12px', borderRadius:20, fontSize:'0.7rem',
            fontFamily:'monospace', letterSpacing:'0.03em', cursor:'pointer',
            background: mode===m ? theme.bubble+'22' : bg.panel,
            border: `1px solid ${mode===m ? theme.bubble : bg.text+'33'}`,
            color: mode===m ? theme.bubble : bg.text+'88',
          }}>{MODE_ICONS[m]}</button>
        ))}
      </div>

      {/* Action buttons */}
      <div style={{ display:'flex', gap:6, marginBottom:'0.6rem', flexWrap:'wrap', justifyContent:'center' }}>
        {[
          { label:'Calibrate', action: calibrate,             active: false   },
          { label:'Lock',      action:()=>setLocked(l=>!l),   active: locked  },
          { label: frozen ? '▶ Unfreeze' : '❄ Freeze', action: toggleFreeze, active: frozen },
          { label:'📌 Log',   action: addLog,                 active: false   },
          { label:'📋 History', action:()=>setShowLog(s=>!s), active: showLog },
        ].map(b => (
          <button key={b.label} onClick={b.action} style={{
            padding:'5px 12px', borderRadius:6, fontSize:'0.75rem', cursor:'pointer',
            background: b.active ? theme.bubble+'22' : bg.panel,
            border:`1px solid ${b.active ? theme.bubble : bg.text+'33'}`,
            color: b.active ? theme.bubble : bg.text, fontFamily:'monospace',
          }}>{b.label}</button>
        ))}
      </div>

      {frozen && (
        <div style={{ background:'rgba(64,196,255,0.08)', border:'1px solid rgba(64,196,255,0.25)',
          borderRadius:6, padding:'4px 12px', fontSize:'0.68rem', fontFamily:'monospace',
          color:'#40c4ff', marginBottom:'0.5rem', letterSpacing:'0.1em' }}>
          ❄ FROZEN
        </div>
      )}

      {/* MODE CONTENT */}
      {mode === 'level' && (
        <>
          {/* Bubble */}
          <div style={{ position:'relative', width:260, height:260, marginBottom:'1rem' }}>
            <svg width="260" height="260" style={{ position:'absolute', top:0, left:0 }}>
              {[120,85,50,18].map(r => (
                <circle key={r} cx="130" cy="130" r={r} fill="none" stroke={theme.ring} strokeWidth="1"/>
              ))}
              <line x1="10" y1="130" x2="250" y2="130" stroke={theme.ring} strokeWidth="1"/>
              <line x1="130" y1="10" x2="130" y2="250" stroke={theme.ring} strokeWidth="1"/>
              {isLevel && <circle cx="130" cy="130" r="120" fill="none" stroke={theme.bubble} strokeWidth="1" opacity="0.3">
                <animate attributeName="opacity" values="0.3;0.1;0.3" dur="1.5s" repeatCount="indefinite"/>
              </circle>}
              {[{x:130,y:7},{x:250,y:134},{x:130,y:257},{x:5,y:134}].map((p,i) => (
                <text key={i} x={p.x} y={p.y} fill={bg.text+'66'} fontSize="10" textAnchor="middle">0°</text>
              ))}
            </svg>
            <div style={{
              position:'absolute',
              left:`calc(50% + ${bx}px - 22px)`, top:`calc(50% + ${by}px - 22px)`,
              width:44, height:44, borderRadius:'50%',
              background:`radial-gradient(circle at 35% 35%, ${bubbleColor}cc, ${bubbleColor}88)`,
              boxShadow:`0 0 20px ${bubbleColor}88, 0 0 40px ${bubbleColor}44`,
              transition: frozen ? 'none' : 'left 0.1s, top 0.1s',
            }}/>
          </div>

          {/* Bars + Sparklines */}
          <div style={{ width:'100%', maxWidth:460 }}>
            {[
              { label:'HORIZONTAL', val: adjG, hist: histX.current, pos: barX },
              { label:'VERTICAL',   val: adjB, hist: histY.current, pos: barY },
            ].map(bar => (
              <div key={bar.label} style={{ marginBottom:12 }}>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.72rem',
                  letterSpacing:'0.1em', marginBottom:4, color: bg.text+'cc' }}>
                  <span>{bar.label}</span>
                  <span style={{ color: bubbleColor }}>{bar.val.toFixed(1)}°</span>
                </div>
                <div style={{ position:'relative', height:40, background: bg.panel,
                  borderRadius:20, border:`1px solid ${bg.text}22`, overflow:'hidden', marginBottom:5 }}>
                  {[-3,-2,-1,1,2,3].map(t => (
                    <div key={t} style={{ position:'absolute', left:`${50+t*14}%`, top:'15%',
                      height:'70%', width:1, background: bg.text+'22' }}/>
                  ))}
                  <div style={{
                    position:'absolute', top:'50%', transform:'translate(-50%,-50%)',
                    left:`${bar.pos}%`, width:30, height:30, borderRadius:'50%',
                    background:`radial-gradient(circle at 35% 35%, ${bubbleColor}cc, ${bubbleColor}88)`,
                    boxShadow:`0 0 10px ${bubbleColor}88`, transition:'left 0.1s',
                  }}/>
                </div>
                <Sparkline data={bar.hist} color={theme.bubble} height={34} label={`${bar.label} history`}/>
              </div>
            ))}
          </div>
        </>
      )}

      {mode === 'plumb'      && <PlumbMode adjG={adjG} bubbleColor={bubbleColor}/>}
      {mode === 'clinometer' && <ClinoMode adjB={adjB} adjG={adjG} bubbleColor={bubbleColor}/>}
      {mode === 'compass'    && <CompassMode alpha={alpha} adjB={adjB} adjG={adjG}/>}

      {/* Session stats */}
      <div style={{ display:'flex', gap:12, flexWrap:'wrap', justifyContent:'center',
        marginTop:12, padding:'6px 12px', borderTop:`1px solid ${bg.text}11`,
        fontFamily:'monospace', fontSize:'0.63rem', color: bg.text+'66', width:'100%', maxWidth:460 }}>
        <span>Max tilt: <b style={{color:theme.bubble}}>{sessionStats.current.maxTilt.toFixed(1)}°</b></span>
        <span>Level time: <b style={{color:theme.bubble}}>{timeLevelSec}s</b></span>
        <span>Logs: <b style={{color:theme.bubble}}>{logs.length}</b></span>
        <span>Wake: <b style={{color: wakeLockActive ? '#00ff44':'#ff4444'}}>{wakeLockActive?'ON':'OFF'}</b></span>
      </div>
      <div style={{ fontSize:'0.58rem', color: bg.text+'33', fontFamily:'monospace', marginTop:2 }}>
        ← swipe to change mode →
      </div>

      {/* Log Panel */}
      {showLog && <LogPanel logs={logs} onClear={() => setLogs([])} stats={sessionStats.current} bg={bg}/>}

      {/* Settings */}
      {showSettings && (
        <div style={{ marginTop:'1rem', background: bg.panel, borderRadius:12,
          padding:'1rem', width:'100%', maxWidth:460, border:`1px solid ${bg.text}22` }}>
          <div style={{ fontWeight:700, marginBottom:'0.8rem', letterSpacing:'0.1em', fontSize:'0.85rem' }}>⚙ SETTINGS</div>

          {/* Sound */}
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
            padding:'8px 0', borderBottom:`1px solid ${bg.text}11`, fontSize:'0.8rem' }}>
            <span>🔊 Sound feedback</span>
            <button onClick={() => setSound(s=>!s)} style={{
              padding:'4px 14px', borderRadius:12, fontFamily:'monospace', fontSize:'0.75rem', cursor:'pointer',
              background: sound ? theme.bubble+'22' : bg.panel,
              border:`1px solid ${sound ? theme.bubble : bg.text+'33'}`,
              color: sound ? theme.bubble : bg.text+'66',
            }}>{sound ? 'ON' : 'OFF'}</button>
          </div>

          {/* Ref angle */}
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
            padding:'8px 0', borderBottom:`1px solid ${bg.text}11`, fontSize:'0.8rem' }}>
            <span>🎯 Reference angle (°)</span>
            <input type="number" step="0.5" min="-45" max="45" value={refAngle}
              onChange={e => setRefAngle(parseFloat(e.target.value)||0)}
              style={{ width:70, padding:'3px 6px', background: bg.panel, border:`1px solid ${bg.text}33`,
                borderRadius:6, color: bg.text, fontFamily:'monospace', fontSize:'0.8rem', textAlign:'right' }}/>
          </div>

          {/* Accent color */}
          <div style={{ padding:'8px 0', borderBottom:`1px solid ${bg.text}11` }}>
            <div style={{ fontSize:'0.78rem', marginBottom:6 }}>Accent Color</div>
            <div style={{ display:'flex', gap:8 }}>
              {Object.keys(THEMES).map(t => (
                <button key={t} onClick={() => setColorTheme(t)} style={{
                  width:26, height:26, borderRadius:'50%', cursor:'pointer',
                  background: THEMES[t].bubble,
                  border: colorTheme===t ? '2px solid #fff' : '2px solid transparent',
                }}/>
              ))}
            </div>
          </div>

          {/* BG theme */}
          <div style={{ padding:'8px 0' }}>
            <div style={{ fontSize:'0.78rem', marginBottom:6 }}>Background</div>
            <div style={{ display:'flex', gap:8 }}>
              {Object.keys(BGTHEM).map(t => (
                <button key={t} onClick={() => setBgTheme(t)} style={{
                  padding:'3px 10px', borderRadius:6, cursor:'pointer', fontSize:'0.75rem',
                  background: BGTHEM[t].bg, color: BGTHEM[t].text,
                  border: bgTheme===t ? `2px solid ${theme.bubble}` : '2px solid #ffffff22',
                }}>{t}</button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Help */}
      {showHelp && (
        <div style={{ marginTop:'1rem', background: bg.panel, borderRadius:12,
          padding:'1rem', width:'100%', maxWidth:460, border:`1px solid ${bg.text}22`,
          fontSize:'0.8rem', lineHeight:1.7 }}>
          <b>Calibrate</b> — sets zero reference.<br/>
          <b>Lock</b> — freezes reading while stepping away.<br/>
          <b>Freeze</b> — locks bubble display.<br/>
          <b>📌 Log</b> — saves timestamped reading.<br/>
          <b>Reference angle</b> — target angle (default 0°).<br/>
          <b>Swipe</b> — switch between Level / Plumb / Clino / Compass.
        </div>
      )}
    </div>
  )
}

function iconBtn(bg, active, theme) {
  return {
    background: active ? theme.bubble+'22' : bg.panel,
    border:`1px solid ${active ? theme.bubble : bg.text+'33'}`,
    borderRadius:8, padding:'4px 8px', cursor:'pointer',
    color: active ? theme.bubble : bg.text, fontSize:'1rem',
  }
}
