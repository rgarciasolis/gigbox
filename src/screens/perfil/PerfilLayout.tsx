import { Outlet, useLocation } from 'react-router-dom'
import { DarkPanel, Light, PogoTabs } from '@/components/pogo'

// Pestanas del Figma (Profile). Las demas secciones (reseñas, tags, estadisticas, ajustes...) siguen
// colgando de /perfil y se abren desde sus enlaces; ahi no hay pestaña activa. Activity ya no es pestaña:
// sus ultimos 10 van al final de Profile y "ver todo" abre /perfil/actividad.
const TABS = [
  { to: '/perfil', label: 'Profile', end: true },
  { to: '/perfil/historico', label: 'Diary' },
  { to: '/perfil/wishlist', label: 'Want to go' },
  { to: '/perfil/listas', label: 'Lists' },
]

export function PerfilLayout() {
  const { pathname } = useLocation()
  // El resumen pinta su propia cabecera y panel; el resto de secciones van en el panel oscuro bajo las pestanas.
  const pogo = pathname === '/perfil' || pathname === '/perfil/'
  return (
    <>
      <Light>
        <PogoTabs items={TABS} variant="tight" />
      </Light>
      {pogo ? (
        <Outlet />
      ) : (
        <DarkPanel>
          <Outlet />
        </DarkPanel>
      )}
    </>
  )
}
