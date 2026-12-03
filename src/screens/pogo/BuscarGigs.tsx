import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Async, useDebounced } from '@/components/ui'
import {
  ChevronRight,
  DarkPanel,
  EmptyNote,
  GigItem,
  Light,
  PageTitle,
  PanelRule,
  Section,
  SelectField,
  TextField,
} from '@/components/pogo'
import { RECENT_MAX, addRecent, clearRecent, loadRecent, type RecentSearch } from '@/screens/pogo/recentSearches'
import type { GigFilters } from '@/domain/types'
import { useCurrentUser, useFacets, useGigSearch, usePopularSearches } from '@/queries'

const PAGE = 20

/** "25/12/26" o "25/12/2026" -> "2026-12-25"; cualquier otra cosa -> undefined. */
function parseDate(text: string): string | undefined {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/.exec(text.trim())
  if (!m) return undefined
  const [, d, mo, y] = m
  const year = y.length === 2 ? `20${y}` : y
  const iso = `${year}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`
  return Number.isNaN(new Date(iso).getTime()) ? undefined : iso
}

/** Pantalla Search Gigs: artista, pais, ciudad, sala y fechas. Los resultados salen debajo, en el panel oscuro. */
export function BuscarGigs() {
  const [params, setParams] = useSearchParams()
  const get = (k: string) => params.get(k) ?? ''
  const set = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v)
      else next.delete(k)
    }
    setParams(next, { replace: true })
    setVisible(PAGE)
  }
  const [visible, setVisible] = useState(PAGE)
  const [artistText, setArtistText] = useState(get('artistQuery'))
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const debouncedArtist = useDebounced(artistText)
  const facets = useFacets()

  const country = get('country')
  const city = get('city')
  const venues = (facets.data?.venues ?? []).filter(
    (v) => (!country || v.country === country) && (!city || v.city === city),
  )
  const cities = [
    ...new Set(
      (facets.data?.venues ?? []).filter((v) => !country || v.country === country).map((v) => v.city),
    ),
  ].sort((a, b) => a.localeCompare(b, 'es'))

  const dateFrom = parseDate(from)
  const dateTo = parseDate(to)
  const filters: GigFilters = {
    scope: 'all',
    artistId: get('artistId') || undefined,
    artistQuery: get('artistId') ? undefined : debouncedArtist.trim() || undefined,
    country: country || undefined,
    city: city || undefined,
    venueId: get('venueId') || undefined,
    dateFrom,
    dateTo,
  }
  const active = Boolean(
    filters.artistId || filters.artistQuery || filters.country || filters.city || filters.venueId || dateFrom || dateTo,
  )
  const results = useGigSearch(filters)

  // Historial: se guarda la busqueda cuando se queda quieta 1,5 s y ha dado resultados
  const [recent, setRecent] = useState<RecentSearch[]>(loadRecent)
  const venueName = venues.find((v) => v.id === get('venueId'))?.name ?? ''
  const snapshot: RecentSearch = {
    label: '',
    artist: artistText.trim(),
    artistId: get('artistId'),
    country,
    city,
    venueId: get('venueId'),
    from: from.trim(),
    to: to.trim(),
  }
  snapshot.label = [
    snapshot.artist,
    venueName,
    snapshot.city || snapshot.country,
    snapshot.from && snapshot.to ? `${snapshot.from} – ${snapshot.to}` : snapshot.from || snapshot.to,
  ]
    .filter(Boolean)
    .join(' · ')
  const settled = useDebounced(snapshot.label, 1500)
  useEffect(() => {
    if (active && results.isSuccess && settled && settled === snapshot.label) setRecent(addRecent(snapshot))
  }, [settled, results.isSuccess])

  const me = useCurrentUser().data
  const popular = usePopularSearches(me?.city ?? '')
  const apply = (r: RecentSearch) => {
    setArtistText(r.artist)
    setFrom(r.from)
    setTo(r.to)
    set({ artistId: r.artistId, country: r.country, city: r.city, venueId: r.venueId })
  }
  const searchRow =
    'group flex w-full items-center justify-between gap-4 !rounded-lg !bg-transparent !px-3 !py-3 text-left !text-[16px] !leading-6 !font-normal !normal-case !tracking-normal !text-pogo-100 hover:!bg-pogo-900 hover:!text-pogo-100 md:!text-[20px]'

  return (
    <>
      <Light className="pb-0">
        <PageTitle>Gigs</PageTitle>
        <form className="mt-[22px] flex flex-col gap-4 md:grid md:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
          <TextField
            value={artistText}
            placeholder="Artist"
            aria-label="Artist"
            onChange={(e) => {
              setArtistText(e.target.value)
              if (get('artistId')) set({ artistId: '', artistQuery: '' })
            }}
          />
          <SelectField label="Country" placeholder="Country" value={country} onChange={(v) => set({ country: v, city: '', venueId: '' })}>
            {facets.data?.countries.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </SelectField>
          <SelectField label="City" placeholder="City" value={city} onChange={(v) => set({ city: v, venueId: '' })}>
            {cities.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </SelectField>
          <SelectField label="Venue" placeholder="Venue" value={get('venueId')} onChange={(v) => set({ venueId: v })}>
            {venues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
                {city ? '' : ` (${v.city})`}
              </option>
            ))}
          </SelectField>
          <TextField value={from} placeholder="From DD/MM/AA" aria-label="From" inputMode="numeric" onChange={(e) => setFrom(e.target.value)} />
          <TextField value={to} placeholder="To DD/MM/AA" aria-label="To" inputMode="numeric" onChange={(e) => setTo(e.target.value)} />
        </form>
      </Light>
      {active ? (
        <DarkPanel>
          <Async
            query={results}
            isEmpty={(d) => d.length === 0}
            empty={<EmptyNote>Ningún concierto coincide con los filtros.</EmptyNote>}
          >
            {(list) => (
              <>
                <p className="m-0 mb-6 text-[12px] leading-3 font-semibold tracking-[0.1px] text-pogo-400 uppercase">
                  {list.length} gigs
                </p>
                <ul className="m-0 flex list-none flex-col gap-6 p-0 md:grid md:grid-cols-2 md:gap-x-16">
                  {list.slice(0, visible).map((s) => (
                    <GigItem key={s.gig.id} s={s} />
                  ))}
                </ul>
                {visible < list.length && (
                  <button
                    type="button"
                    onClick={() => setVisible(visible + PAGE)}
                    className="mt-8 !rounded-none !border !border-pogo-700 !bg-transparent !px-4 !py-2 text-[14px] text-pogo-100"
                  >
                    Mostrar más
                  </button>
                )}
              </>
            )}
          </Async>
        </DarkPanel>
      ) : (
        <DarkPanel>
          <Section title={`Your last ${RECENT_MAX} searches`} arrow={false} gap="gap-0">
            {recent.length === 0 ? (
              <EmptyNote>Todavía no has buscado nada.</EmptyNote>
            ) : (
              <>
                <ul className="m-0 list-none p-0">
                  {recent.map((r) => (
                    <li key={r.label} className="m-0 list-none">
                      <button type="button" className={searchRow} onClick={() => apply(r)}>
                        <span className="truncate">{r.label}</span>
                        <ChevronRight className="shrink-0 text-pogo-400 group-hover:text-pogo-100" />
                      </button>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => setRecent(clearRecent())}
                  className="mt-4 self-start !border-0 !bg-transparent !p-0 !text-[12px] !leading-3 !font-semibold !normal-case !text-pogo-400 underline hover:!bg-transparent hover:!text-pogo-100"
                >
                  Borrar historial
                </button>
              </>
            )}
          </Section>
          <PanelRule />
          <Section title={me?.city ? `Most searched in ${me.city}` : 'Most searched in your city'} arrow={false} gap="gap-0">
            {!popular.data || popular.data.length === 0 ? (
              <EmptyNote>Aún no hay búsquedas destacadas en tu ciudad.</EmptyNote>
            ) : (
              <ol className="m-0 list-none p-0">
                {popular.data.map((p, i) => (
                  <li key={p.artist.id} className="m-0 list-none">
                    <button
                      type="button"
                      className={searchRow}
                      onClick={() => {
                        setArtistText(p.artist.name)
                        set({ artistId: p.artist.id })
                      }}
                    >
                      <span className="flex min-w-0 items-baseline gap-4">
                        <span className="w-4 text-[12px] leading-3 text-pogo-400">{i + 1}</span>
                        <span className="truncate">{p.artist.name}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2 text-[12px] leading-3 text-pogo-400">
                        {p.searches} búsquedas
                        <ChevronRight className="group-hover:text-pogo-100" />
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </Section>
        </DarkPanel>
      )}
    </>
  )
}
