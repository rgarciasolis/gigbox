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
      <div role="group" aria-label="Filtrar por tag" className="flex flex-wrap gap-2">
        {[{ id: '', name: 'Todos' }, ...(tags.data ?? [])].map((t) => {
          const on = (tagId ?? '') === t.id
          return (
            <button
              key={t.id || 'all'}
              type="button"
              aria-pressed={on}
              onClick={() => setParams(t.id ? { tag: t.id } : {})}
              className={`!rounded-full !border !px-4 !py-2 !text-[12px] !leading-3 ${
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
              'Ningún concierto tiene este tag.'
            ) : (
              <>
                Todavía no has marcado ningún concierto. <Link to="/buscar/gigs">Buscar conciertos pasados</Link>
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
                      Tu nota: {formatRating(a.attendance.rating)}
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
