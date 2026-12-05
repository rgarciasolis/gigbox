import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BellIcon, GearIcon, MenuCloseIcon } from '@/components/pogo'
import { Logo, MENU_ITEMS } from '@/components/Layout'
import { useFacets, useUnreadCount } from '@/queries'

/** 123200 -> "123.2 K"; menos de mil se deja tal cual. */
function compact(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)} K` : String(n)
}

/** Duracion de la apertura y el cierre (la misma que las clases duration-300). */
const MS = 400

/** Pantalla Menu (movil): fondo zinc-950, destinos en titulos de 48 px y contadores de Gigs y Venues. */
export function Menu({ onClose }: { onClose: () => void }) {
  // `open` va un fotograma por detras del montaje para que las transiciones tengan un punto de partida
  const [open, setOpen] = useState(false)
  const [closing, setClosing] = useState(false)
  useEffect(() => {
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => setOpen(true))
    })
    return () => cancelAnimationFrame(id)
  }, [])
  useEffect(() => {
    if (!closing) return
    const t = setTimeout(onClose, MS)
    return () => clearTimeout(t)
  }, [closing, onClose])
  const close = () => {
    setOpen(false)
    setClosing(true)
  }
  // Mientras esta abierto: sin scroll detras, Escape cierra y las barras del navegador movil van en oscuro
  useEffect(() => {
    const html = document.documentElement
    const body = document.body
    const prev = [html.style.background, body.style.background, body.style.overflow]
    html.style.background = body.style.background = 'var(--zinc-950)'
    body.style.overflow = 'hidden'
    const meta = document.createElement('meta')
    meta.name = 'theme-color'
    meta.content = '#18181b'
    document.head.appendChild(meta)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setClosing(true)
    window.addEventListener('keydown', onKey)
    return () => {
      ;[html.style.background, body.style.background, body.style.overflow] = prev
      meta.remove()
      window.removeEventListener('keydown', onKey)
    }
  }, [])
  const shown = open && !closing
  // Elementos interiores: entran en cascada desde la derecha, detras del panel; al cerrar salen todos a la vez
  const item = `transition-[opacity,translate] ease-out motion-reduce:transition-none ${shown ? 'translate-x-0 opacity-100 duration-500' : 'translate-x-10 opacity-0 duration-200'}`
  const wait = (ms: number) => ({ transitionDelay: shown ? `${ms}ms` : '0ms' })
  const facets = useFacets()
  const unread = useUnreadCount().data ?? 0
  const counts: Record<string, string | null> = {
    gigs: facets.data ? compact(facets.data.gigCount) : null,
    venues: facets.data ? compact(facets.data.venues.length) : null,
  }
  const title =
    'font-[family-name:var(--font-menu)] text-[48px] leading-[48px] font-black tracking-[1px] text-pogo-200 capitalize no-underline hover:no-underline'
  return (
    <div role="dialog" aria-modal="true" aria-label="Menu" data-lenis-prevent className="md:hidden">
      {/* Mismo sitio que el icono de la cabecera: no se mueve, solo se transforma */}
      <button
        type="button"
        aria-label="Close menu"
        autoFocus
        onClick={close}
        className="fixed top-3 right-3 z-[60] !border-0 !bg-transparent !p-0 hover:!bg-transparent"
      >
        <span className={`block transition-colors duration-300 ${shown ? 'text-pogo-200' : 'text-pogo-900'}`}>
          <MenuCloseIcon open={shown} />
        </span>
      </button>
    <div
      aria-modal="true"
      aria-label="Menu"
      className={`fixed inset-0 z-50 flex flex-col items-center overflow-y-auto bg-pogo-950 text-pogo-200 transition-[translate] duration-[400ms] ease-in-out motion-reduce:transition-none md:hidden ${shown ? 'translate-x-0' : 'translate-x-full'}`}
    >
      <div className="relative flex h-14 w-full shrink-0 items-center justify-center">
        <Link to="/" aria-label="Pogo, home" className="text-pogo-200 no-underline hover:no-underline">
          <Logo />
        </Link>
      </div>
      <nav aria-label="Menu" className="flex flex-1 flex-col items-center justify-center gap-[46px] pb-5">
        {MENU_ITEMS.map((m, i) => (
          <div key={m.to} className={item} style={wait(180 + i * 80)}>
          <Link to={m.to} onClick={onClose} className={`${title} relative block`}>
            {m.label}
            {/* Contador en absoluto: no afecta a la alineacion ni a la altura del elemento */}
            {m.count && counts[m.count] && (
              <span
                className={`absolute top-0 left-full ml-1 font-sans text-[16px] leading-4 font-semibold tracking-normal whitespace-nowrap text-pogo-300 transition-[opacity,translate] duration-500 ease-out motion-reduce:transition-none ${shown ? 'translate-y-0 opacity-100 delay-500' : 'translate-y-[10px] opacity-0'}`}
              >
                {counts[m.count]}
              </span>
            )}
          </Link>
          </div>
        ))}
      </nav>
      <div className={`flex w-full max-w-[393px] items-center justify-between px-4 pb-6 ${item}`} style={wait(420)}>
        <Link
          to="/avisos"
          onClick={onClose}
          aria-label={unread > 0 ? `Activity, ${unread} new` : 'Activity'}
          className="flex min-w-0 items-center gap-2 text-[12px] leading-3 font-semibold tracking-[0.3px] text-pogo-400 uppercase no-underline hover:text-pogo-100 hover:no-underline"
        >
          <BellIcon />
          {/* Con novedades cuenta cuantas; sin ellas, el nombre de la seccion */}
          <span className={unread > 0 ? 'text-lime' : ''}>{unread > 0 ? `${unread} new` : 'Activity'}</span>
        </Link>
        <Link
          to="/perfil/ajustes"
          onClick={onClose}
          className="flex shrink-0 items-center gap-2 text-[12px] leading-3 font-semibold tracking-[0.3px] text-pogo-400 uppercase no-underline hover:text-pogo-100 hover:no-underline"
        >
          <GearIcon />
          Settings
        </Link>
      </div>
    </div>
    </div>
  )
}
