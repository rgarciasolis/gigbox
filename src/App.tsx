import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from '@/components/Layout'
import { CommunityLayout, CommunityLists, CommunityReviews } from '@/screens/pogo/Community'
import { HomeConcerts, HomeLayout, HomeLists, HomeReviews } from '@/screens/pogo/Home'
import { Page } from '@/components/pogo'
import { Menu } from '@/screens/pogo/Menu'
import { Buscar } from '@/screens/pogo/Buscar'
import { BuscarVenues } from '@/screens/pogo/BuscarVenues'
import { BuscarGigs } from '@/screens/pogo/BuscarGigs'
import { Actividad } from '@/screens/perfil/Actividad'
import { Ficha } from '@/screens/Ficha'
import { Sala } from '@/screens/Sala'
import { Wishlist } from '@/screens/Wishlist'
import { ActividadWishlists } from '@/screens/ActividadWishlists'
import { Avisos } from '@/screens/Avisos'
import { PerfilLayout } from '@/screens/perfil/PerfilLayout'
import { PerfilResumen } from '@/screens/perfil/PerfilResumen'
import { Historico } from '@/screens/perfil/Historico'
import { Listas } from '@/screens/perfil/Listas'
import { Tags } from '@/screens/perfil/Tags'
import { Estadisticas } from '@/screens/perfil/Estadisticas'
import { Siguiendo, Seguidores } from '@/screens/perfil/Personas'
import { Artistas } from '@/screens/perfil/Artistas'
import { Ajustes } from '@/screens/perfil/Ajustes'
import { Suscripcion } from '@/screens/perfil/Suscripcion'
import { ListaDetalle } from '@/screens/ListaDetalle'
import { PerfilPublico } from '@/screens/PerfilPublico'
import { BuscarPersonas } from '@/screens/BuscarPersonas'

function NotFound() {
  return (
    <Page title="Page not found" parent={{ to: '/', label: 'Home' }}>
      <Link to="/">Back to Home</Link>
    </Page>
  )
}

export function App() {
  return (
    <Routes>
      {/* Menu a pantalla completa (movil), sin cabecera */}
      <Route path="menu" element={<Menu />} />
      <Route element={<Layout />}>
        {/* Pantallas con diseno Pogo */}
        <Route element={<HomeLayout />}>
          <Route index element={<HomeConcerts />} />
          <Route path="reviews" element={<HomeReviews />} />
          <Route path="lists" element={<HomeLists />} />
        </Route>
        <Route path="community" element={<CommunityLayout />}>
          <Route index element={<Navigate to="reviews" replace />} />
          <Route path="reviews" element={<CommunityReviews />} />
          <Route path="lists" element={<CommunityLists />} />
        </Route>
        <Route path="buscar" element={<Buscar />} />
        <Route path="venues" element={<BuscarVenues />} />
        <Route path="buscar/gigs" element={<BuscarGigs />} />
        <Route path="perfil" element={<PerfilLayout />}>
          <Route index element={<PerfilResumen />} />
          <Route path="historico" element={<Historico />} />
          <Route path="wishlist" element={<Wishlist />} />
          <Route path="actividad" element={<Actividad />} />
          <Route path="listas" element={<Listas />} />
          <Route path="resenas" element={<Navigate to="/perfil/historico" replace />} />
          <Route path="tags" element={<Tags />} />
          <Route path="estadisticas" element={<Estadisticas />} />
          <Route path="siguiendo" element={<Siguiendo />} />
          <Route path="seguidores" element={<Seguidores />} />
          <Route path="artistas" element={<Artistas />} />
          <Route path="ajustes" element={<Ajustes />} />
          <Route path="ajustes/suscripcion" element={<Suscripcion />} />
        </Route>
        {/* Resto de pantallas: marco Pogo (zona clara + panel oscuro) con el componente Page */}
        <Route>
          <Route path="conciertos" element={<Navigate to="/buscar/gigs" replace />} />
          <Route path="conciertos/:id" element={<Ficha />} />
          <Route path="salas/:id" element={<Sala />} />
          <Route path="wishlist" element={<Navigate to="/perfil/wishlist" replace />} />
          <Route path="actividad/wishlists" element={<ActividadWishlists />} />
          <Route path="actividad/resenas" element={<Navigate to="/community/reviews?filter=friends" replace />} />
          <Route path="avisos" element={<Avisos />} />
          <Route path="listas/:id" element={<ListaDetalle />} />
          <Route path="u/:id" element={<PerfilPublico />} />
          <Route path="personas" element={<BuscarPersonas />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  )
}
