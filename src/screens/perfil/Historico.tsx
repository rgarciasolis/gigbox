import { Link, useSearchParams } from 'react-router-dom'
import { Async, GigList, GigRow, LikeButton } from '@/components/ui'
import { formatRating } from '@/domain/format'
import { useMyAttendances, useTags } from '@/queries'

export function Historico() {
  const [params, setParams] = useSearchParams()
  const tagId = params.get('tag') ?? undefined
  const q = useMyAttendances(tagId)
  const tags = useTags()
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
                />
              ))}
            </GigList>
          )}
        </Async>
      </div>
    </div>
  )
}
