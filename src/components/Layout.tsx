import { lazy, Suspense } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useUnreadCount } from '@/queries'
import { Dot, MenuIcon, SearchIcon } from '@/components/pogo'

// Selector de datos (reales/dummy) del adaptador mock; se carga aparte y solo existe en modo mock.
const DatasetSwitch = lazy(() => import('@/data/mock/DatasetSwitch'))

/** Destinos del menu (pantalla Menu del Figma). En escritorio van en la cabecera. */
export const MENU_ITEMS = [
  { to: '/perfil', label: 'Profile', count: null },
  { to: '/buscar/gigs', label: 'Gigs', count: 'gigs' },
  { to: '/buscar', label: 'Venues', count: 'venues' },
  { to: '/avisos', label: 'Activity', count: null },
  { to: '/perfil/ajustes', label: 'Settings', count: null },
] as const

export function useHasUnread() {
  return (useUnreadCount().data ?? 0) > 0
}

/** Marca: logotipo en tipografia de titulos (24 px). */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`font-[family-name:var(--font-display)] text-[24px] leading-6 font-black tracking-[-0.5px] ${className}`}>
      POGO
    </span>
  )
}

/** Cabecera: marca a la izquierda; lupa y menu (con punto lima si hay novedades) a la derecha. */
export function Layout() {
  const hasUnread = useHasUnread()
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 bg-pogo-50">
        <div className="mx-auto flex h-14 max-w-[1120px] items-center justify-between px-4">
          <Link to="/" aria-label="Pogo, inicio" className="text-pogo-900 no-underline hover:no-underline">
            <Logo />
          </Link>
          <nav aria-label="Principal" className="flex items-center gap-4 text-pogo-900">
            <div className="mr-4 hidden items-center gap-6 md:flex">
              {MENU_ITEMS.map((m) => (
                <NavLink
                  key={m.to}
                  to={m.to}
                  end
                  className={({ isActive }) =>
                    `relative text-[12px] leading-3 font-semibold uppercase no-underline hover:no-underline ${
                      isActive ? 'text-pogo-900' : 'text-pogo-500'
                    }`
                  }
                >
                  {m.label}
                  {m.label === 'Activity' && hasUnread && <Dot className="absolute -top-1 -right-3" />}
                </NavLink>
              ))}
            </div>
            <Link to="/buscar" aria-label="Buscar" className="text-pogo-900">
              <SearchIcon />
            </Link>
            <Link
              to="/menu"
              aria-label={hasUnread ? 'Menú, hay novedades' : 'Menú'}
              className="relative text-pogo-900 md:hidden"
            >
              <MenuIcon />
              {hasUnread && <Dot className="absolute top-0 right-0" />}
            </Link>
          </nav>
        </div>
      </header>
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

/** Marco de las pantallas que aun no tienen diseno Pogo: columna centrada con margenes. */
export function Legacy() {
  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 pt-6 pb-16">
      <Outlet />
    </div>
  )
}
