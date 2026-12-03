import { Link, useNavigate } from 'react-router-dom'
import { CloseIcon, Dot } from '@/components/pogo'
import { Logo, MENU_ITEMS, useHasUnread } from '@/components/Layout'
import { useFacets } from '@/queries'

/** 123200 -> "123.2 K"; menos de mil se deja tal cual. */
function compact(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)} K` : String(n)
}

/** Pantalla Menu (movil): fondo zinc-950, destinos en titulos de 48 px y contadores de Gigs y Venues. */
export function Menu() {
  const navigate = useNavigate()
  const facets = useFacets()
  const hasUnread = useHasUnread()
  const counts: Record<string, string | null> = {
    gigs: facets.data ? compact(facets.data.gigCount) : null,
    venues: facets.data ? compact(facets.data.venues.length) : null,
  }
  const title =
    'font-[family-name:var(--font-display)] text-[48px] leading-[48px] font-black tracking-[1px] text-pogo-200 capitalize no-underline hover:no-underline'
  return (
    <div className="relative flex min-h-dvh flex-col items-center bg-pogo-950 text-pogo-200">
      <div className="relative flex h-[96px] w-full max-w-[393px] items-start justify-center pt-[52px]">
        <Link to="/" aria-label="Pogo, inicio" className="text-pogo-200 no-underline hover:no-underline">
          <Logo />
        </Link>
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
          className="absolute top-12 right-4 !border-0 !bg-transparent !p-0 text-pogo-200"
        >
          <CloseIcon />
        </button>
      </div>
      <nav aria-label="Menú" className="flex flex-1 flex-col items-center justify-center gap-[46px] pb-5">
        {MENU_ITEMS.map((m) => (
          <div key={m.to} className="relative flex flex-col items-center gap-1">
            <Link to={m.to} className={title}>
              {m.label}
            </Link>
            {m.count && counts[m.count] && (
              <span className="text-[16px] leading-4 font-semibold text-pogo-300">{counts[m.count]}</span>
            )}
            {m.label === 'Activity' && hasUnread && <Dot className="absolute top-[9px] -right-3" />}
          </div>
        ))}
      </nav>
    </div>
  )
}
