import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Async } from '@/components/ui'
import { ChevronRight, DarkPanel, EmptyNote, Light, PageTitle, SelectField } from '@/components/pogo'
import { useCurrentUser, useFacets } from '@/queries'

const PAGE = 30

const key = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')

/**
 * Pantalla Venues: pais y ciudad y, debajo, el listado de salas. Al abrirla se precargan la ciudad del usuario
 * y su pais; se pueden vaciar para ver todas las salas.
 */
export function BuscarVenues() {
  const [params, setParams] = useSearchParams()
  const facets = useFacets()
  const me = useCurrentUser().data
  const [visible, setVisible] = useState(PAGE)
  const hasParams = params.has('country') || params.has('city') || params.has('all')
  const country = params.get('country') ?? ''
  const city = params.get('city') ?? ''

  const set = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params)
    next.set('all', '1') // marca que el usuario ya eligio: no se vuelve a precargar
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v)
      else next.delete(k)
    }
    setParams(next, { replace: true })
    setVisible(PAGE)
  }

  // Precarga: ciudad del usuario y el pais de sus salas
  useEffect(() => {
    if (hasParams || !me?.city || !facets.data) return
    const inCity = facets.data.venues.find((v) => v.city === me.city)
    const next = new URLSearchParams()
    next.set('city', me.city)
    if (inCity?.country) next.set('country', inCity.country)
    setParams(next, { replace: true })
  }, [hasParams, me?.city, facets.data, setParams])

  const all = facets.data?.venues ?? []
  const cities = [...new Set(all.filter((v) => !country || v.country === country).map((v) => v.city))].sort((a, b) =>
    a.localeCompare(b, 'es'),
  )
  // Los datos importados traen municipios apuntados como si fueran una sala ("Bilbao", "Chapinería", "????"):
  // no son salas reales, asi que no se listan (sus conciertos siguen en el catalogo).
  const cityKeys = new Set(all.map((v) => key(v.city)))
  const isPlace = (name: string) => !key(name) || cityKeys.has(key(name))
  const list = all.filter(
    (v) => !isPlace(v.name) && (!country || v.country === country) && (!city || v.city === city),
  )

  return (
    <>
      <Light className="pb-0">
        <PageTitle>Venues</PageTitle>
        <form className="mt-[22px] flex flex-col gap-4 md:grid md:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
          <SelectField label="Country" placeholder="Country" value={country} onChange={(v) => set({ country: v, city: '' })}>
            {facets.data?.countries.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </SelectField>
          <SelectField label="City" placeholder="City" value={city} onChange={(v) => set({ city: v })}>
            {cities.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </SelectField>
        </form>
      </Light>
      <DarkPanel>
        <Async query={facets} isEmpty={() => list.length === 0} empty={<EmptyNote>No venues match that country and city.</EmptyNote>}>
          {() => (
            <>
              <p className="m-0 mb-4 text-[12px] leading-3 font-semibold tracking-[0.1px] text-pogo-400 uppercase">
                {list.length} {list.length === 1 ? 'venue' : 'venues'}
              </p>
              <ul className="m-0 list-none p-0">
                {list.slice(0, visible).map((v) => (
                  <li key={v.id} className="m-0 list-none border-t border-pogo-700 last:border-b">
                    <Link
                      to={`/salas/${v.id}`}
                      className="group flex min-h-[64px] items-center justify-between gap-3 px-1 py-2 text-pogo-100 no-underline transition-colors hover:no-underline md:min-h-[72px] md:rounded-lg md:px-3 md:hover:bg-pogo-900"
                    >
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className="truncate text-[16px] leading-6 md:text-[20px]">{v.name}</span>
                        <span className="truncate text-[12px] leading-3 text-pogo-400">
                          {v.city}
                          {v.country ? `, ${v.country}` : ''}
                        </span>
                        <span className="text-[12px] leading-3 text-pogo-400">
                          {facets.data?.venueGigCounts[v.id] ?? 0} {(facets.data?.venueGigCounts[v.id] ?? 0) === 1 ? 'gig' : 'gigs'}
                        </span>
                      </span>
                      <ChevronRight className="shrink-0 text-pogo-400 transition-colors group-hover:text-pogo-100" />
                    </Link>
                  </li>
                ))}
              </ul>
              {visible < list.length && (
                <button
                  type="button"
                  onClick={() => setVisible(visible + PAGE)}
                  className="mt-8 !rounded-none !border !border-pogo-700 !bg-transparent !px-4 !py-2 text-[14px] text-pogo-100"
                >
                  Show more
                </button>
              )}
            </>
          )}
        </Async>
      </DarkPanel>
    </>
  )
}
