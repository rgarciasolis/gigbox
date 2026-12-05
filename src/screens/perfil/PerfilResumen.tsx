import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Async, Avatar, FollowButton, MutationError } from '@/components/ui'
import {
  ActivityRow,
  BackBar,
  DarkPanel,
  EmptyNote,
  GearIcon,
  Light,
  ListRow, ROW_LIST,
  PanelRule,
  Section,
  Stat,
  TextGigRow,
} from '@/components/pogo'
import { formatDate } from '@/domain/format'
import type { ProfileView as ProfileData } from '@/domain/types'
import {
  useCurrentUser,
  useFavoriteIds,
  useLists,
  useMyAttendances,
  useProfile,
  useSetFavorites,
} from '@/queries'
import { ActivityList } from '@/screens/perfil/ActivityList'
import { ArtistsBlock, StatsBlock } from '@/screens/perfil/ProfileBlocks'

export function PerfilResumen() {
  const me = useCurrentUser()
  return <Async query={me}>{(u) => <Resumen userId={u.id} />}</Async>
}

function Resumen({ userId }: { userId: string }) {
  const q = useProfile(userId)
  return <Async query={q}>{(p) => <ProfileBody p={p} mine />}</Async>
}

/**
 * Perfil (Figma Profile): avatar, usuario y cifras; panel oscuro con favoritos, recientes y listas.
 * Lo usan el perfil propio (`mine`, con edicion de favoritos y listas) y el de un contacto (con Seguir).
 */
export function ProfileHeader({ p, mine }: { p: ProfileData; mine: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 md:gap-6">
        <span className="md:[&>span]:!size-20 md:[&>span]:!text-[24px] md:[&>span]:!leading-[80px]">
          <Avatar user={p.user} size={62} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-6">
          <div className="flex min-w-0 items-center gap-3">
          <p className="m-0 truncate text-[20px] leading-6 font-semibold tracking-[-0.4px] text-pogo-900 md:text-[24px]">
            @{p.user.username}
          </p>
          {mine && (
            <Link
              to="/perfil/ajustes"
              aria-label="Settings"
              className="flex shrink-0 text-pogo-500 no-underline transition-colors hover:text-pogo-900 hover:no-underline"
            >
              <GearIcon />
            </Link>
          )}
          </div>
          <div className="flex items-center gap-4">
            <Stat value={p.stats.following} label="Following" to={mine ? '/perfil/siguiendo' : undefined} />
            <Stat value={p.stats.followers} label="Followers" to={mine ? '/perfil/seguidores' : undefined} />
            <Stat value={p.stats.concertsTotal} label="Gigs" to={mine ? '/perfil/historico' : undefined} />
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2 text-pogo-900">
        <p className="m-0 text-[16px] leading-[19px] md:text-[18px] md:leading-6">
          {p.user.displayName} · {p.user.city}
        </p>
        {p.user.bio && (
          <p className="m-0 text-[14px] leading-[19px] md:max-w-[500px] md:text-[16px] md:leading-6">{p.user.bio}</p>
        )}
        {!mine && (
          <div className="mt-2">
            <FollowButton userId={p.user.id} isFollowing={p.isFollowing} />
          </div>
        )}
      </div>
    </div>
  )
}

/** Cabecera del perfil propio: la pinta `PerfilLayout` sobre las pestañas, en todas las secciones. */
export function OwnProfileHeader() {
  const me = useCurrentUser()
  return <Async query={me}>{(u) => <OwnHeader userId={u.id} />}</Async>
}

function OwnHeader({ userId }: { userId: string }) {
  const q = useProfile(userId)
  return <Async query={q}>{(p) => <ProfileHeader p={p} mine />}</Async>
}

/**
 * Perfil (Figma Profile): panel oscuro con favoritos, recientes y listas.
 * Lo usan el perfil propio (`mine`, con edicion de favoritos y listas; la cabecera la pone el layout con las
 * pestañas) y el de un contacto (con su cabecera y Seguir).
 */
export function ProfileBody({ p, mine }: { p: ProfileData; mine: boolean }) {
  const lists = useLists()
  const [editing, setEditing] = useState(false)
  return (
    <>
      {(
        <>
          {!mine && (
            <Light>
              <BackBar />
              <ProfileHeader p={p} mine={false} />
            </Light>
          )}
          <DarkPanel pt="pt-[38px]">
            <div>
              <div>
                <Section title="Favorites" arrow={false} gap="gap-6" listTop="mt-4 md:mt-6">
                  {editing ? (
                    <FavoritesEditor onDone={() => setEditing(false)} />
                  ) : p.favorites.length === 0 ? (
                    <EmptyNote>You haven't picked any favorites yet.</EmptyNote>
                  ) : (
                    <ul className="enter-rows m-0 flex list-none flex-col gap-6 p-0 md:gap-2">
                      {p.favorites.map((s) => (
                        <TextGigRow key={s.gig.id} s={s} />
                      ))}
                    </ul>
                  )}
                </Section>
                {mine && !editing && (
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="mt-4 !border-0 !bg-transparent !p-0 text-[12px] font-semibold text-pogo-400 underline"
                  >
                    Edit favorites
                  </button>
                )}
                <PanelRule />
              </div>
              <div>
                <Section title="Recent gigs" to={mine ? '/perfil/historico' : undefined} arrow={mine} listTop="mt-4 md:mt-6">
                  {p.latest.length === 0 ? (
                    <EmptyNote>You haven't logged any gigs yet.</EmptyNote>
                  ) : (
                    <ul className="enter-rows m-0 flex list-none flex-col gap-6 p-0 md:gap-2">
                      {p.latest.map((s) => (
                        <TextGigRow key={s.gig.id} s={s} chevron />
                      ))}
                    </ul>
                  )}
                </Section>
                {mine && (
                  <>
                    <PanelRule />
                    <StatsBlock stats={p.stats} />
                    <PanelRule />
                    <ArtistsBlock />
                    <PanelRule />
                  </>
                )}
                {mine && <Section title="Lists" to="/perfil/listas" gap="gap-0" listTop="mt-[10px]">
                  {!lists.data || lists.data.length === 0 ? (
                    <EmptyNote>You don't have any lists yet.</EmptyNote>
                  ) : (
                    <ul className={ROW_LIST}>
                      {lists.data.map((l) => (
                        <ListRow key={l.id} to={`/listas/${l.id}`} title={l.title} count={l.items.length} />
                      ))}
                    </ul>
                  )}
                </Section>}
                <div className="h-8 md:h-12" />
                <Section title="Activity" to={mine ? '/perfil/actividad' : undefined} arrow={mine} gap="gap-0" listTop="mt-[10px]">
                  {mine ? (
                    <ActivityList limit={5} />
                  ) : p.recentActivity.length === 0 ? (
                    <EmptyNote>No activity yet.</EmptyNote>
                  ) : (
                    <ul className="enter-rows m-0 list-none p-0">
                      {p.recentActivity.slice(0, 10).map((a) => (
                        <ActivityRow
                          key={a.activity.id}
                          to={`/conciertos/${a.gig.gig.id}`}
                          verb={a.activity.type === 'wishlist_add' ? 'Going to' : a.activity.type === 'review' ? 'Reviewed' : 'Went to'}
                          title={a.gig.artists.map((x) => x.name).join(' + ')}
                          date={formatDate(a.activity.createdAt)}
                        />
                      ))}
                    </ul>
                  )}
                </Section>
              </div>
            </div>
          </DarkPanel>
        </>
      )}
    </>
  )
}

const MAX_FAVORITES = 5

function FavoritesEditor({ onDone }: { onDone: () => void }) {
  const ids = useFavoriteIds()
  const att = useMyAttendances()
  const save = useSetFavorites()
  const [selected, setSelected] = useState<string[] | null>(null)
  const current = selected ?? ids.data ?? []

  return (
    <div className="text-[14px] text-pogo-100">
      <p className="m-0 text-pogo-400">Pick up to {MAX_FAVORITES} gigs from your history.</p>
      <Async query={att} isEmpty={(d) => d.length === 0} empty="No gigs in your history yet.">
        {(list) => (
          <ul className="m-0 mt-3 flex list-none flex-col gap-3 p-0">
            {list.map((a) => {
              const checked = current.includes(a.gig.gig.id)
              return (
                <li key={a.attendance.id}>
                  <label className="m-0 flex items-center gap-2 font-normal">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={!checked && current.length >= MAX_FAVORITES}
                      onChange={(e) =>
                        setSelected(
                          e.target.checked
                            ? [...current, a.gig.gig.id]
                            : current.filter((x) => x !== a.gig.gig.id),
                        )
                      }
                    />
                    {a.gig.artists.map((x) => x.name).join(', ')} · {formatDate(a.gig.gig.startsAt)}
                  </label>
                </li>
              )
            })}
          </ul>
        )}
      </Async>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          disabled={save.isPending || selected === null}
          onClick={() => save.mutate(current, { onSuccess: onDone })}
        >
          Save
        </button>
        <button type="button" onClick={onDone}>
          Cancel
        </button>
      </div>
      <MutationError error={save.error} />
    </div>
  )
}
