import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MonthCalendar } from '@/components/MonthCalendar'
import { Async, Empty, GigList, GigRow, MutationError, Tabs } from '@/components/ui'
import { TicketCheck, VoyButton } from '@/components/pogo'
import { lineup } from '@/domain/format'
import type { TicketStatus } from '@/domain/types'
import {
  useMarkAttended,
  useRemoveFromWishlist,
  useSetTicketStatus,
  useWishlist,
} from '@/queries'

export function Wishlist() {
  const q = useWishlist()
  const [view, setView] = useState<'list' | 'calendar'>('list')
  const setStatus = useSetTicketStatus()
  const remove = useRemoveFromWishlist()
  const attend = useMarkAttended()

  return (
    <div>
      <p className="muted m-0 mb-8">
        Your upcoming gigs. <Link to="/buscar/gigs">Find gigs</Link>
      </p>
      <Async
        query={q}
        isEmpty={(d) => d.length === 0}
        empty={
          <>
            Your wishlist is empty. Tap <strong>Going</strong> on an upcoming gig to save it.
          </>
        }
      >
        {(entries) => {
          const pending = entries.filter((e) => e.gig.isPast)
          const upcoming = entries.filter((e) => !e.gig.isPast)
          return (
            <>
              {pending.length > 0 && (
                <>
                  <h2>To confirm</h2>
                  <p className="muted">These gigs already happened. Did you go?</p>
                  <GigList>
                    {pending.map((e) => (
                      <GigRow
                        key={e.gig.gig.id}
                        s={e.gig}
                        actions={
                          <>
                            <button
                              
                              disabled={attend.isPending}
                              onClick={() => attend.mutate(e.gig.gig.id)}
                            >
                              Went
                            </button>
                            <button disabled={remove.isPending} onClick={() => remove.mutate(e.gig.gig.id)}>
                              Remove
                            </button>
                          </>
                        }
                      />
                    ))}
                  </GigList>
                </>
              )}

              <h2>Upcoming</h2>
              <Tabs
                value={view}
                onChange={setView}
                options={[
                  { value: 'list', label: 'List' },
                  { value: 'calendar', label: 'Calendar' },
                ]}
              />
              <div className="mt-6">
                {upcoming.length === 0 ? (
                  <Empty>No upcoming gigs saved.</Empty>
                ) : view === 'list' ? (
                  <GigList>
                    {upcoming.map((e) => (
                      <GigRow
                        key={e.gig.gig.id}
                        s={e.gig}
                        actions={
                          <>
                            <TicketCheck
                              on={e.item.ticketStatus === 'has_ticket'}
                              disabled={setStatus.isPending}
                              onChange={(on) =>
                                setStatus.mutate({
                                  gigId: e.gig.gig.id,
                                  status: (on ? 'has_ticket' : 'no_ticket') as TicketStatus,
                                })
                              }
                            />
                            <VoyButton gig={e.gig} variant="badge" />
                          </>
                        }
                        hideWishlistStatus
                      />
                    ))}
                  </GigList>
                ) : (
                  <MonthCalendar
                    items={upcoming.map((e) => ({
                      id: e.gig.gig.id,
                      date: e.gig.gig.startsAt,
                      label: lineup(e.gig.artists),
                      to: `/conciertos/${e.gig.gig.id}`,
                    }))}
                  />
                )}
              </div>
              <MutationError error={setStatus.error ?? remove.error ?? attend.error} />
            </>
          )
        }}
      </Async>
    </div>
  )
}
