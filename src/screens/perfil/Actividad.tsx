import { Link } from 'react-router-dom'
import { Async, Empty } from '@/components/ui'
import { formatDate } from '@/domain/format'
import { useCurrentUser, useProfile } from '@/queries'

/** Pestaña Activity del perfil: mi actividad reciente. */
export function Actividad() {
  const me = useCurrentUser()
  return <Async query={me}>{(u) => <Lista userId={u.id} />}</Async>
}

function Lista({ userId }: { userId: string }) {
  const q = useProfile(userId)
  return (
    <Async query={q}>
      {(p) =>
        p.recentActivity.length === 0 ? (
          <Empty>No activity yet.</Empty>
        ) : (
          <ul className="enter-rows m-0 flex list-none flex-col gap-4 p-0">
            {p.recentActivity.map((a) => (
              <li key={a.activity.id} className="text-[16px]">
                {a.activity.type === 'wishlist_add' ? 'Going to' : a.activity.type === 'review' ? 'Reviewed' : 'Went to'}{' '}
                <Link to={`/conciertos/${a.gig.gig.id}`}>{a.gig.artists.map((x) => x.name).join(', ')}</Link>{' '}
                <span className="text-pogo-500">({formatDate(a.activity.createdAt)})</span>
              </li>
            ))}
          </ul>
        )
      }
    </Async>
  )
}
