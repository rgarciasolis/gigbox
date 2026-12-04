import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { UseQueryResult } from '@tanstack/react-query'
import type { GigSummary, ReviewView, User, UserSummary } from '@/domain/types'
import { formatRating } from '@/domain/format'
import {
  CONCERT_ROW,
  ChevronRight,
  GigHead,
  HeartIcon,
  ReviewItem,
  VoyButton,
} from '@/components/pogo'

import {
  useFollow,
  useFollowArtist,
  useFollowedArtistIds,
  useSetLike,
  useUnfollow,
  useUnfollowArtist,
} from '@/queries'

// ---------------------------------------------------------------- Estados de carga

export function Loading({ label = 'Loading...' }: { label?: string }) {
  return <p className="muted">{label}</p>
}

export function ErrorBox({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const msg = error instanceof Error ? error.message : 'Something went wrong.'
  return (
    <div className="box" role="alert">
      <p>Error: {msg}</p>
      {onRetry && <button onClick={onRetry}>Reintentar</button>}
    </div>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="muted">{children}</p>
}

/** Pinta los estados de una query (cargando, error, vacio) y delega los datos en children. */
export function Async<T>({
  query,
  isEmpty,
  empty,
  children,
}: {
  query: UseQueryResult<T>
  isEmpty?: (data: T) => boolean
  empty?: ReactNode
  children: (data: T) => ReactNode
}) {
  if (query.isPending) return <Loading />
  if (query.isError) return <ErrorBox error={query.error} onRetry={() => query.refetch()} />
  if (isEmpty?.(query.data)) return <Empty>{empty ?? 'Nothing to show yet.'}</Empty>
  return <>{children(query.data)}</>
}

export function MutationError({ error }: { error: unknown }) {
  if (!error) return null
  return (
    <p role="alert">
      Error: {error instanceof Error ? error.message : 'That didn’t work. Try again.'}
    </p>
  )
}

// ---------------------------------------------------------------- Piezas pequenas

export function Avatar({ user, size = 40 }: { user: Pick<User, 'displayName'>; size?: number }) {
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, lineHeight: `${size}px` }}
      className="inline-block shrink-0 rounded-full bg-[var(--zinc-200)] text-center font-bold"
    >
      {user.displayName.charAt(0).toUpperCase()}
    </span>
  )
}

export function Tabs<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div className="row" role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function useDebounced<T>(value: T, ms = 300): T {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return v
}

export function UserLink({ user }: { user: Pick<User, 'id' | 'displayName'> }) {
  return <Link to={`/u/${user.id}`}>{user.displayName}</Link>
}

// ---------------------------------------------------------------- Acciones rapidas

export function LikeButton({ gig }: { gig: GigSummary }) {
  const like = useSetLike()
  // El me gusta acompana a la puntuacion: solo en conciertos pasados a los que fui.
  if (!gig.isPast || !gig.attendedByMe) return null
  return (
    <button
      type="button"
      aria-pressed={gig.likedByMe}
      aria-label={gig.likedByMe ? 'Unlike' : 'Like'}
      className="grid !h-[43px] !w-[43px] place-items-center !rounded-lg !border-0 !bg-transparent !p-0 text-lime hover:!bg-pogo-900 hover:!text-lime"
      disabled={like.isPending}
      onClick={() => like.mutate({ gigId: gig.gig.id, liked: !gig.likedByMe })}
    >
      <HeartIcon filled={gig.likedByMe} />
    </button>
  )
}

/** "Voy": unica accion para guardar un concierto futuro en la Wishlist (lima; con borde si ya esta guardado). */
export function GoingButton({ gig }: { gig: GigSummary }) {
  if (gig.isPast) return null
  return <VoyButton gig={gig} />
}

export function FollowButton({ userId, isFollowing }: { userId: string; isFollowing: boolean }) {
  const follow = useFollow()
  const unfollow = useUnfollow()
  const busy = follow.isPending || unfollow.isPending
  return isFollowing ? (
    <button disabled={busy} onClick={() => unfollow.mutate(userId)}>
      Unfollow
    </button>
  ) : (
    <button disabled={busy} onClick={() => follow.mutate(userId)}>
      Follow
    </button>
  )
}

export function FollowArtistButton({ artistId }: { artistId: string }) {
  const ids = useFollowedArtistIds()
  const follow = useFollowArtist()
  const unfollow = useUnfollowArtist()
  if (!ids.data) return null
  const busy = follow.isPending || unfollow.isPending
  return ids.data.includes(artistId) ? (
    <button disabled={busy} onClick={() => unfollow.mutate(artistId)}>
      Unfollow
    </button>
  ) : (
    <button disabled={busy} onClick={() => follow.mutate(artistId)}>
      Follow
    </button>
  )
}

// ---------------------------------------------------------------- Filas y tarjetas

/** Lugar del concierto: 📍 sala, ciudad. */
export function Venue({ gig, className }: { gig: GigSummary; className?: string }) {
  return (
    <div className={className}>
      <span aria-hidden>📍 </span>
      <Link to={`/salas/${gig.venue.id}`}>{gig.venue.name}</Link>, {gig.venue.city}
    </div>
  )
}

/** Fila de concierto con el diseno Pogo: fecha | titulo, sala y nota | acciones y flecha. Hover de escritorio en zinc-900. */
export function GigRow({
  s,
  actions,
  note,
  hideWishlistStatus,
  inline,
}: {
  s: GigSummary
  actions?: ReactNode
  note?: ReactNode
  hideWishlistStatus?: boolean
  /** Accion de un solo icono: tambien en movil va dentro de la fila, a la derecha. */
  inline?: boolean
}) {
  const status = [
    s.isPast ? `Avg rating ${formatRating(s.avgRating)} · ${s.attendeeCount} ${s.attendeeCount === 1 ? 'person' : 'people'} went` : null,
    s.attendedByMe ? 'Went' : null,
    s.inMyWishlist && !hideWishlistStatus ? 'In your wishlist' : null,
    s.likedByMe && s.isPast && s.attendedByMe ? 'Like' : null,
  ].filter(Boolean)
  const line = [note, status.length > 0 ? status.join(' · ') : null].filter(Boolean)
  return (
    <li className={`${CONCERT_ROW} m-0 list-none`}>
      <div className={inline ? 'flex items-center gap-2 md:gap-4' : 'flex flex-col gap-3 md:flex-row md:items-center md:gap-4'}>
        <GigHead
          s={s}
          note={
            line.length > 0
              ? line.map((l, i) => (
                  <span key={i}>
                    {i > 0 && ' · '}
                    {l}
                  </span>
                ))
              : undefined
          }
        />
        {actions && <div className={`flex flex-wrap items-center gap-2 ${inline ? 'shrink-0 justify-end' : ''}`}>{actions}</div>}
        <ChevronRight className="hidden shrink-0 text-pogo-400 transition-colors group-hover:text-pogo-100 md:ml-0 md:block" />
      </div>
    </li>
  )
}

export function GigList({ children }: { children: ReactNode }) {
  return <ul className="enter-rows m-0 flex list-none flex-col gap-6 p-0 md:gap-2">{children}</ul>
}

/** Resena con el diseno Pogo. Con `hideGig` solo muestra autor y texto (p. ej. dentro de la ficha del concierto). */
export function ReviewCard({
  r,
  footer,
  hideGig,
}: {
  r: ReviewView
  footer?: ReactNode
  hideGig?: boolean
}) {
  return <ReviewItem r={r} footer={footer} hideGig={hideGig} />
}

export function UserRow({ s }: { s: UserSummary }) {
  return (
    <li className={`${CONCERT_ROW} m-0 flex list-none items-center gap-4 md:[&:hover>button:not(:hover)]:!bg-pogo-700`}>
      <Link
        to={`/u/${s.user.id}`}
        className="flex min-w-0 flex-1 items-center gap-4 no-underline hover:no-underline"
      >
        <Avatar user={s.user} size={48} />
        <div className="min-w-0">
          <div className="truncate text-[20px] leading-6 text-pogo-100">{s.user.displayName}</div>
          <div className="truncate text-[12px] leading-4 text-pogo-400">
            @{s.user.username} · {s.user.city} · {s.concertsTotal} gigs
          </div>
        </div>
      </Link>
      <FollowButton userId={s.user.id} isFollowing={s.isFollowing} />
    </li>
  )
}
