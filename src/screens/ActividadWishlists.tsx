import { Async, GigList, GigRow, GoingButton } from '@/components/ui'
import { Page } from '@/components/pogo'
import { relativeTime } from '@/domain/format'
import { useContactWishlistAdds } from '@/queries'

export function ActividadWishlists() {
  const q = useContactWishlistAdds()
  return (
    <Page title="Latest gigs added by your friends" parent={{ to: '/', label: 'Home' }}>
      <Async query={q} isEmpty={(d) => d.length === 0} empty="Tus contactos no han añadido conciertos recientemente.">
        {(list) => (
          <GigList>
            {list.map((w) => (
              <GigRow
                key={w.user.id + w.gig.gig.id}
                s={w.gig}
                note={`${w.user.displayName} lo añadió ${relativeTime(w.addedAt)}`}
                actions={<GoingButton gig={w.gig} />}
              />
            ))}
          </GigList>
        )}
      </Async>
    </Page>
  )
}
