import { Link, useNavigate } from 'react-router-dom'
import { Avatar } from '@/components/ui'
import { CloseIcon, GearIcon } from '@/components/pogo'
import { Logo, MENU_ITEMS } from '@/components/Layout'
import { useCurrentUser, useFacets } from '@/queries'

/** 123200 -> "123.2 K"; menos de mil se deja tal cual. */
function compact(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)} K` : String(n)
}

/** Pantalla Menu (movil): fondo zinc-950, destinos en titulos de 48 px y contadores de Gigs y Venues. */
export function Menu() {
  const navigate = useNavigate()
  const facets = useFacets()
  const me = useCurrentUser().data
  const counts: Record<string, string | null> = {
    gigs: facets.data ? compact(facets.data.gigCount) : null,
    venues: facets.data ? compact(facets.data.venues.length) : null,
  }
  const title =
    'font-[family-name:var(--font-menu)] text-[48px] leading-[48px] font-black tracking-[1px] text-pogo-200 capitalize no-underline hover:no-underline'
  return (
    <div className="relative flex min-h-dvh flex-col items-center bg-pogo-950 text-pogo-200">
      <div className="relative flex h-[96px] w-full max-w-[393px] items-start justify-center pt-[52px]">
        <Link to="/" aria-label="Pogo, home" className="text-pogo-200 no-underline hover:no-underline">
          <Logo />
        </Link>
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
          className="absolute top-12 right-4 !border-0 !bg-transparent !p-0 text-pogo-200"
        >
          <CloseIcon />
        </button>
      </div>
      <nav aria-label="Menu" className="flex flex-1 flex-col items-center justify-center gap-[46px] pb-5">
        {MENU_ITEMS.map((m) => (
          <Link key={m.to} to={m.to} className={`${title} relative block`}>
            {m.label}
            {/* Contador en absoluto: no afecta a la alineacion ni a la altura del elemento */}
            {m.count && counts[m.count] && (
              <span className="absolute top-0 left-full ml-1 font-sans text-[16px] leading-4 font-semibold tracking-normal whitespace-nowrap text-pogo-300">
                {counts[m.count]}
              </span>
            )}
          </Link>
        ))}
      </nav>
      <div className="flex w-full max-w-[393px] items-center justify-between px-4 pb-6">
        {me && (
          <Link
            to="/perfil"
            className="flex min-w-0 items-center gap-2 text-[16px] leading-4 font-semibold text-pogo-100 no-underline hover:no-underline"
          >
            <span className="[&>span]:!size-12 [&>span]:!text-[16px] [&>span]:!leading-[48px]">
              <Avatar user={me} size={48} />
            </span>
            <span className="truncate">@{me.username}</span>
          </Link>
        )}
        <Link
          to="/perfil/ajustes"
          className="flex shrink-0 items-center gap-2 text-[12px] leading-3 font-semibold tracking-[0.3px] text-pogo-400 uppercase no-underline hover:text-pogo-100 hover:no-underline"
        >
          <GearIcon />
          Settings
        </Link>
      </div>
    </div>
  )
}
