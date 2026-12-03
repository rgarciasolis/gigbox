import { Async, GigList, ReviewCard } from '@/components/ui'
import { Page } from '@/components/pogo'
import { useContactReviews } from '@/queries'

export function ActividadResenas() {
  const q = useContactReviews()
  return (
    <Page title="Latest reviews added by your friends" parent={{ to: '/reviews', label: 'Reviews' }}>
      <Async query={q} isEmpty={(d) => d.length === 0} empty="Tus contactos no han escrito reseñas recientemente.">
        {(list) => (
          <GigList>
            {list.map((r) => (
              <ReviewCard key={r.attendance.id} r={r} />
            ))}
          </GigList>
        )}
      </Async>
    </Page>
  )
}
