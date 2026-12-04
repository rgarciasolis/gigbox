import { useLayoutEffect } from 'react'

const PENDING = '.enter:not([data-in]), .enter-rows > :not([data-in])'
const STEP = 70 // ms entre elementos que aparecen a la vez
const MAX_STEPS = 5

/**
 * Entrada de los bloques al llegar a la pantalla: lo visible entra en cascada al cargar y el resto conforme se
 * hace scroll. Un solo IntersectionObserver para toda la app; cada elemento se anima una vez. Se marca con
 * atributos `data-*` para que un re-render de React no borre la marca.
 */
export function useReveal() {
  useLayoutEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const root = document.documentElement
    const waiting = new WeakSet<Element>() // estaban fuera de pantalla: entran por scroll
    const io = new IntersectionObserver((entries) => {
      entries.filter((e) => !e.isIntersecting).forEach((e) => waiting.add(e.target))
      entries
        .filter((e) => e.isIntersecting)
        .map((e) => e.target as HTMLElement)
        .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
        .forEach((el, i) => {
          el.style.animationDelay = `${Math.min(i, MAX_STEPS) * STEP}ms`
          el.dataset.in = waiting.has(el) ? 'scroll' : 'load'
          io.unobserve(el)
        })
    })
    const scan = () => document.querySelectorAll(PENDING).forEach((el) => io.observe(el))
    const mo = new MutationObserver(scan)
    root.dataset.reveal = ''
    mo.observe(document.body, { childList: true, subtree: true })
    scan()
    return () => {
      mo.disconnect()
      io.disconnect()
      delete root.dataset.reveal
    }
  }, [])
}
