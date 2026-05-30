import { useRef, useCallback } from 'react'
export function useSoundFeedback(enabled) {
  const ctxRef = useRef(null)
  const getCtx = () => { if (!ctxRef.current) ctxRef.current = new AudioContext(); return ctxRef.current }
  const tone = useCallback((freq, dur, type = 'sine', gain = 0.25) => {
    if (!enabled) return
    try {
      const ctx = getCtx()
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.connect(g); g.connect(ctx.destination)
      osc.type = type; osc.frequency.setValueAtTime(freq, ctx.currentTime)
      g.gain.setValueAtTime(gain, ctx.currentTime)
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur)
      osc.start(); osc.stop(ctx.currentTime + dur)
    } catch(e) {}
  }, [enabled])
  const playLevel = useCallback(() => { tone(880, 0.15); setTimeout(() => tone(1100, 0.15), 130) }, [tone])
  const playTick  = useCallback(() => { tone(600, 0.07, 'square', 0.15) }, [tone])
  return { playLevel, playTick }
}
