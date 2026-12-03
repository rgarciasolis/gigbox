import { Outlet, useLocation } from 'react-router-dom'
import { Light, PogoTabs } from '@/components/pogo'

// Pestanas del Figma (Profile). Las demas secciones (reseñas, tags, estadisticas, ajustes...) siguen
// colgando de /perfil y se abren desde sus enlaces; ahi no hay pestaña activa.
const TABS = [
  { to: '/perfil', label: 'Profile', end: true },
  { to: '/perfil/historico', label: 'Diary' },
  { to: '/perfil/wishlist', label: 'Want to go' },
  { to: '/perfil/actividad', label: 'Activity' },
  { to: '/perfil/listas', label: 'Lists' },
]

export function PerfilLayout() {
  const { pathname } = useLocation()
  // Solo el resumen tiene diseno Pogo completo (panel oscuro a todo el ancho); el resto va en la columna normal.
  const pogo = pathname === '/perfil' || pathname === '/perfil/'
  return (
    <>
      <Light className={pogo ? '' : 'pb-0'}>
        <PogoTabs items={TABS} variant="tight" />
      </Light>
      {pogo ? (
        <Outlet />
      ) : (
        <div className="mx-auto w-full max-w-[1120px] px-4 pt-8 pb-16 md:max-w-[840px]">
          <Outlet />
        </div>
      )}
    </>
  )
}
