import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { Avatar } from '@/components/ui'
import { useCurrentUser, useUnreadCount } from '@/queries'
import { BellIcon, Dot, MenuIcon, SearchIcon } from '@/components/pogo'
import { Menu } from '@/screens/pogo/Menu'
import { useReveal } from '@/components/useReveal'
import { useSmoothScroll } from '@/components/useSmoothScroll'

// Selector de datos (reales/dummy) del adaptador mock; se carga aparte y solo existe en modo mock.
const DatasetSwitch = lazy(() => import('@/data/mock/DatasetSwitch'))

/** Destinos del menu (pantalla Menu del Figma). En escritorio van en la cabecera; perfil, Activity y Settings tienen su propio acceso. */
export const MENU_ITEMS = [
  { to: '/buscar/gigs', label: 'Gigs', count: 'gigs' },
  { to: '/venues', label: 'Venues', count: 'venues' },
  { to: '/community', label: 'Community', count: null },
] as const

/** Destinos de la cabecera de escritorio: Activity (campana) y Settings (perfil) tienen su propio icono. */
const HEADER_LABELS: string[] = ['Gigs', 'Venues', 'Community']

export function useHasUnread() {
  return (useUnreadCount().data ?? 0) > 0
}

/** Marca: logotipo trazado del Figma (artboard Home movil), en el color del texto. */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 72.75 18.48"
      width="72.75"
      height="18.48"
      fill="currentColor"
      role="img"
      aria-label="Pogo"
      className={`block ${className}`}
    >
      <path fillRule="nonzero" d="M 0 18.12 L 0 0.48 L 8.448 0.48 C 12.768 0.48 14.616 3 14.616 6.36 C 14.616 9.72 12.768 12.096 8.448 12.096 L 4.944 12.096 L 4.944 18.12 L 0 18.12 Z M 4.944 7.944 L 7.8 7.944 C 8.856 7.944 9.576 7.272 9.576 6.36 C 9.576 5.184 8.856 4.632 7.8 4.632 L 4.944 4.632 L 4.944 7.944 Z" />
      <path fillRule="nonzero" d="M 24.803 18.48 C 19.619 18.48 15.203 14.688 15.203 9.264 C 15.203 3.768 19.619 0 24.803 0 C 29.987 0 34.403 3.768 34.403 9.264 C 34.403 14.688 29.987 18.48 24.803 18.48 Z M 24.803 13.776 C 27.395 13.776 29.315 11.832 29.315 9.24 C 29.315 6.648 27.395 4.704 24.803 4.704 C 22.211 4.704 20.291 6.648 20.291 9.24 C 20.291 11.832 22.211 13.776 24.803 13.776 Z" />
      <path fillRule="nonzero" d="M 44.438 18.48 C 39.014 18.48 35.078 14.688 35.078 9.264 C 35.078 3.768 39.494 0 44.678 0 C 47.654 0 50.342 1.224 52.094 3.312 L 48.638 6.984 C 47.846 5.568 46.43 4.728 44.678 4.728 C 42.11 4.728 40.19 6.672 40.19 9.264 C 40.19 11.856 42.11 13.8 44.63 13.8 C 46.118 13.8 47.462 13.2 48.086 11.808 L 42.254 11.808 L 45.974 7.608 L 52.598 7.608 L 52.598 18.12 L 48.782 17.328 C 47.534 18.048 46.094 18.48 44.438 18.48 Z" />
      <path fillRule="nonzero" d="M 63.147 18.48 C 57.963 18.48 53.547 14.688 53.547 9.264 C 53.547 3.768 57.963 0 63.147 0 C 68.331 0 72.747 3.768 72.747 9.264 C 72.747 14.688 68.331 18.48 63.147 18.48 Z M 63.147 13.776 C 65.739 13.776 67.659 11.832 67.659 9.24 C 67.659 6.648 65.739 4.704 63.147 4.704 C 60.555 4.704 58.635 6.648 58.635 9.24 C 58.635 11.832 60.555 13.776 63.147 13.776 Z" />
    </svg>
  )
}

/** Cabecera: marca a la izquierda; lupa y menu (con punto lima si hay novedades) a la derecha. */
export function Layout() {
  useReveal()
  useSmoothScroll()
  const hasUnread = useHasUnread()
  const me = useCurrentUser().data
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const { key, pathname } = useLocation()
  // Al abrir otra vista se empieza arriba. Las pestanas (replace) y volver atras no mueven el scroll.
  const navType = useNavigationType()
  useLayoutEffect(() => {
    if (navType === 'PUSH') window.scrollTo(0, 0)
  }, [pathname])
  useEffect(closeMenu, [key, closeMenu])
  return (
    <div className="flex min-h-dvh flex-col bg-pogo-50">
      <header className="sticky top-0 z-20 bg-pogo-50">
        <div className="mx-auto flex h-14 max-w-[1120px] items-center justify-between px-4 md:h-24 md:max-w-[1256px]">
          <Link to="/" aria-label="Pogo, home" className="text-pogo-900 no-underline hover:no-underline">
            <Logo />
          </Link>
          <nav aria-label="Main" className="flex items-center gap-4 text-pogo-900 md:gap-4">
            <Link to="/buscar" aria-label="Search" className="text-pogo-900 transition-opacity hover:opacity-60">
              <SearchIcon />
            </Link>
            {/* En movil la campana vive en el menu (con su contador) y aqui van lupa, avatar y menu */}
            <NavLink
              to="/avisos"
              aria-label={hasUnread ? 'Activity, something new' : 'Activity'}
              className="relative hidden text-pogo-900 transition-opacity hover:opacity-60 md:block"
            >
              <BellIcon />
              {hasUnread && <Dot className="absolute top-0 right-0" />}
            </NavLink>
            {me && (
              <NavLink
                to="/perfil"
                end
                aria-label="Profile"
                className="flex text-pogo-900 transition-opacity hover:opacity-60 md:hidden"
              >
                <span className="[&>span]:!size-6 [&>span]:!text-[12px] [&>span]:!leading-6">
                  <Avatar user={me} size={24} />
                </span>
              </NavLink>
            )}
            <div className="hidden items-center gap-4 md:flex">
              {me && (
                <NavLink
                  to="/perfil"
                  end
                  className="flex items-center gap-2 text-[14px] leading-[14px] font-semibold tracking-[0.3px] text-pogo-900 uppercase no-underline transition-opacity hover:no-underline hover:opacity-60"
                >
                  <span className="[&>span]:!size-8 [&>span]:!text-[14px] [&>span]:!leading-8">
                    <Avatar user={me} size={32} />
                  </span>
                  <span className="underline">{me.username}</span>
                </NavLink>
              )}
              {MENU_ITEMS.filter((m) => HEADER_LABELS.includes(m.label)).map((m) => (
                <NavLink
                  key={m.to}
                  to={m.to}
                  end
                  className={({ isActive }) =>
                    `relative text-[14px] leading-[14px] font-semibold tracking-[0.3px] text-pogo-900 uppercase no-underline transition-opacity hover:no-underline hover:opacity-60 ${
                      isActive ? '!underline underline-offset-4' : ''
                    }`
                  }
                >
                  {m.label}
                </NavLink>
              ))}
            </div>
            <button
              type="button"
              aria-label="Menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
              className="!border-0 !bg-transparent !p-0 !text-pogo-900 md:hidden"
            >
              <span className="relative block">
                <MenuIcon />
                {hasUnread && <Dot className="absolute top-0 right-0" />}
              </span>
            </button>
          </nav>
        </div>
      </header>
      {menuOpen && <Menu onClose={closeMenu} />}
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
      {import.meta.env.VITE_DATA_ADAPTER !== 'real' && (
        <footer className="border-t border-pogo-200 bg-pogo-50">
          <div className="mx-auto max-w-[1120px] px-4 py-6">
            <Suspense fallback={null}>
              <DatasetSwitch />
            </Suspense>
          </div>
        </footer>
      )}
    </div>
  )
}
