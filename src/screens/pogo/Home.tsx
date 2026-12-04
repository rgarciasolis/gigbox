import { Link, Outlet, useMatch, useOutletContext } from 'react-router-dom'
import { Async } from '@/components/ui'
import {
  DarkPanel,
  EmptyNote,
  GigItem,
  Light,
  ListRow, ROW_LIST,
  PageTitle,
  PanelRule,
  PogoTabs,
  ReviewItem,
  Section,
  Stat,
  shortName,
} from '@/components/pogo'
import type { HomeFeed } from '@/domain/types'
import { useCurrentUser, useHomeFeed, useLists } from '@/queries'

const TABS = [
  { to: '/', label: 'Concerts', end: true },
  { to: '/reviews', label: 'Reviews' },
  { to: '/lists', label: 'Lists' },
]

/** Home: pestanas Concerts / Reviews / Lists, "Madrid Counter" con sus cifras y el panel de cada pestana. */
export function HomeLayout() {
  const feed = useHomeFeed()
  const me = useCurrentUser()
  const lists = useLists()
  const onReviews = useMatch('/reviews')
  const onLists = useMatch('/lists')
  const f = feed.data
  const city = f?.city ?? me.data?.city ?? ''
  return (
    <>
      <Light className="flex flex-col">
        <div className="md:order-2 md:mt-10">
          <PogoTabs items={TABS} variant="wide" />
        </div>
        <div className="mt-8 flex flex-col gap-2 md:order-1 md:mt-0 md:gap-4">
          <div className="flex items-center justify-between md:items-end">
            <PageTitle>{city ? `${city} Gigs` : 'Gigs'}</PageTitle>
            <Link to="/perfil/ajustes" className="text-[14px] leading-3 font-semibold text-pogo-500 capitalize underline transition-colors hover:text-pogo-900 md:pb-1">
              Change city
            </Link>
          </div>
          <div className="flex items-center gap-4">
            {onReviews ? (
              <Stat value={f?.counters.newReviews ?? '–'} label="New reviews" />
            ) : onLists ? (
              <Stat value={lists.data?.length ?? '–'} label="Your lists" to="/perfil/listas" />
            ) : (
              <>
                <Stat value={f?.counters.newGigs ?? '–'} label="New gigs" />
                <Stat value={f?.counters.inWishlist ?? '–'} label="In your wishlist" to="/perfil/wishlist" />
              </>
            )}
          </div>
        </div>
      </Light>
      <DarkPanel>
        <Async query={feed}>{(data) => <Outlet context={data} />}</Async>
      </DarkPanel>
    </>
  )
}

/** "Elena R., Julio R. y 32 más lo añadieron" */
function whoAdded(users: { displayName: string }[]) {
  const shown = users.slice(0, 2)
  const rest = users.length - shown.length
  const names = shown.map((u, i) => (
    <span key={i}>
      {i > 0 && ', '}
      <b className="font-semibold">{shortName(u)}</b>
    </span>
  ))
  return (
    <>
      {names}
      {rest > 0 ? ` and ${rest} more added it` : shown.length > 1 ? ' added it' : ' added it'}
    </>
  )
}

function useFeed() {
  return useOutletContext<HomeFeed>()
}

export function HomeConcerts() {
  const f = useFeed()
  return (
    <div>
      <Section title="Latest gigs added by your friends" to="/actividad/wishlists">
        {!f.hasContacts ? (
          <EmptyNote>
            You're not following anyone yet. <Link to="/buscar">Find people</Link>
          </EmptyNote>
        ) : f.friendsGigs.length === 0 ? (
          <EmptyNote>Your friends haven't added any gigs lately.</EmptyNote>
        ) : (
          <ul className="enter-rows m-0 flex list-none flex-col gap-6 p-0 md:gap-2">
            {f.friendsGigs.map((g) => (
              <GigItem key={g.gig.gig.id} s={g.gig} note={whoAdded(g.users)} />
            ))}
          </ul>
        )}
      </Section>
      <PanelRule />
      <div className="md:pt-0">
        <Section title="Latest gigs in your city" to={`/buscar/gigs?city=${encodeURIComponent(f.city)}`}>
          {f.latestInCity.length === 0 ? (
            <EmptyNote>No new gigs in your city.</EmptyNote>
          ) : (
            <ul className="enter-rows m-0 flex list-none flex-col gap-6 p-0 md:gap-2">
              {f.latestInCity.map((g) => (
                <GigItem key={g.gig.id} s={g} />
              ))}
            </ul>
          )}
        </Section>
      </div>
    </div>
  )
}

export function HomeReviews() {
  const f = useFeed()
  return (
    <div>
      <Section title="Latest reviews added by your friends" to="/community/reviews?filter=friends">
        {!f.hasContacts ? (
          <EmptyNote>
            You're not following anyone yet. <Link to="/buscar">Find people</Link>
          </EmptyNote>
        ) : f.friendsReviews.length === 0 ? (
          <EmptyNote>Your friends haven't written any reviews lately.</EmptyNote>
        ) : (
          <ul className="enter-rows m-0 flex list-none flex-col gap-10 p-0 md:gap-2">
            {f.friendsReviews.map((r) => (
              <ReviewItem key={r.attendance.id} r={r} />
            ))}
          </ul>
        )}
      </Section>
      <PanelRule roomy />
      <Section title="Popular reviews" to="/community/reviews?filter=popular">
        {f.popularReviews.length === 0 ? (
          <EmptyNote>No reviews yet.</EmptyNote>
        ) : (
          <ul className="enter-rows m-0 flex list-none flex-col gap-10 p-0 md:gap-2">
            {f.popularReviews.map((r) => (
              <ReviewItem key={r.attendance.id} r={r} />
            ))}
          </ul>
        )}
      </Section>
    </div>
  )
}

export function HomeLists() {
  const f = useFeed()
  return (
    <div>
      <Section title="Latest lists by your friends" to="/community/lists?filter=friends" gap="gap-0">
        {!f.hasContacts ? (
          <EmptyNote>
            You're not following anyone yet. <Link to="/buscar">Find people</Link>
          </EmptyNote>
        ) : f.friendsLists.length === 0 ? (
          <EmptyNote>Your friends haven't made any lists lately.</EmptyNote>
        ) : (
          <ul className={`enter-rows ${ROW_LIST}`}>
            {f.friendsLists.map((l) => (
              <ListRow key={l.list.id} to={`/listas/${l.list.id}`} title={l.list.title} count={l.list.items.length} by={shortName(l.owner)} />
            ))}
          </ul>
        )}
      </Section>
      <PanelRule />
      <Section title="Latest lists in your city" to="/community/lists?filter=city" gap="gap-0">
        {f.cityLists.length === 0 ? (
          <EmptyNote>No new lists in your city.</EmptyNote>
        ) : (
          <ul className={`enter-rows ${ROW_LIST}`}>
            {f.cityLists.map((l) => (
              <ListRow key={l.list.id} to={`/listas/${l.list.id}`} title={l.list.title} count={l.list.items.length} by={shortName(l.owner)} />
            ))}
          </ul>
        )}
      </Section>
    </div>
  )
}
