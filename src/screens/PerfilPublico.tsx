import { Navigate, useParams } from 'react-router-dom'
import { Async } from '@/components/ui'
import { useProfile } from '@/queries'
import { ProfileBody } from '@/screens/perfil/PerfilResumen'

/** Perfil de otra persona: mismo diseno que el perfil propio, con el boton Seguir. */
export function PerfilPublico() {
  const { id = '' } = useParams()
  const q = useProfile(id)
  if (q.data?.isMe) return <Navigate to="/perfil" replace />
  return <Async query={q}>{(p) => <ProfileBody p={p} mine={false} />}</Async>
}
