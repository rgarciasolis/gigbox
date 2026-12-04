import { Link, Outlet, useSearchParams } from 'react-router-dom'
import { Async } from '@/components/ui'
import { DarkPanel, EmptyNote, FilterPills, Light, ListRow, ROW_LIST, PageTitle, PogoTabs, ReviewItem, shortName } from '@/components/pogo'
import type { CommunityListScope, CommunityReviewScope } from '@/domain/types'
import { useCommunityLists, useCommunityReviews, useHomeFeed } from '@/queries'

const TABS = [
  { to: '/community/reviews', label: 'Reviews' },
  { to: '/community/lists', label: 'Lists' },
]

/** Community: pestañas Reviews / Lists sobre el panel oscuro; cada una con su filtro en la URL (?filter=). */
export function CommunityLayout() {
  return (
    <>
      <Light className="flex flex-col">
        <div className="flex flex-col gap-8 md:gap-10">
          <PageTitle>Community</PageTitle>
          <PogoTabs items={TABS} variant="wide" />
        </div>
      </Light>
      <DarkPanel>
        <Outlet />
      </DarkPanel>
    </>
  )
}

const REVIEW_FILTERS: { value: CommunityReviewScope; label: string }[] = [
  { value: 'friends', label: 'Friends' },
  { value: 'popular', label: 'Popular' },
]
const LIST_FILTERS: { value: CommunityListScope; label: string }[] = [
  { value: 'friends', label: 'Friends' },
  { value: 'city', label: 'Your city' },
]

/** Lee ?filter= y lo limita a los valores validos (el primero es el de por defecto). */
function useFilter<T extends string>(options: { value: T }[]): [T, (v: T) => void] {
  const [params, setParams] = useSearchParams()
  const raw = params.get('filter')
  const value = options.find((o) => o.value === raw)?.value ?? options[0].value
  return [value, (v) => setParams({ filter: v }, { replace: true })]
}

export function CommunityReviews() {
  const [scope, setScope] = useFilter(REVIEW_FILTERS)
  const q = useCommunityReviews(scope)
  const feed = useHomeFeed()
  const noContacts = scope === 'friends' && feed.data && !feed.data.hasContacts
  return (
    <div className="flex flex-col gap-6">
      <FilterPills value={scope} onChange={setScope} options={REVIEW_FILTERS} />
      {noContacts ? (
        <EmptyNote>
          You're not following anyone yet. <Link to="/buscar">Find people</Link>
        </EmptyNote>
      ) : (
        <Async
          query={q}
          isEmpty={(d) => d.length === 0}
          empty={scope === 'friends' ? 'Your friends haven’t written any reviews lately.' : 'No reviews yet.'}
        >
          {(list) => (
            <ul className="enter-rows m-0 flex list-none flex-col gap-10 p-0 md:gap-2">
              {list.map((r) => (
                <ReviewItem key={r.attendance.id} r={r} />
              ))}
            </ul>
          )}
        </Async>
      )}
    </div>
  )
}

export function CommunityLists() {
  const [scope, setScope] = useFilter(LIST_FILTERS)
  const q = useCommunityLists(scope)
  const feed = useHomeFeed()
  const noContacts = scope === 'friends' && feed.data && !feed.data.hasContacts
  return (
    <div className="flex flex-col gap-6">
      <FilterPills value={scope} onChange={setScope} options={LIST_FILTERS} />
      {noContacts ? (
        <EmptyNote>
          You're not following anyone yet. <Link to="/buscar">Find people</Link>
        </EmptyNote>
      ) : (
        <Async
          query={q}
          isEmpty={(d) => d.length === 0}
          empty={scope === 'friends' ? 'Your friends haven’t shared any lists.' : 'No public lists in your city yet.'}
        >
          {(list) => (
            <ul className={ROW_LIST}>
              {list.map((l) => (
                <ListRow key={l.list.id} to={`/listas/${l.list.id}`} title={l.list.title} count={l.list.items.length} by={shortName(l.owner)} />
              ))}
            </ul>
          )}
        </Async>
      )}
    </div>
  )
}
