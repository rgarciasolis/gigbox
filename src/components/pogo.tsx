// Piezas del diseno Pogo (Figma "Pogo", pantallas moviles de 393 px). Medidas, tamanos de texto y
// colores tal cual el Figma; las clases `pogo-*` son los tokens de src/index.css.

import { useRef, useState, type ReactNode, type SVGProps } from 'react'
import { Link, NavLink } from 'react-router-dom'
import type { GigSummary, ReviewView, User } from '@/domain/types'
import { lineup } from '@/domain/format'
import { useAddToWishlist, useRemoveFromWishlist } from '@/queries'

// ---------------------------------------------------------------- Iconos (24 px, trazo fino)

const base: SVGProps<SVGSVGElement> = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.25,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

export const SearchIcon = () => (
  <svg {...base}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4 4" />
  </svg>
)

export const MenuIcon = () => (
  <svg {...base}>
    <path d="M10 7h10M6 12h14M12 17h8" />
  </svg>
)

export const ChevronRight = ({ className }: { className?: string }) => (
  <svg {...base} className={className}>
    <path d="m9 6 6 6-6 6" />
  </svg>
)

export const ChevronDown = () => (
  <svg {...base}>
    <path d="m6 9 6 6 6-6" />
  </svg>
)

/** Flecha de "ver todo" de las cabeceras de seccion: barra y flecha. */
export const ArrowBar = () => (
  <svg {...base} strokeWidth={1}>
    <path d="M6 9v6M9 12h10m-4-4 4 4-4 4" />
  </svg>
)

export const CloseIcon = () => (
  <svg {...base} width={32} height={32} viewBox="0 0 32 32" strokeWidth={1}>
    <path d="M6 6l20 20M26 6 6 26" />
  </svg>
)

/** Punto lima de "hay novedades". */
export function Dot({ className = '' }: { className?: string }) {
  return <span className={`block size-2 rounded-full bg-lime ring-1 ring-pogo-900/25 ${className}`} />
}

// ---------------------------------------------------------------- Estructura de pagina

/** Zona clara (cabecera de pagina): 16 px de margen y 24 px bajo la cabecera fija. */
export function Light({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1120px] px-4 pt-6 ${className}`}>{children}</div>
}

/** Panel oscuro a todo el ancho. Ocupa el resto de la pantalla. */
export function DarkPanel({
  children,
  pt = 'pt-8',
  className = '',
}: {
  children: ReactNode
  pt?: string
  className?: string
}) {
  return (
    <div className={`mt-6 flex-1 bg-pogo-950 pb-10 text-pogo-100 ${pt} ${className}`}>
      <div className="mx-auto w-full max-w-[1120px] px-4">{children}</div>
    </div>
  )
}

/** Titulo de pagina (24/24 semibold). */
export function PageTitle({ children }: { children: ReactNode }) {
  return <h1 className="m-0 p-0 text-[24px] leading-6 font-semibold tracking-[-0.4px] text-pogo-900">{children}</h1>
}

/** Cifra con etiqueta: "123 NEW GIGS". */
export function Stat({ value, label, to }: { value: ReactNode; label: string; to?: string }) {
  const inner = (
    <>
      <span className="text-[16px] leading-4 font-semibold text-pogo-900">{value}</span>
      <span className="text-[10px] leading-3 text-pogo-500 uppercase">{label}</span>
    </>
  )
  const cls = 'flex items-end gap-1 text-center no-underline hover:no-underline'
  return to ? (
    <Link to={to} className={cls}>
      {inner}
    </Link>
  ) : (
    <div className={cls}>{inner}</div>
  )
}

// ---------------------------------------------------------------- Pestanas segmentadas

export interface TabItem {
  to: string
  label: string
  end?: boolean
}

/**
 * Pestanas del Figma: pista gris (zinc-200, 40 px, radio 8) y pieza activa negra (zinc-950).
 * `wide` (Home): la pieza mide 121 px y los textos se reparten con 29 px de margen.
 * `tight` (Perfil): la pieza es el texto mas 16 px a cada lado.
 */
export function PogoTabs({ items, variant }: { items: TabItem[]; variant: 'wide' | 'tight' }) {
  const wide = variant === 'wide'
  return (
    <nav
      aria-label="Secciones"
      className={`relative flex h-10 items-center justify-between rounded-lg bg-pogo-200 md:max-w-[361px] ${wide ? 'px-[29px]' : 'px-4'}`}
    >
      {items.map((t, i) => {
        const first = i === 0
        const last = i === items.length - 1
        const pill = wide
          ? first
            ? 'left-[-29px] w-[121px]'
            : last
              ? 'right-[-29px] w-[121px]'
              : 'left-1/2 w-[121px] -translate-x-1/2'
          : '-inset-x-4'
        return (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            replace
            className={({ isActive }) =>
              `relative isolate flex h-full items-center text-[12px] leading-3 font-semibold uppercase no-underline hover:no-underline ${
                isActive ? 'text-pogo-200' : 'text-pogo-900'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <span aria-hidden className={`absolute inset-y-0 -z-10 rounded-lg bg-pogo-950 ${pill}`} />}
                {t.label}
              </>
            )}
          </NavLink>
        )
      })}
    </nav>
  )
}

// ---------------------------------------------------------------- Secciones del panel oscuro

/** Cabecera de seccion: 12 px semibold zinc-400 y flecha de "ver todo" (enlace si hay destino). */
export function SectionHeader({ title, to, arrow = true }: { title: string; to?: string; arrow?: boolean }) {
  const cls =
    'flex h-6 items-center gap-[3px] text-[12px] leading-3 font-semibold tracking-[0.1px] text-pogo-400 uppercase no-underline hover:no-underline'
  const inner = (
    <>
      {title}
      {arrow && <ArrowBar />}
    </>
  )
  return to ? (
    <Link to={to} className={cls}>
      {inner}
    </Link>
  ) : (
    <h2 className={`${cls} m-0 border-0 p-0`}>{inner}</h2>
  )
}

/** Seccion: cabecera, 10 px y lista con 24 px entre elementos. */
export function Section({
  title,
  to,
  arrow,
  children,
  gap = 'gap-6',
  listTop = 'mt-[10px]',
}: {
  title: string
  to?: string
  arrow?: boolean
  children: ReactNode
  gap?: string
  listTop?: string
}) {
  return (
    <section>
      <SectionHeader title={title} to={to} arrow={arrow} />
      <div className={`${listTop} flex flex-col ${gap}`}>{children}</div>
    </section>
  )
}

/** Separador entre secciones del panel: 24 px arriba y abajo. */
export const PanelRule = ({ className = '' }: { className?: string }) => (
  <hr className={`my-6 h-px border-0 bg-pogo-700 ${className}`} />
)

export function EmptyNote({ children }: { children: ReactNode }) {
  return <p className="m-0 text-[14px] leading-[19px] text-pogo-400 [&_a]:text-pogo-100 [&_a]:underline">{children}</p>
}

// ---------------------------------------------------------------- Filas de concierto y resena

const MONTHS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC']

/** "Elena Ruiz" -> "Elena R." */
export function shortName(user: Pick<User, 'displayName'>) {
  const [first, second] = user.displayName.trim().split(/\s+/)
  if (!second || second.endsWith('.')) return user.displayName.trim()
  return `${first} ${second.charAt(0).toUpperCase()}.`
}

/** Columna de fecha: mes, dia y ano en 54 px de alto, y filete vertical. */
function DateColumn({ iso }: { iso: string }) {
  const d = new Date(iso)
  return (
    <>
      <div className="flex h-[54px] shrink-0 flex-col items-center justify-between text-center whitespace-nowrap" aria-label={d.toLocaleDateString('es-ES')}>
        <span className="text-[12px] leading-3 text-pogo-400">{MONTHS[d.getMonth()]}</span>
        <span className="text-[14px] leading-[14px] text-pogo-100">{d.getDate()}</span>
        <span className="text-[12px] leading-3 text-pogo-400">{d.getFullYear()}</span>
      </div>
      <div aria-hidden className="h-[54px] w-px shrink-0 bg-pogo-700" />
    </>
  )
}

/** "@ The Fillmore (San Francisco)": sala en semibold. */
function VenueLine({ gig }: { gig: GigSummary }) {
  return (
    <p className="m-0 truncate text-[12px] text-pogo-400">
      @ <b className="font-semibold">{gig.venue.name}</b> ({gig.venue.city})
    </p>
  )
}

const REVEAL = 150 // px que se desplaza la fila al deslizar para ver "VOY"

/** Boton VOY: guarda el concierto futuro en la Wishlist (otra pulsacion lo quita). */
function VoyButton({ gig, onDone, compact }: { gig: GigSummary; onDone?: () => void; compact?: boolean }) {
  const add = useAddToWishlist()
  const remove = useRemoveFromWishlist()
  const busy = add.isPending || remove.isPending
  const on = gig.inMyWishlist
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={busy}
      onClick={() => {
        if (on) remove.mutate(gig.gig.id, { onSuccess: onDone })
        else add.mutate(gig.gig.id, { onSuccess: onDone })
      }}
      className={`!rounded-none !border !border-solid !border-lime !px-4 !font-normal uppercase ${
        compact ? '!py-1 !text-[14px] !leading-5' : '!py-2 !text-[20px] !leading-6'
      } ${on ? '!bg-lime !text-pogo-950' : '!bg-transparent !text-pogo-100'}`}
    >
      Voy
    </button>
  )
}

/**
 * Concierto de una lista del panel oscuro: fecha | titulo, sala y quien lo guardo | flecha.
 * En movil se desliza hacia la izquierda para ver VOY; desde 768 px VOY va siempre visible.
 */
export function GigItem({ s, note }: { s: GigSummary; note?: ReactNode }) {
  const [x, setX] = useState(0)
  const drag = useRef<{ startX: number; startOffset: number; moved: boolean } | null>(null)
  const canGo = !s.isPast
  const start = (e: React.PointerEvent) => {
    if (!canGo || window.matchMedia('(min-width: 768px)').matches) return
    drag.current = { startX: e.clientX, startOffset: x, moved: false }
  }
  const move = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.startX
    if (Math.abs(dx) > 6) d.moved = true
    if (d.moved) setX(Math.max(-REVEAL, Math.min(0, d.startOffset + dx)))
  }
  const end = () => {
    const d = drag.current
    if (!d) return
    if (d.moved) setX((cur) => (cur < -REVEAL / 3 ? -REVEAL : 0))
    window.setTimeout(() => (drag.current = null), 0)
  }
  return (
    <li className="relative m-0 list-none overflow-hidden md:overflow-visible">
      <div
        className="flex touch-pan-y items-center justify-between transition-transform duration-200 select-none md:!transform-none"
        style={{ transform: `translateX(${x}px)` }}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onClickCapture={(e) => {
          if (drag.current?.moved) e.preventDefault()
        }}
      >
        <Link
          to={`/conciertos/${s.gig.id}`}
          draggable={false}
          className="flex min-w-0 flex-1 items-center gap-2 text-pogo-100 no-underline hover:no-underline"
        >
          <DateColumn iso={s.gig.startsAt} />
          <div className="flex h-[54px] min-w-0 flex-1 flex-col justify-center gap-[2px]">
            <p className="m-0 truncate text-[20px] leading-6 text-pogo-100">{lineup(s.artists)}</p>
            <VenueLine gig={s} />
            {note && <p className="m-0 truncate text-[10px] leading-3 text-pogo-100">{note}</p>}
          </div>
        </Link>
        {canGo && (
          <div className="ml-4 hidden md:block">
            <VoyButton gig={s} compact />
          </div>
        )}
        <ChevronRight className="shrink-0 text-pogo-400 md:ml-2" />
      </div>
      {canGo && (
        <div
          className={`absolute top-1/2 left-[calc(100%-134px)] -translate-y-1/2 md:hidden ${x === 0 ? 'invisible' : ''}`}
          aria-hidden={x === 0}
        >
          <VoyButton gig={s} onDone={() => setX(0)} />
        </div>
      )}
    </li>
  )
}

/** Resena en el panel oscuro: cabecera del concierto, autor (16/19 zinc-400) y texto (14/19 zinc-200). */
export function ReviewItem({ r }: { r: ReviewView }) {
  return (
    <li className="m-0 flex list-none flex-col gap-4">
      <Link
        to={`/conciertos/${r.gig.gig.id}`}
        className="flex h-[54px] items-center gap-2 text-pogo-100 no-underline hover:no-underline"
      >
        <DateColumn iso={r.gig.gig.startsAt} />
        <div className="flex h-[54px] min-w-0 flex-1 flex-col justify-center gap-[2px]">
          <p className="m-0 truncate text-[20px] leading-6 text-pogo-100">{lineup(r.gig.artists)}</p>
          <VenueLine gig={r.gig} />
        </div>
      </Link>
      <div className="flex flex-col gap-2 text-[14px] leading-[19px]">
        <Link
          to={`/u/${r.user.id}`}
          className="text-[16px] leading-[19px] font-semibold text-pogo-400 no-underline hover:no-underline"
        >
          {r.user.displayName}
        </Link>
        <p className="m-0 text-[14px] leading-[19px] text-pogo-200">{r.attendance.review}</p>
      </div>
    </li>
  )
}

/** Fila de texto del panel (favoritos y recientes): "Neurosis @ The Fillmore (San Francisco)". */
export function TextGigRow({ s }: { s: GigSummary }) {
  return (
    <li className="m-0 list-none">
      <Link to={`/conciertos/${s.gig.id}`} className="text-[16px] text-pogo-100 no-underline hover:no-underline">
        {lineup(s.artists)}{' '}
        <span className="text-pogo-400">
          @ {s.venue.name} ({s.venue.city})
        </span>
      </Link>
    </li>
  )
}

/** Fila de lista con filetes arriba y abajo: titulo, "32 conciertos" y flecha. */
export function ListRow({ to, title, count }: { to: string; title: string; count: number }) {
  return (
    <li className="m-0 list-none border-t border-pogo-700 last:border-b">
      <Link
        to={to}
        className="flex h-[42px] items-center justify-between px-1 text-pogo-100 no-underline hover:no-underline"
      >
        <span className="text-[16px]">{title}</span>
        <span className="flex items-center gap-2">
          <span className="text-[10px] text-pogo-400">
            {count} {count === 1 ? 'concierto' : 'conciertos'}
          </span>
          <ChevronRight className="text-pogo-400" />
        </span>
      </Link>
    </li>
  )
}

// ---------------------------------------------------------------- Campos del buscador

const field = 'h-[59px] w-full rounded-lg !border-0 bg-pogo-200 px-4 text-[16px] leading-4 text-pogo-900'

export function TextField(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${field} placeholder:text-pogo-900 ${props.className ?? ''}`} />
}

export function SelectField({
  value,
  onChange,
  placeholder,
  children,
  label,
}: {
  value: string
  onChange: (v: string) => void
  placeholder: string
  children: ReactNode
  label: string
}) {
  return (
    <div className="relative">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${field} appearance-none !pr-12`}
      >
        <option value="">{placeholder}</option>
        {children}
      </select>
      <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-pogo-900">
        <ChevronDown />
      </span>
    </div>
  )
}
