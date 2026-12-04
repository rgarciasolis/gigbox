import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Page } from '@/components/pogo'
import { Async, GoingButton, Loading, MutationError, Tabs } from '@/components/ui'
import { formatDate, lineup, relativeTime } from '@/domain/format'
import type { NotificationTab, NotificationView } from '@/domain/types'
import { useFlag } from '@/flags'
import { useMarkAllRead, useMarkRead, useNotifications } from '@/queries'

export function Avisos() {
  const flag = useFlag('artistAlerts')
  const [picked, setPicked] = useState<NotificationTab | null>(null)
  if (flag.loading) return <Loading />
  // Sin Plus se abre en Interacciones; con Plus, en Artistas
  const tab: NotificationTab = picked ?? (flag.enabled ? 'artists' : 'interactions')

  return (
    <Page title="Activity">
      <Tabs
        value={tab}
        onChange={setPicked}
        options={[
          { value: 'artists', label: 'Artists (Plus)' },
          { value: 'interactions', label: 'Interactions' },
        ]}
      />
      <div className="mt-8">
        {tab === 'artists' && !flag.enabled ? <Locked /> : <Inbox key={tab} tab={tab} />}
      </div>
    </Page>
  )
}

function Locked() {
  return (
    <div className="box enter">
      <p>
        We'll tell you when an artist you follow announces a gig near you. It's a Plus feature.
      </p>
      <p>
        <Link to="/perfil/ajustes/suscripcion">See subscription</Link> ·{' '}
        <Link to="/perfil/artistas">Artists you follow</Link>
      </p>
    </div>
  )
}

function Inbox({ tab }: { tab: NotificationTab }) {
  const q = useNotifications(tab)
  const markAll = useMarkAllRead()
  const hasUnread = q.data?.some((v) => !v.notification.read) ?? false
  return (
    <>
      <div className="row mb-2 text-[14px]">
        <button disabled={!hasUnread || markAll.isPending} onClick={() => markAll.mutate(tab)}>
          Mark all as read
        </button>
      </div>
      <MutationError error={markAll.error} />
      <Async
        query={q}
        isEmpty={(d) => d.length === 0}
        empty={
          tab === 'artists'
            ? 'No artist alerts inside your radius. Follow artists from a gig page or widen the radius in Profile > Settings.'
            : 'No interactions yet.'
        }
      >
        {(list) => (
          <ul className="enter-rows m-0 list-none p-0">
            {list.map((v) => (
              <Item key={v.notification.id} v={v} />
            ))}
          </ul>
        )}
      </Async>
    </>
  )
}

function describe(v: NotificationView): { text: ReactNode; to: string } | null {
  const { notification: n, actor, gig, artist } = v
  switch (n.type) {
    case 'artist_gig_announced':
      if (!gig || !artist) return null
      return {
        text: (
          <>
            {artist.name} announced a gig at {gig.venue.name}, {gig.venue.city} ·{' '}
            {formatDate(gig.gig.startsAt)}
          </>
        ),
        to: `/conciertos/${gig.gig.id}`,
      }
    case 'review_like':
      if (!gig || !actor) return null
      return {
        text: (
          <>
            {actor.displayName} liked your review of {lineup(gig.artists)}
          </>
        ),
        to: `/conciertos/${gig.gig.id}`,
      }
    case 'new_follower':
      if (!actor) return null
      return { text: <>{actor.displayName} started following you</>, to: `/u/${actor.id}` }
  }
}

function Item({ v }: { v: NotificationView }) {
  const markRead = useMarkRead()
  const d = describe(v)
  if (!d) return null
  const n = v.notification
  const going = n.type === 'artist_gig_announced' && v.gig
  return (
    <li className="flex flex-col gap-2 border-b border-pogo-700 py-3 text-[14px] leading-5 md:flex-row md:items-center md:justify-between md:gap-4">
      <div className="min-w-0">
        <Link
          to={d.to}
          className={`text-[14px] leading-5 ${n.read ? '' : 'font-bold'}`}
          onClick={() => {
            if (!n.read) markRead.mutate(n.id)
          }}
        >
          {!n.read && <span aria-label="Unread">● </span>}
          {d.text}
        </Link>
        <div className="muted text-[14px] leading-5">{relativeTime(n.createdAt)}</div>
      </div>
      {going && (
        <div className="shrink-0">
          <GoingButton gig={v.gig!} />
        </div>
      )}
    </li>
  )
}
