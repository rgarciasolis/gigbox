import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { MonthCalendar } from '@/components/MonthCalendar'
import { Async, Empty, GigList, GigRow, GoingButton, Tabs } from '@/components/ui'
import { Page } from '@/components/pogo'
import { lineup } from '@/domain/format'
import { useVenue } from '@/queries'

export function Sala() {
  const { id = '' } = useParams()
  const q = useVenue(id)
  const [view, setView] = useState<'list' | 'calendar'>('list')
  return (
    <Async query={q}>
      {({ venue, upcoming, past }) => (
        <Page
          title={venue.name}
          parent={{ to: '/venues', label: 'Venues' }}
          meta={
            <div>
              {venue.address ? `${venue.address}, ` : ''}
              {venue.city} ({venue.country})
            </div>
          }
        >
          <h2>Upcoming gigs</h2>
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
              <Empty>No upcoming gigs at this venue.</Empty>
            ) : view === 'list' ? (
              <GigList>
                {upcoming.map((s) => (
                  <GigRow key={s.gig.id} s={s} actions={<GoingButton gig={s} />} />
                ))}
              </GigList>
            ) : (
              <MonthCalendar
                items={upcoming.map((s) => ({
                  id: s.gig.id,
                  date: s.gig.startsAt,
                  label: lineup(s.artists),
                  to: `/conciertos/${s.gig.id}`,
                }))}
              />
            )}
          </div>

          <h2>Latest gigs</h2>
          {past.length === 0 ? (
            <Empty>No past gigs at this venue yet.</Empty>
          ) : (
            <GigList>
              {past.map((s) => (
                <GigRow key={s.gig.id} s={s} />
              ))}
            </GigList>
          )}
        </Page>
      )}
    </Async>
  )
}
