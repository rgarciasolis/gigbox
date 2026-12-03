import { Outlet, useLocation } from 'react-router-dom'
import { DarkPanel, Light, PogoTabs } from '@/components/pogo'
import { OwnProfileHeader } from '@/screens/perfil/PerfilResumen'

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
  // La cabecera del perfil va siempre arriba y las pestañas debajo; el resumen pinta su propio panel y el resto
  // de secciones van en el panel oscuro.
  const pogo = pathname === '/perfil' || pathname === '/perfil/'
  return (
    <>
      <Light className="!pt-8 md:!pt-10">
        <div className="flex flex-col gap-6">
          <OwnProfileHeader />
          <PogoTabs items={TABS} variant="tight" />
        </div>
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
