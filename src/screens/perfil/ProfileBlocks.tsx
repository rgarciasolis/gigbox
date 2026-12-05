import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { EmptyNote, Section } from '@/components/pogo'
import { Async } from '@/components/ui'
import { formatRating } from '@/domain/format'
import type { Artist, ProfileView } from '@/domain/types'
import { useFollowedArtists, useFollowedUpcomingIds, useStats } from '@/queries'

const LINES = 4

/** Bloque Stats del perfil: tres cifras; la cabecera abre la vista completa. */
export function StatsBlock({ stats }: { stats: ProfileView['stats'] }) {
  const full = useStats()
  const figures = [
    { value: stats.concertsThisYear, label: `Gigs in ${new Date().getFullYear()}` },
    { value: stats.venues, label: 'Venues' },
    { value: full.data ? formatRating(full.data.avgRating) : '–', label: 'Avg rating' },
  ]
  return (
    <Section title="Stats" to="/perfil/estadisticas" listTop="mt-4 md:mt-6">
      <dl className="enter m-0 grid grid-cols-3 gap-4">
        {figures.map((f) => (
          <div key={f.label} className="flex flex-col-reverse gap-2">
            <dt className="text-[10px] leading-3 text-pogo-400 uppercase md:text-[12px]">{f.label}</dt>
            <dd className="m-0 text-[32px] leading-8 font-semibold text-pogo-100">{f.value}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}

/** Bloque "Artists you follow": parrafo corrido (estilo del texto de una resena), 4 lineas como mucho. */
export function ArtistsBlock() {
  const q = useFollowedArtists()
  const upcoming = useFollowedUpcomingIds()
  return (
    <Section title="Artists you follow" to="/perfil/artistas" listTop="mt-4 md:mt-6">
      <Async query={q}>
        {(list) =>
          list.length === 0 ? (
            <EmptyNote>You're not following any artists yet.</EmptyNote>
          ) : (
            <ArtistsParagraph list={list} upcoming={new Set(upcoming.data ?? [])} />
          )
        }
      </Async>
    </Section>
  )
}

function ArtistsParagraph({ list, upcoming }: { list: Artist[]; upcoming: Set<string> }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const more = useRef<HTMLAnchorElement>(null)
  // Los que tienen concierto proximo van primero, para que entren en las 4 lineas
  const sorted = [...list].sort((a, b) => Number(upcoming.has(b.id)) - Number(upcoming.has(a.id)))

  // Muestra tantos nombres como quepan en LINES lineas y el resto como "+N more"
  useLayoutEffect(() => {
    const p = ref.current!
    const link = more.current!
    const names = Array.from(p.querySelectorAll<HTMLElement>('[data-name]'))
    const show = (n: number) => {
      names.forEach((el, i) => (el.style.display = i < n ? '' : 'none'))
      const rest = names.length - n
      link.style.display = rest ? '' : 'none'
      link.textContent = rest ? `+${rest} more` : ''
    }
    const fit = () => {
      const max = parseFloat(getComputedStyle(p).lineHeight) * LINES + 2
      let lo = 1
      let hi = names.length
      while (lo < hi) {
        const mid = Math.ceil((lo + hi) / 2)
        show(mid)
        if (p.offsetHeight <= max) lo = mid
        else hi = mid - 1
      }
      show(lo)
    }
    fit()
    document.fonts?.ready.then(fit)
    const ro = new ResizeObserver(fit)
    ro.observe(p.parentElement!)
    return () => ro.disconnect()
  })

  return (
    <div className="enter">
      <p ref={ref} className="m-0 text-[14px] leading-[19px] text-pogo-200 md:leading-6">
        {sorted.map((a, i) => (
          <span key={a.id} data-name>
            <Link
              to={`/buscar/gigs?artistId=${a.id}&artistName=${encodeURIComponent(a.name)}`}
              className={`no-underline hover:underline ${upcoming.has(a.id) ? 'font-semibold text-white' : 'text-pogo-400'}`}
            >
              {a.name}
            </Link>
            {i < sorted.length - 1 && <span className="text-pogo-400">, </span>}
          </span>
        ))}
        <Link ref={more} to="/perfil/artistas" className="font-semibold whitespace-nowrap text-pogo-100 underline" />
      </p>
    </div>
  )
}
