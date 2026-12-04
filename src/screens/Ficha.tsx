import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  Async,
  Empty,
  FollowArtistButton,
  GoingButton,
  LikeButton,
  MutationError,
  ReviewCard,
  UserLink,
} from '@/components/ui'
import { Page, PanelRule, ROW_LIST, TicketCheck } from '@/components/pogo'
import { RATING_STEPS, formatDateTime, formatRating, lineup } from '@/domain/format'
import type { GigDetail, TicketStatus } from '@/domain/types'
import {
  useAddToList,
  useDeleteReview,
  useGig,
  useLists,
  useMarkAttended,
  useRemoveFromList,
  useSetTicketStatus,
  useTags,
  useUnmarkAttended,
  useUpdateAttendance,
} from '@/queries'

export function Ficha() {
  const { id = '' } = useParams()
  const q = useGig(id)
  return (
    <Async query={q}>
      {(d) => (
        <Page
          title={lineup(d.artists)}
          parent={{ to: '/buscar/gigs', label: 'Gigs' }}
          meta={
            <>
              <div>{formatDateTime(d.gig.startsAt)}</div>
              <div>
                <Link to={`/salas/${d.venue.id}`} className="font-semibold underline">
                  {d.venue.name}
                </Link>
                , {d.venue.address ? `${d.venue.address}, ` : ''}
                {d.venue.city} ({d.venue.country})
              </div>
              <div className="text-pogo-500">
                {d.isPast ? (
                  <>
                    Nota media <b className="font-semibold text-pogo-900">{formatRating(d.avgRating)}</b> ·{' '}
                    {d.attendeeCount} asistentes
                  </>
                ) : (
                  'Upcoming gig'
                )}
              </div>
            </>
          }
        >
          <h2>Lineup</h2>
          <ul className={ROW_LIST}>
            {d.artists.map((a) => (
              <li
                key={a.id}
                className="m-0 flex list-none items-center justify-between gap-4"
              >
                <span className="text-[20px] leading-6 text-pogo-100">
                  {a.name} {a.genre && <span className="text-[14px] text-pogo-400">· {a.genre}</span>}
                </span>
                <FollowArtistButton artistId={a.id} />
              </li>
            ))}
          </ul>

          <PanelRule className="!my-8" />
          <div className="[&>h2]:!mt-0">
            <h2>Your actions</h2>
            <div className="enter flex flex-wrap items-center gap-2 md:gap-4">
              <GoingButton gig={d} />
              {d.isPast && <AttendedToggle d={d} />}
              <LikeButton gig={d} />
            </div>
            <div className="mt-4">{d.isPast ? <AttendedForm d={d} /> : <FutureActions d={d} />}</div>
          </div>
          <PanelRule className="!my-8" />
          <ListsPicker d={d} />
          <PanelRule className="!my-8" />
          <div className="[&>h2]:!mt-0">
            <h2>{d.isPast ? 'Friends who went' : 'Friends going'}</h2>
            {d.contacts.length === 0 ? (
              <Empty>None of your friends {d.isPast ? 'went' : 'have it in their wishlist'}.</Empty>
            ) : (
              <ul className="enter-rows m-0 flex list-none flex-col gap-2 p-0 text-[16px]">
                {d.contacts.map((c) => (
                  <li key={c.user.id}>
                    <UserLink user={c.user} />
                  </li>
                ))}
              </ul>
            )}
          </div>
          <PanelRule className="!my-8" />

          <h2 className="!mt-0">Reviews ({d.reviews.length})</h2>
          {d.reviews.length === 0 ? (
            <Empty>No reviews yet.</Empty>
          ) : (
            <ul className="enter-rows m-0 flex list-none flex-col gap-10 p-0 md:gap-8">
              {d.reviews.map((r) => (
                <ReviewCard key={r.attendance.id} r={r} hideGig />
              ))}
            </ul>
          )}
        </Page>
      )}
    </Async>
  )
}

function FutureActions({ d }: { d: GigDetail }) {
  const setStatus = useSetTicketStatus()
  if (!d.inMyWishlist) return <p className="muted">Tap Going to save it to your wishlist.</p>
  return (
    <div className="mt-4">
      <TicketCheck
        on={d.myTicketStatus === 'has_ticket'}
        disabled={setStatus.isPending}
        onChange={(on) =>
          setStatus.mutate({
            gigId: d.gig.id,
            status: (on ? 'has_ticket' : 'no_ticket') as TicketStatus,
          })
        }
      />
      <MutationError error={setStatus.error} />
    </div>
  )
}

/** "Fui" / "Remove Went": va en la misma linea que Like. */
function AttendedToggle({ d }: { d: GigDetail }) {
  const mark = useMarkAttended()
  const unmark = useUnmarkAttended()
  const att = d.myAttendance
  return (
    <>
      {att ? (
        <>
          <strong>Went.</strong>
          <button disabled={unmark.isPending} onClick={() => unmark.mutate(d.gig.id)}>
            Remove Went
          </button>
        </>
      ) : (
        <button disabled={mark.isPending} onClick={() => mark.mutate(d.gig.id)}>
          Went
        </button>
      )}
      <MutationError error={att ? unmark.error : mark.error} />
    </>
  )
}

function AttendedForm({ d }: { d: GigDetail }) {
  return d.myAttendance ? (
    <div className="mt-4">
      <AttendanceForm key={d.myAttendance.id} d={d} />
    </div>
  ) : null
}

function AttendanceForm({ d }: { d: GigDetail }) {
  const att = d.myAttendance!
  const update = useUpdateAttendance()
  const delReview = useDeleteReview()
  const tags = useTags()
  const [review, setReview] = useState(att.review ?? '')
  const [photoError, setPhotoError] = useState<string | null>(null)
  const patch = (p: Parameters<typeof update.mutate>[0]['patch']) => update.mutate({ gigId: d.gig.id, patch: p })

  return (
    <div className="box enter">
      <label htmlFor="rating">Your rating</label>
      <select
        id="rating"
        value={att.rating ?? ''}
        onChange={(e) => patch({ rating: e.target.value ? Number(e.target.value) : null })}
      >
        <option value="">No rating</option>
        {RATING_STEPS.map((r) => (
          <option key={r} value={r}>
            {formatRating(r)}
          </option>
        ))}
      </select>

      <label htmlFor="review">Your review</label>
      <textarea id="review" value={review} onChange={(e) => setReview(e.target.value)} />
      <div className="row mt-1">
        <button disabled={update.isPending || review === (att.review ?? '')} onClick={() => patch({ review })}>
          Save review
        </button>
        {att.review && (
          <button
            disabled={delReview.isPending}
            onClick={() => {
              delReview.mutate(d.gig.id)
              setReview('')
            }}
          >
            Delete review
          </button>
        )}
      </div>

      <label>Tags</label>
      <Async query={tags} isEmpty={(t) => t.length === 0} empty="No tags yet. Make some in Profile > Tags.">
        {(list) => (
          <div className="row">
            {list.map((t) => (
              <label
                key={t.id}
                style={{
                  display: 'inline-flex',
                  gap: 4,
                  fontWeight: 400,
                  margin: 0,
                }}
              >
                <input
                  type="checkbox"
                  checked={att.tagIds.includes(t.id)}
                  onChange={(e) =>
                    patch({
                      tagIds: e.target.checked ? [...att.tagIds, t.id] : att.tagIds.filter((x) => x !== t.id),
                    })
                  }
                />
                {t.name}
              </label>
            ))}
          </div>
        )}
      </Async>

      <label htmlFor="photo">Photo (simulated, saved only in this browser)</label>
      {att.photoUrl && (
        <p>
          <img src={att.photoUrl} alt="Your photo from the gig" style={{ maxWidth: '100%', maxHeight: 240 }} />
          <br />
          <button onClick={() => patch({ photoUrl: null })}>Remove photo</button>
        </p>
      )}
      <input
        id="photo"
        type="file"
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (!file) return
          if (file.size > 400 * 1024) {
            setPhotoError('That photo is too big for the MVP (400 KB max).')
            return
          }
          setPhotoError(null)
          const reader = new FileReader()
          reader.onload = () => patch({ photoUrl: String(reader.result) })
          reader.readAsDataURL(file)
        }}
      />
      {photoError && <p role="alert">{photoError}</p>}
      <MutationError error={update.error ?? delReview.error} />
    </div>
  )
}

function ListsPicker({ d }: { d: GigDetail }) {
  const lists = useLists()
  const add = useAddToList()
  const remove = useRemoveFromList()
  const [listId, setListId] = useState('')
  return (
    <div className="[&>h2]:!mt-0">
      <h2>Add to a list</h2>
      <Async
        query={lists}
        isEmpty={(l) => l.length === 0}
        empty={
          <>
            You don't have any lists. <Link to="/perfil/listas">Make a list</Link>
          </>
        }
      >
        {(all) => {
          const inLists = all.filter((l) => d.myListIds.includes(l.id))
          const available = all.filter((l) => !d.myListIds.includes(l.id))
          return (
            <>
              <div className="row enter">
                <select id="list" aria-label="Lista" value={listId} onChange={(e) => setListId(e.target.value)}>
                  <option value="">Pick a list</option>
                  {available.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.title}
                    </option>
                  ))}
                </select>
                <button
                  disabled={!listId || add.isPending}
                  onClick={() => {
                    add.mutate({ listId, gigId: d.gig.id })
                    setListId('')
                  }}
                >
                  Add
                </button>
              </div>
              {inLists.length > 0 && (
                <ul className="enter-rows">
                  {inLists.map((l) => (
                    <li key={l.id}>
                      In <Link to={`/listas/${l.id}`}>{l.title}</Link>{' '}
                      <button
                        className="link"
                        disabled={remove.isPending}
                        onClick={() => remove.mutate({ listId: l.id, gigId: d.gig.id })}
                      >
                        remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <MutationError error={add.error ?? remove.error} />
            </>
          )
        }}
      </Async>
    </div>
  )
}
