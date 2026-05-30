import { useState, useRef, useCallback } from 'react'
export function useWakeLock() {
  const [active, setActive] = useState(false)
  const ref = useRef(null)
  const request = useCallback(async () => {
    if (!('wakeLock' in navigator)) return
    try {
      ref.current = await navigator.wakeLock.request('screen')
      setActive(true)
      ref.current.addEventListener('release', () => setActive(false))
    } catch(e) {}
  }, [])
  const release = useCallback(async () => {
    if (ref.current) { await ref.current.release(); ref.current = null; setActive(false) }
  }, [])
  return { active, request, release }
}
