import { ActivityRow, SubBack } from '@/components/pogo'
import { Async, Empty } from '@/components/ui'
import { formatDate } from '@/domain/format'
import { useCurrentUser, useProfile } from '@/queries'

/** Vista Activity del perfil: mi actividad reciente, con las mismas filas que el bloque de Profile. */
export function Actividad() {
  const me = useCurrentUser()
  return (
    <div>
      <SubBack to="/perfil" label="Profile" />
      <h1>Activity</h1>
      <Async query={me}>{(u) => <Lista userId={u.id} />}</Async>
    </div>
  )
}

function Lista({ userId }: { userId: string }) {
  const q = useProfile(userId)
  return (
    <Async query={q}>
      {(p) =>
        p.recentActivity.length === 0 ? (
          <Empty>No activity yet.</Empty>
        ) : (
          <ul className="enter-rows m-0 list-none p-0">
            {p.recentActivity.map((a) => (
              <ActivityRow
                key={a.activity.id}
                to={`/conciertos/${a.gig.gig.id}`}
                verb={a.activity.type === 'wishlist_add' ? 'Going to' : a.activity.type === 'review' ? 'Reviewed' : 'Went to'}
                title={a.gig.artists.map((x) => x.name).join(' + ')}
                date={formatDate(a.activity.createdAt)}
              />
            ))}
          </ul>
        )
      }
    </Async>
  )
}
