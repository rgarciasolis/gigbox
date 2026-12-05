import { SubBack } from '@/components/pogo'
import { ActivityList } from '@/screens/perfil/ActivityList'

/** Vista Activity del perfil: toda mi actividad, con las mismas filas que el bloque de Profile. */
export function Actividad() {
  return (
    <div>
      <SubBack to="/perfil" label="Profile" />
      <h1>Activity</h1>
      <ActivityList />
    </div>
  )
}
