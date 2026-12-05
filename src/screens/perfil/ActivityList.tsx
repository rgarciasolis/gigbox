import { ActivityRow, shortName } from '@/components/pogo'
import { Async, Empty } from '@/components/ui'
import { formatDate } from '@/domain/format'
import type { ActivityEntry } from '@/domain/types'
import { useMyActivity } from '@/queries'

function verb(a: ActivityEntry) {
  if (a.type === 'like_received') return `${shortName(a.actor!)} liked your review of`
  return a.type === 'wishlist_add' ? 'Going to' : a.type === 'review' ? 'Reviewed' : 'Went to'
}

/** Mi actividad (incluye los me gusta recibidos). Con `limit`, solo las ultimas. */
export function ActivityList({ limit }: { limit?: number }) {
  const q = useMyActivity()
  return (
    <Async query={q}>
      {(list) =>
        list.length === 0 ? (
          <Empty>No activity yet.</Empty>
        ) : (
          <ul className="enter-rows m-0 list-none p-0">
            {list.slice(0, limit).map((a) => (
              <ActivityRow
                key={a.id}
                to={`/conciertos/${a.gig.gig.id}`}
                verb={verb(a)}
                title={a.gig.artists.map((x) => x.name).join(' + ')}
                date={formatDate(a.createdAt)}
              />
            ))}
          </ul>
        )
      }
    </Async>
  )
}
