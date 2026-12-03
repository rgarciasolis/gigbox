import { Async, ReviewCard } from '@/components/ui'
import { Page } from '@/components/pogo'
import { useContactReviews } from '@/queries'

export function ActividadResenas() {
  const q = useContactReviews()
  return (
    <Page title="Latest reviews added by your friends" parent={{ to: '/reviews', label: 'Reviews' }}>
      <Async query={q} isEmpty={(d) => d.length === 0} empty="Tus contactos no han escrito reseñas recientemente.">
        {(list) => (
          <ul className="m-0 flex list-none flex-col gap-10 p-0 md:gap-12">
            {list.map((r) => (
              <ReviewCard key={r.attendance.id} r={r} />
            ))}
          </ul>
        )}
      </Async>
    </Page>
  )
}
