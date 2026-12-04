import { useEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

/**
 * Scroll suave y ligero con rueda o trackpad. En tactil se deja el scroll nativo (Lenis no lo toca) y con
 * "reducir movimiento" no se activa.
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ autoRaf: true, lerp: 0.12, allowNestedScroll: true })
    return () => lenis.destroy()
  }, [])
}
