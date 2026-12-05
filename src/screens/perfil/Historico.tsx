import { Link, useSearchParams } from 'react-router-dom'
import { PanelRule, ReviewItem, Section } from '@/components/pogo'
import { Async, GigList, GigRow, LikeButton, MutationError } from '@/components/ui'
import { formatRating } from '@/domain/format'
import { useDeleteReview, useMyAttendances, useReviews, useTags } from '@/queries'

export function Historico() {
  const [params, setParams] = useSearchParams()
  const tagId = params.get('tag') ?? undefined
  const q = useMyAttendances(tagId)
  const tags = useTags()
  const reviews = useReviews('mine')
  const del = useDeleteReview()
  return (
    <div>
      <div role="group" aria-label="Filter by tag" className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
        {[{ id: '', name: 'All' }, ...(tags.data ?? [])].map((t) => {
          const on = (tagId ?? '') === t.id
          return (
            <button
              key={t.id || 'all'}
              type="button"
              aria-pressed={on}
              onClick={() => setParams(t.id ? { tag: t.id } : {})}
              className={`shrink-0 !rounded-full !border !px-4 !py-2 !text-[12px] !leading-3 whitespace-nowrap ${
                on
                  ? '!border-pogo-100 !bg-pogo-100 !text-pogo-900'
                  : '!border-pogo-700 !bg-transparent !text-pogo-100 hover:!bg-pogo-900'
              }`}
            >
              {t.name}
            </button>
          )
        })}
        <Link
          to="/perfil/tags"
          className="shrink-0 self-center px-2 py-2 text-[12px] leading-3 font-semibold whitespace-nowrap text-pogo-400 uppercase underline hover:text-pogo-100"
        >
          Edit tags
        </Link>
      </div>
      <div className="mt-6">
        <Async
          query={q}
          isEmpty={(d) => d.length === 0}
          empty={
            tagId ? (
              'No gigs with this tag.'
            ) : (
              <>
                You haven't marked any gigs yet. <Link to="/buscar/gigs">Find past gigs</Link>
              </>
            )
          }
        >
          {(list) => (
            <GigList>
              {list.map((a) => (
                <GigRow
                  key={a.attendance.id}
                  s={a.gig}
                  note={
                    <>
                      Your rating: {formatRating(a.attendance.rating)}
                      {a.tags.length > 0 && <> · {a.tags.map((t) => t.name).join(', ')}</>}
                    </>
                  }
                  actions={<LikeButton gig={a.gig} />}
                  inline
                />
              ))}
            </GigList>
          )}
        </Async>
      </div>
      {!tagId && (reviews.data?.length ?? 0) > 0 && (
        <>
          <PanelRule />
          <Section title="Your reviews" arrow={false}>
            <ul className="enter-rows m-0 flex list-none flex-col gap-10 p-0 md:gap-2">
              {reviews.data!.map((r) => (
                <ReviewItem
                  key={r.attendance.id}
                  r={r}
                  footer={
                    <span className="flex gap-4 text-[12px] leading-3 font-semibold">
                      <Link to={`/conciertos/${r.gig.gig.id}`} className="text-pogo-400 underline">
                        Edit
                      </Link>
                      <button
                        type="button"
                        disabled={del.isPending}
                        onClick={() => del.mutate(r.gig.gig.id)}
                        className="!border-0 !bg-transparent !p-0 !text-[12px] !leading-3 !font-semibold !normal-case !text-pogo-400 underline"
                      >
                        Delete
                      </button>
                    </span>
                  }
                />
              ))}
            </ul>
            <MutationError error={del.error} />
          </Section>
        </>
      )}
    </div>
  )
}
