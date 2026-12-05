// Piezas del diseno Pogo (Figma "Pogo", pantallas moviles de 393 px). Medidas, tamanos de texto y
// colores tal cual el Figma; las clases `pogo-*` son los tokens de src/index.css.

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type SVGProps } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import type { GigSummary, ReviewView, User } from '@/domain/types'
import { lineup } from '@/domain/format'
import { useAddToWishlist, useRemoveFromWishlist, useToggleReviewLike } from '@/queries'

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

export const BellIcon = () => (
  <svg {...base}>
    <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </svg>
)

export const GearIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
)

export const ChevronRight = ({ className }: { className?: string }) => (
  <svg {...base} className={className}>
    <path d="m9 6 6 6-6 6" />
  </svg>
)

export const ChevronLeft = ({ className }: { className?: string }) => (
  <svg {...base} className={className}>
    <path d="m15 6-6 6 6 6" />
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

/** Casilla lima de "Voy a ir" (Figma: caja de 16 px con trazo de 1 px dentro del icono de 24). */
export const CheckBoxIcon = ({ className, checked = true }: { className?: string; checked?: boolean }) => (
  <svg {...base} strokeWidth={1} className={className}>
    <rect x="4" y="4" width="16" height="16" rx="2" />
    {checked && <path d="m9 12 2 2 4-4" />}
  </svg>
)

/** Check "Got a ticket" de un concierto de la Wishlist: casilla lima marcada o vacia, mismo estilo que "Wishlist". */
export function TicketCheck({
  on,
  disabled,
  onChange,
  label = 'Got a ticket',
}: {
  on: boolean
  disabled?: boolean
  onChange: (on: boolean) => void
  label?: string
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`flex items-center gap-1 !border-0 !bg-transparent !p-0 !text-[14px] !leading-3 !font-semibold !normal-case ${
        on ? '!text-pogo-100' : '!text-pogo-400'
      }`}
    >
      <CheckBoxIcon className="text-lime" checked={on} />
      {label}
    </button>
  )
}

/** Corazon de los "me gusta" de las resenas. */
export const HeartIcon = ({ filled }: { filled?: boolean }) => (
  <svg {...base} strokeWidth={1.25} fill={filled ? 'currentColor' : 'none'}>
    <path d="M12 19.5s-7-4.2-7-9.4A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.1c0 5.2-7 9.4-7 9.4Z" />
  </svg>
)

/** Icono de menu que se transforma en la X de cierre (caja de 32 px). Cerrado calca MenuIcon. */
export const MenuCloseIcon = ({ open }: { open: boolean }) => {
  const bar = 'absolute right-2 h-[1.25px] rounded-full bg-current transition-all duration-300 ease-out motion-reduce:transition-none'
  const cross = '!right-[6px] !top-[15.4px] !w-5'
  return (
    <span aria-hidden className="relative block size-8">
      <span className={`${bar} top-[10.4px] w-[10px] ${open ? `${cross} rotate-45` : ''}`} />
      <span className={`${bar} top-[15.4px] w-[14px] ${open ? 'opacity-0' : ''}`} />
      <span className={`${bar} top-[20.4px] w-2 ${open ? `${cross} -rotate-45` : ''}`} />
    </span>
  )
}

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
  return (
    <div className={`mx-auto w-full max-w-[1120px] px-4 pt-6 md:max-w-[840px] md:pt-8 ${className}`}>{children}</div>
  )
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
    <div
      className={`pogo-dark mt-6 flex-1 bg-pogo-950 pb-10 text-pogo-100 md:mt-16 md:pb-16 ${pt} md:!pt-10 ${className}`}
    >
      <div className="mx-auto w-full max-w-[1120px] px-4 md:max-w-[840px]">{children}</div>
    </div>
  )
}

/** Titulo de pagina (24/24 semibold). */
export function PageTitle({ children }: { children: ReactNode }) {
  return (
    <h1 className="m-0 p-0 text-[24px] leading-6 [overflow-wrap:anywhere] font-semibold tracking-[-0.4px] text-pogo-900 md:text-[48px] md:leading-[48px] md:tracking-[-0.8px]">
      {children}
    </h1>
  )
}

/** Cifra con etiqueta: "123 NEW GIGS". */
export function Stat({ value, label, to }: { value: ReactNode; label: string; to?: string }) {
  const inner = (
    <>
      <span className="text-[16px] leading-4 font-semibold text-pogo-900">{value}</span>
      <span className="text-[10px] leading-3 text-pogo-500 uppercase md:text-[12px]">{label}</span>
    </>
  )
  const cls = 'flex items-end gap-1 text-center no-underline hover:no-underline md:gap-2'
  return to ? (
    <Link to={to} className={cls}>
      {inner}
    </Link>
  ) : (
    <div className={cls}>{inner}</div>
  )
}

/**
 * Barra de vuelta de las pantallas sin pestanas: "Back" lleva a la pantalla de la que se viene (Home, un perfil,
 * una busqueda...) y, si hay seccion padre (Gigs, Venues...), un acceso a ella a la derecha. Si se entra directo
 * por enlace (sin historial en la app), "Back" va a la seccion padre o a la Home.
 */
export function BackBar({ parent }: { parent?: { to: string; label: string } }) {
  const navigate = useNavigate()
  const goBack = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate(parent?.to ?? '/', { replace: true })
  }
  const cls =
    'flex h-6 items-center gap-[3px] text-[12px] leading-3 font-semibold text-pogo-500 uppercase no-underline transition-colors hover:text-pogo-900 hover:no-underline'
  return (
    <div className="mb-4 flex items-center justify-between gap-4">
      <button
        type="button"
        onClick={goBack}
        className={`${cls} !border-0 !bg-transparent !p-0 !text-[12px] !leading-3 !font-semibold !tracking-normal hover:!bg-transparent hover:!text-pogo-900`}
      >
        <span aria-hidden className="-ml-[5px] flex rotate-180">
          <ArrowBar />
        </span>
        Back
      </button>
      {parent && (
        <Link to={parent.to} className={cls}>
          {parent.label}
          <span aria-hidden className="-mr-[5px] flex">
            <ArrowBar />
          </span>
        </Link>
      )}
    </div>
  )
}

/**
 * Pantalla Pogo estandar: zona clara con la barra de vuelta, titulo y datos, y panel oscuro con el contenido.
 * `parent` es la seccion padre (Gigs, Venues, Lists...). Dentro del panel, los elementos sueltos (h2, campos,
 * botones, tablas) ya salen con la paleta oscura.
 */
export function Page({
  title,
  parent,
  meta,
  children,
}: {
  title: ReactNode
  parent?: { to: string; label: string }
  meta?: ReactNode
  children: ReactNode
}) {
  return (
    <>
      <Light>
        <BackBar parent={parent} />
        <PageTitle>{title}</PageTitle>
        {meta && (
          <div className="mt-2 flex flex-col gap-2 text-[14px] leading-[19px] text-pogo-900 md:mt-4 md:text-[16px] md:leading-6">
            {meta}
          </div>
        )}
      </Light>
      <DarkPanel>{children}</DarkPanel>
    </>
  )
}

// ---------------------------------------------------------------- Pestanas segmentadas

/** Vuelta a la vista padre en las subvistas del panel oscuro (Stats, Artists, Tags). */
export const SubBack = ({ to, label }: { to: string; label: string }) => (
  <Link
    to={to}
    className="mb-4 inline-flex h-6 items-center gap-[3px] text-[12px] leading-3 font-semibold text-pogo-400 uppercase no-underline transition-colors hover:text-lime hover:no-underline"
  >
    {/* -ml: el trazo arranca a 5 px dentro de su caja; asi queda alineado con el titulo */}
    <span aria-hidden className="-ml-[5px] flex rotate-180 text-lime">
      <ArrowBar />
    </span>
    {label}
  </Link>
)

export interface TabItem {
  to: string
  label: string
  end?: boolean
}

/**
 * Pestanas del Figma: pista gris (zinc-200, 40 px, radio 8) y pieza activa negra (zinc-950).
 * Sin margen gris en los lados: el ancho se reparte a partes iguales entre las pestanas (la activa incluida)
 * y la pieza negra ocupa su parte, que deja mas de 16 px a cada lado del texto cuando hay espacio. Si un texto no cabe en su parte, esa columna crece lo justo.
 * La pieza negra se desliza de una pestana a otra: es una copia de las etiquetas en claro sobre negro, recortada
 * a la pestana activa, asi el texto cambia de color justo por donde pasa la pieza.
 * `variant` se conserva por compatibilidad: Home y Perfil usan ahora el mismo reparto.
 */
export function PogoTabs({ items }: { items: TabItem[]; variant?: 'wide' | 'tight' }) {
  const { pathname } = useLocation()
  const ref = useRef<HTMLElement>(null)
  const [pill, setPill] = useState<{ left: number; right: number } | null>(null)
  // La primera colocacion no se anima: solo los cambios posteriores.
  const [slide, setSlide] = useState(false)

  useLayoutEffect(() => {
    const nav = ref.current
    if (!nav) return
    const measure = () => {
      const a = nav.querySelector<HTMLElement>('a[aria-current="page"]')
      setPill(a ? { left: a.offsetLeft, right: nav.clientWidth - a.offsetLeft - a.offsetWidth } : null)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(nav)
    return () => ro.disconnect()
  }, [pathname])

  useEffect(() => {
    if (!pill) return setSlide(false)
    const id = requestAnimationFrame(() => setSlide(true))
    return () => cancelAnimationFrame(id)
  }, [pill])

  const gridTemplateColumns = `repeat(${items.length}, minmax(max-content, 1fr))`
  const label =
    'flex h-full items-center justify-center rounded-lg px-1 text-[12px] whitespace-nowrap md:px-2 leading-3 font-semibold uppercase md:text-[14px] md:leading-[14px] md:tracking-[0.3px]'
  return (
    <nav
      ref={ref}
      aria-label="Sections"
      style={{ gridTemplateColumns }}
      className="relative isolate grid h-10 items-stretch rounded-lg bg-pogo-200 md:h-[43px]"
    >
      {items.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end={t.end}
          replace
          className={({ isActive }) =>
            `${label} text-pogo-900 no-underline transition-[opacity,background-color] hover:no-underline active:opacity-50 ${
              isActive ? '' : 'md:hover:bg-pogo-300'
            }`
          }
        >
          {t.label}
        </NavLink>
      ))}
      <div
        aria-hidden
        style={{
          gridTemplateColumns,
          clipPath: pill ? `inset(0 ${pill.right}px 0 ${pill.left}px round 8px)` : 'inset(0 50% 0 50%)',
          visibility: pill ? 'visible' : 'hidden',
        }}
        className={`pointer-events-none absolute inset-0 grid items-stretch bg-pogo-950 text-pogo-200 ${
          slide ? 'transition-[clip-path] duration-[350ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none' : ''
        }`}
      >
        {items.map((t) => (
          <span key={t.to} className={label}>
            {t.label}
          </span>
        ))}
      </div>
    </nav>
  )
}

// ---------------------------------------------------------------- Secciones del panel oscuro

/**
 * Cabecera de seccion: 12 px semibold zinc-400. Con destino es un enlace: flecha lima y, al pasar el cursor,
 * titulo lima (Figma "Frame 120/121"). Sin destino no lleva icono ni hover.
 */
export function SectionHeader({ title, to, arrow = true }: { title: string; to?: string; arrow?: boolean }) {
  const base =
    'flex h-6 items-center gap-[3px] text-[12px] leading-3 font-semibold tracking-[0.1px] uppercase no-underline'
  if (!to) {
    return <h2 className={`${base} m-0 border-0 p-0 text-pogo-400`}>{title}</h2>
  }
  return (
    <Link to={to} className={`${base} text-pogo-400 transition-colors hover:text-lime hover:no-underline`}>
      {title}
      {arrow && (
        <span className="text-lime">
          <ArrowBar />
        </span>
      )}
    </Link>
  )
}

/** Seccion: cabecera, 10 px y lista con 24 px entre elementos. */
export function Section({
  title,
  to,
  arrow,
  children,
  gap = 'gap-6',
  listTop = 'mt-[10px] md:mt-6',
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
export const PanelRule = ({ className = '', roomy }: { className?: string; roomy?: boolean }) => (
  <hr className={`${roomy ? 'my-8' : 'my-6'} h-px border-0 bg-pogo-700 md:my-12 ${className}`} />
)

export function EmptyNote({ children }: { children: ReactNode }) {
  return <p className="m-0 text-[14px] leading-[19px] text-pogo-400 [&_a]:text-pogo-100 [&_a]:underline">{children}</p>
}

// ---------------------------------------------------------------- Filas de concierto y resena

/** Fila de concierto (Figma "Latest gigs"): 16 px de padding, radio 12 y fondo zinc-900 al pasar el raton. */
export const CONCERT_ROW =
  'group md:rounded-xl md:p-4 md:transition-colors md:hover:bg-pogo-900 md:focus-within:bg-pogo-900'

/** Lista de filas sin filetes: 24 px entre filas en movil y 8 en escritorio, como las de concierto. */
export const ROW_LIST = 'enter-rows m-0 flex list-none flex-col gap-6 p-0 md:gap-2'

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

/** "Elena Ruiz" -> "Elena R." */
export function shortName(user: Pick<User, 'displayName'>) {
  const [first, second] = user.displayName.trim().split(/\s+/)
  if (!second || second.endsWith('.')) return user.displayName.trim()
  return `${first} ${second.charAt(0).toUpperCase()}.`
}

/** Columna de fecha: mes, dia y ano en 54 px de alto (71 px en escritorio), y filete vertical. */
function DateColumn({ iso }: { iso: string }) {
  const d = new Date(iso)
  return (
    <>
      <div
        className="flex h-[54px] shrink-0 flex-col items-center justify-between text-center whitespace-nowrap md:h-[71px] md:w-[68px]"
        aria-label={d.toLocaleDateString('en-GB')}
      >
        <span className="text-[12px] leading-3 text-pogo-400 md:text-[14px] md:leading-[14px]">
          {MONTHS[d.getMonth()]}
        </span>
        <span className="text-[14px] leading-[14px] text-pogo-100 md:text-[24px] md:leading-6">{d.getDate()}</span>
        <span className="text-[12px] leading-3 text-pogo-400 md:text-[14px] md:leading-3">{d.getFullYear()}</span>
      </div>
      <div aria-hidden className="h-[54px] w-px shrink-0 bg-pogo-700 md:mr-6 md:h-[71px]" />
    </>
  )
}

/** "@ The Fillmore (San Francisco)": sala en semibold. */
function VenueLine({ gig }: { gig: GigSummary }) {
  return (
    <p className="m-0 truncate text-[12px] text-pogo-400 md:text-[16px] md:leading-4 md:-my-[2px] md:py-[2px]">
      @ <b className="font-semibold">{gig.venue.name}</b> ({gig.venue.city})
    </p>
  )
}

const REVEAL = 150 // px que se desplaza la fila al deslizar para ver "VOY"

/** Cabecera de una fila de concierto: fecha | titulo, sala y nota. Misma pieza en movil y escritorio. */
export function GigHead({ s, note, to }: { s: GigSummary; note?: ReactNode; to?: string }) {
  return (
    <Link
      to={to ?? `/conciertos/${s.gig.id}`}
      draggable={false}
      className="flex min-w-0 flex-1 items-center gap-2 text-pogo-100 no-underline hover:no-underline md:gap-0"
    >
      <DateColumn iso={s.gig.startsAt} />
      <div className="flex h-[54px] min-w-0 flex-1 flex-col justify-center gap-[2px] md:h-auto md:min-h-[71px] md:gap-2">
        <p className="m-0 truncate text-[20px] leading-6 text-pogo-100 md:text-[24px] md:leading-6 md:-my-[2px] md:py-[2px]">
          {lineup(s.artists)}
        </p>
        <VenueLine gig={s} />
        {note && <p className="m-0 truncate text-[10px] leading-3 text-pogo-100 md:text-[14px] md:leading-3 md:-my-[2px] md:py-[2px]">{note}</p>}
      </div>
    </Link>
  )
}

/**
 * Boton VOY: guarda el concierto futuro en la Wishlist (otra pulsacion lo quita).
 * `solid`: boton lima (Figma: radio 8, 16 px, texto zinc-900); si ya esta guardado queda con borde lima.
 * `badge`: estado marcado de escritorio, casilla lima y "Wishlist". `pill`: boton de escritorio "Add to wishlist".
 */
export function VoyButton({
  gig,
  onDone,
  variant = 'solid',
}: {
  gig: GigSummary
  onDone?: () => void
  variant?: 'solid' | 'badge' | 'pill'
}) {
  const add = useAddToWishlist()
  const remove = useRemoveFromWishlist()
  const busy = add.isPending || remove.isPending
  const on = gig.inMyWishlist
  const toggle = () => {
    if (on) remove.mutate(gig.gig.id, { onSuccess: onDone })
    else add.mutate(gig.gig.id, { onSuccess: onDone })
  }
  if (variant === 'badge') {
    return (
      <button
        type="button"
        aria-pressed={on}
        disabled={busy}
        onClick={toggle}
        className="flex items-center gap-1 !border-0 !bg-transparent !p-0 !text-[14px] !leading-3 !font-semibold !normal-case !text-pogo-100"
      >
        <CheckBoxIcon className="text-lime" />
        Wishlist
      </button>
    )
  }
  if (variant === 'pill') {
    return (
      <button
        type="button"
        aria-pressed={on}
        disabled={busy}
        onClick={toggle}
        className="h-8 !rounded-full !border-0 !bg-lime !px-4 !py-0 !text-[16px] !leading-4 !font-medium !normal-case !text-pogo-900"
      >
        Add to wishlist
      </button>
    )
  }
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={busy}
      onClick={toggle}
      className={`h-[43px] !rounded-lg !px-4 !py-0 !text-[16px] !leading-4 !font-normal uppercase ${
        on ? '!border !border-solid !border-lime !bg-transparent !text-lime' : '!border-0 !bg-lime !text-pogo-900'
      }`}
    >
      Going
    </button>
  )
}

/**
 * Concierto de una lista del panel oscuro: fecha | titulo, sala y quien lo guardo | flecha.
 * Movil: se desliza a la izquierda para ver VOY; marcado, muestra la casilla lima antes de la flecha.
 * Escritorio: al pasar el raton la fila se pinta zinc-900 y aparece VOY; marcado, "Voy a ir" siempre visible.
 */
export function GigItem({ s, note }: { s: GigSummary; note?: ReactNode }) {
  const [x, setX] = useState(0)
  const drag = useRef<{
    startX: number
    startOffset: number
    moved: boolean
  } | null>(null)
  const canGo = !s.isPast
  const on = s.inMyWishlist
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
    <li className={`${CONCERT_ROW} relative m-0 list-none overflow-hidden md:overflow-visible`}>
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
        <GigHead s={s} note={note} />
        {canGo && on && <CheckBoxIcon className="ml-2 shrink-0 text-lime md:hidden" />}
        {canGo && (
          <div className="ml-4 hidden items-center md:flex">
            {on ? (
              <VoyButton gig={s} variant="badge" />
            ) : (
              <div className="opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                <VoyButton gig={s} variant="pill" />
              </div>
            )}
          </div>
        )}
        <ChevronRight
          className={`shrink-0 text-pogo-400 transition-colors group-hover:text-pogo-100 ${canGo ? 'md:ml-2' : 'md:ml-4'}`}
        />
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

/** Resena en el panel oscuro: cabecera del concierto, autor y texto. En escritorio, con corazon y recuento. */
export function ReviewItem({ r, footer, hideGig }: { r: ReviewView; footer?: ReactNode; hideGig?: boolean }) {
  const like = useToggleReviewLike()
  const heart = (cls: string) => (
    <button
      type="button"
      aria-pressed={r.likedByMe}
      aria-label={r.likedByMe ? 'Unlike' : 'Like'}
      disabled={like.isPending}
      onClick={() => like.mutate({ attendanceId: r.attendance.id, liked: !r.likedByMe })}
      className={`items-center gap-2 !border-0 !bg-transparent !p-0 !text-[12px] !leading-3 !font-semibold !normal-case !text-pogo-100 ${cls}`}
    >
      <span className="text-lime">
        <HeartIcon filled={r.likedByMe} />
      </span>
      {r.likeCount}
    </button>
  )
  return (
    <li className={`m-0 flex list-none flex-col gap-4 ${hideGig ? 'md:gap-0' : CONCERT_ROW}`}>
      {!hideGig && (
        <div className="flex items-center justify-between md:gap-4">
          <GigHead s={r.gig} />
          {heart('hidden md:flex')}
        </div>
      )}
      <div
        className={`flex flex-col gap-2 text-[14px] leading-[19px] ${hideGig ? 'md:gap-4' : 'md:gap-2 md:pl-[93px]'}`}
      >
        <Link
          to={`/u/${r.user.id}`}
          className="text-[16px] leading-[19px] font-semibold text-pogo-400 no-underline hover:no-underline md:text-[16px] md:font-normal md:text-pogo-100 md:hover:underline"
        >
          {r.user.displayName}
        </Link>
        <p className="m-0 text-[14px] leading-[19px] text-pogo-200 md:leading-6">{r.attendance.review}</p>
        {(hideGig || footer) && (
          <div className="flex items-center gap-4 text-[12px] leading-3 text-pogo-400">
            {hideGig && heart('flex')}
            {footer}
          </div>
        )}
      </div>
    </li>
  )
}

/**
 * Fila de texto del panel (favoritos y recientes) en movil: "Neurosis @ The Fillmore (San Francisco)".
 * En escritorio es la fila completa con fecha, con flecha si `chevron`.
 */
export function TextGigRow({ s, chevron }: { s: GigSummary; chevron?: boolean }) {
  return (
    <li className="m-0 list-none">
      <Link
        to={`/conciertos/${s.gig.id}`}
        className="text-[16px] text-pogo-100 no-underline hover:no-underline md:hidden"
      >
        {lineup(s.artists)}{' '}
        <span className="text-pogo-400">
          @ {s.venue.name} ({s.venue.city})
        </span>
      </Link>
      <div className={`${CONCERT_ROW} hidden items-center justify-between md:flex`}>
        <GigHead s={s} />
        {chevron && (
          <ChevronRight className="ml-4 shrink-0 text-pogo-400 transition-colors group-hover:text-pogo-100" />
        )}
      </div>
    </li>
  )
}

/** Fila de lista: titulo, "32 gigs" y flecha. Sin filetes y con el hover de la fila de concierto. */
export function ListRow({ to, title, count, by }: { to: string; title: string; count: number; by?: string }) {
  return (
    <li className="m-0 list-none">
      <Link
        to={to}
        className={`${CONCERT_ROW} flex items-center justify-between gap-3 text-pogo-100 no-underline hover:no-underline`}
      >
        <span className="flex min-w-0 flex-col gap-1">
          <span className="truncate text-[16px] leading-6 md:text-[20px]">{title}</span>
          {by && <span className="truncate text-[12px] leading-3 text-pogo-400">by {by}</span>}
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <span className="text-[10px] text-pogo-400 md:text-[12px]">
            {count} {count === 1 ? 'gig' : 'gigs'}
          </span>
          <ChevronRight className="text-pogo-400 transition-colors group-hover:text-pogo-100" />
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

/** Fecha: iOS no pinta nada en un campo vacio y lo hace mas alto, asi que el texto y la flecha son propios. */
export function DateField({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const empty = !props.value
  return (
    <div className="relative min-w-0">
      <input
        {...props}
        type="date"
        aria-label={label}
        className={`${field} peer date-field block min-w-0 appearance-none !py-0 !pr-12 ${empty ? 'not-focus:!text-transparent' : ''}`}
      />
      {empty && (
        <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[16px] leading-4 text-pogo-900 peer-focus:hidden">
          {label}
        </span>
      )}
      <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-pogo-900">
        <ChevronDown />
      </span>
    </div>
  )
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

/** Fila de actividad: "Fui a / Voy a ir a / Reseñé" + cartel, con la fecha a la derecha. */
export function ActivityRow({ to, verb, title, date }: { to: string; verb: string; title: string; date: string }) {
  return (
    <li className="m-0 list-none border-t border-pogo-700 last:border-b">
      <Link
        to={to}
        className="group flex min-h-[56px] items-center justify-between gap-3 px-1 py-2 text-pogo-100 no-underline transition-colors hover:no-underline md:min-h-[64px] md:rounded-lg md:px-3 md:hover:bg-pogo-900"
      >
        <span className="flex min-w-0 flex-col gap-1">
          <span className="text-[12px] leading-3 text-pogo-400">{verb}</span>
          <span className="truncate text-[16px] leading-6 md:text-[20px]">{title}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <span className="text-[10px] text-pogo-400 md:text-[12px]">{date}</span>
          <ChevronRight className="text-pogo-400 transition-colors group-hover:text-pogo-100" />
        </span>
      </Link>
    </li>
  )
}

/** Filtro de una pestana (Friends / Popular...): botones redondeados como los de radio de Settings. */
export function FilterPills<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string }[]
}) {
  return (
    <div role="group" aria-label="Filter" className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={`!rounded-full !border !px-4 !py-2 !text-[12px] !leading-3 ${
              on
                ? '!border-pogo-100 !bg-pogo-100 !text-pogo-900'
                : '!border-pogo-700 !bg-transparent !text-pogo-100 hover:!bg-pogo-900'
            }`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
