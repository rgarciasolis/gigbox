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

/** "2026-12-25" -> "25/12/2026" (los datos antiguos del historial pueden venir ya como "25/12/26"). */
function showDate(v: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v)
  return m ? `${m[3]}/${m[2]}/${m[1]}` : v
}

/** "25/12/26" o "25/12/2026" -> "2026-12-25"; un ISO se queda igual; cualquier otra cosa -> "". */
function toIso(text: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/.exec(text.trim())
  if (!m) return ''
  const [, d, mo, y] = m
  const iso = `${y.length === 2 ? `20${y}` : y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`
  return Number.isNaN(new Date(iso).getTime()) ? '' : iso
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
  // Borrador de los campos: solo se aplica al pulsar Buscar. Los chips quitan filtros ya aplicados al momento.
  const [artistText, setArtistText] = useState(get('artistId') ? get('artistName') : get('artistQuery'))
  const [draftCountry, setDraftCountry] = useState(get('country'))
  const [draftCity, setDraftCity] = useState(get('city'))
  const [draftVenue, setDraftVenue] = useState(get('venueId'))
  const [from, setFrom] = useState(toIso(get('from')))
  const [to, setTo] = useState(toIso(get('to')))
  const facets = useFacets()

  const country = get('country')
  const city = get('city')
  const venues = (facets.data?.venues ?? []).filter(
    (v) => (!draftCountry || v.country === draftCountry) && (!draftCity || v.city === draftCity),
  )
  const cities = [
    ...new Set(
      (facets.data?.venues ?? []).filter((v) => !draftCountry || v.country === draftCountry).map((v) => v.city),
    ),
  ].sort((a, b) => a.localeCompare(b, 'es'))

  const dateFrom = get('from') || undefined
  const dateTo = get('to') || undefined
  const artistId = get('artistId')
  const artistQuery = get('artistQuery')
  const filters: GigFilters = {
    scope: 'all',
    artistId: artistId || undefined,
    artistQuery: artistId ? undefined : artistQuery || undefined,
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
  const venueName = (facets.data?.venues ?? []).find((v) => v.id === get('venueId'))?.name ?? ''
  const appliedArtist = artistId ? get('artistName') : artistQuery
  const snapshot: RecentSearch = {
    label: '',
    artist: appliedArtist,
    artistId,
    country,
    city,
    venueId: get('venueId'),
    from: showDate(dateFrom ?? ''),
    to: showDate(dateTo ?? ''),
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
    setDraftCountry(r.country)
    setDraftCity(r.city)
    setDraftVenue(r.venueId)
    setFrom(toIso(r.from))
    setTo(toIso(r.to))
    set({
      artistId: r.artistId,
      artistName: r.artistId ? r.artist : '',
      artistQuery: r.artistId ? '' : r.artist,
      country: r.country,
      city: r.city,
      venueId: r.venueId,
      from: toIso(r.from),
      to: toIso(r.to),
    })
  }
  const submit = () => {
    const keepId = artistId && artistText.trim() === get('artistName')
    set({
      artistId: keepId ? artistId : '',
      artistName: keepId ? get('artistName') : '',
      artistQuery: keepId ? '' : artistText.trim(),
      country: draftCountry,
      city: draftCity,
      venueId: draftVenue,
      from,
      to,
    })
  }
  // Chips: cada campo aplicado, con una X que lo quita y refiltra sin pulsar Buscar
  const chips: { key: string; label: string; clear: () => void }[] = []
  if (appliedArtist)
    chips.push({
      key: 'artist',
      label: appliedArtist,
      clear: () => {
        setArtistText('')
        set({ artistId: '', artistName: '', artistQuery: '' })
      },
    })
  if (country)
    chips.push({
      key: 'country',
      label: country,
      clear: () => (setDraftCountry(''), set({ country: '' })),
    })
  if (city)
    chips.push({
      key: 'city',
      label: city,
      clear: () => (setDraftCity(''), set({ city: '' })),
    })
  if (venueName)
    chips.push({
      key: 'venue',
      label: venueName,
      clear: () => (setDraftVenue(''), set({ venueId: '' })),
    })
  if (dateFrom)
    chips.push({
      key: 'from',
      label: `Desde ${showDate(dateFrom)}`,
      clear: () => (setFrom(''), set({ from: '' })),
    })
  if (dateTo)
    chips.push({
      key: 'to',
      label: `Hasta ${showDate(dateTo)}`,
      clear: () => (setTo(''), set({ to: '' })),
    })
  const chipsEl = (
    <ul aria-label="Filtros aplicados" className="m-0 mt-4 mb-6 flex list-none flex-wrap gap-2 p-0">
      {chips.map((c) => (
        <li key={c.key} className="m-0 list-none">
          <span className="inline-flex h-8 items-center gap-2 rounded-full border border-pogo-700 pr-2 pl-[14px] text-[14px] leading-4 text-pogo-100">
            {c.label}
            <button
              type="button"
              aria-label={`Quitar ${c.label}`}
              onClick={() => {
                c.clear()
              }}
              className="grid size-5 place-items-center !rounded-full !border-0 !bg-pogo-900 !p-0 !text-pogo-100"
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </span>
        </li>
      ))}
    </ul>
  )
  const searchRow =
    'group flex w-full items-center justify-between gap-4 !rounded-lg !bg-transparent !px-3 !py-3 text-left !text-[16px] !leading-6 !font-normal !normal-case !tracking-normal !text-pogo-100 hover:!bg-pogo-900 hover:!text-pogo-100 md:!text-[20px]'

  return (
    <>
      <Light className="pb-0">
        <PageTitle>Gigs</PageTitle>
        <form
          className="mt-[22px] flex flex-col gap-4 md:grid md:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
        >
          <TextField
            value={artistText}
            placeholder="Artist"
            aria-label="Artist"
            onChange={(e) => setArtistText(e.target.value)}
          />
          <SelectField
            label="Country"
            placeholder="Country"
            value={draftCountry}
            onChange={(v) => {
              setDraftCountry(v)
              setDraftCity('')
              setDraftVenue('')
            }}
          >
            {facets.data?.countries.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </SelectField>
          <SelectField
            label="City"
            placeholder="City"
            value={draftCity}
            onChange={(v) => {
              setDraftCity(v)
              setDraftVenue('')
            }}
          >
            {cities.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </SelectField>
          <SelectField label="Venue" placeholder="Venue" value={draftVenue} onChange={setDraftVenue}>
            {venues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
                {draftCity ? '' : ` (${v.city})`}
              </option>
            ))}
          </SelectField>
          <TextField
            type="date"
            value={from}
            max={to || undefined}
            aria-label="From"
            title="From"
            onChange={(e) => setFrom(e.target.value)}
          />
          <TextField
            type="date"
            value={to}
            min={from || undefined}
            aria-label="To"
            title="To"
            onChange={(e) => setTo(e.target.value)}
          />
          <button
            type="submit"
            className="h-[59px] !rounded-lg !border-0 !bg-pogo-900 !px-8 !text-[16px] !leading-4 !font-semibold !text-pogo-100 uppercase hover:!bg-lime hover:!text-pogo-900 md:col-span-2 md:justify-self-start"
          >
            Buscar
          </button>
        </form>
      </Light>
      {active ? (
        <DarkPanel>
          <Async
            query={results}
            isEmpty={(d) => d.length === 0}
            empty={
              <>
                <EmptyNote>Ningún concierto coincide con los filtros.</EmptyNote>
                {chipsEl}
              </>
            }
          >
            {(list) => (
              <>
                <p className="m-0 text-[12px] leading-3 font-semibold tracking-[0.1px] text-pogo-400 uppercase">
                  {list.length} gigs
                </p>
                {chipsEl}
                <ul className="m-0 flex list-none flex-col gap-6 p-0 md:gap-2">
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
          <Section
            title={me?.city ? `Most searched in ${me.city}` : 'Most searched in your city'}
            arrow={false}
            gap="gap-0"
          >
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
