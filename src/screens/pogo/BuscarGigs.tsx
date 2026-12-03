import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Async, useDebounced } from '@/components/ui'
import { DarkPanel, EmptyNote, GigItem, Light, PageTitle, SelectField, TextField } from '@/components/pogo'
import type { GigFilters } from '@/domain/types'
import { useFacets, useGigSearch } from '@/queries'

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
        <div className="pb-16" />
      )}
    </>
  )
}
