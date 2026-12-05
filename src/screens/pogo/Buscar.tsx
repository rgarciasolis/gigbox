import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Light, PageTitle, TextField } from '@/components/pogo'
import { FollowButton, useDebounced } from '@/components/ui'
import type { UserSummary } from '@/domain/types'
import { addLookup, clearLookups, loadLookups } from '@/screens/pogo/recentLookups'
import { useArtistSearch, useFacets, useSearchUsers } from '@/queries'

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="m-0 border-0 p-0 text-[12px] leading-3 font-semibold tracking-[0.1px] text-pogo-500 uppercase">{title}</h2>
      <ul className="enter-rows m-0 mt-3 flex list-none flex-col gap-2 p-0">{children}</ul>
    </section>
  )
}

const SUGGESTED = 3

function PersonRow({ s }: { s: UserSummary }) {
  return (
    <li className="m-0 flex items-center gap-4 md:rounded-xl md:px-4 md:transition-colors md:hover:bg-pogo-200">
      <Link to={`/u/${s.user.id}`} onClick={() => addLookup({ to: `/u/${s.user.id}`, title: `@${s.user.username}`, kind: 'User' })} className="flex min-w-0 flex-1 items-baseline justify-between gap-4 py-2 text-pogo-900 no-underline hover:no-underline md:py-4">
        <span className="truncate text-[16px] leading-5">@{s.user.username}</span>
        <span className="shrink-0 text-[12px] text-pogo-500">{s.concertsTotal} gigs</span>
      </Link>
      <div className="flex w-24 shrink-0 justify-end">
        <FollowButton userId={s.user.id} isFollowing={s.isFollowing} />
      </div>
    </li>
  )
}

function Row({ to, title, sub, kind }: { to: string; title: string; sub?: string; kind: string }) {
  return (
    <li className="m-0">
      <Link to={to} onClick={() => addLookup({ to, title, kind })} className="flex items-baseline justify-between gap-4 py-2 text-pogo-900 no-underline transition-colors hover:no-underline md:rounded-xl md:p-4 md:hover:bg-pogo-200">
        <span className="truncate text-[16px] leading-5">{title}</span>
        {sub && <span className="shrink-0 text-[12px] text-pogo-500">{sub}</span>}
      </Link>
    </li>
  )
}

/** Pantalla Search: un campo para buscar usuarios, grupos o salas. */
export function Buscar() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const debounced = useDebounced(q.trim())
  const users = useSearchUsers(debounced)
  const artists = useArtistSearch(debounced)
  const facets = useFacets()
  const venues = debounced
    ? (facets.data?.venues ?? []).filter((v) => norm(v.name).includes(norm(debounced))).slice(0, 8)
    : []
  // Sin texto, la busqueda de usuarios devuelve sugerencias
  const [recent, setRecent] = useState(loadLookups)
  const [allSuggested, setAllSuggested] = useState(false)
  const found = users.data ?? []
  const people = debounced || allSuggested ? found : found.slice(0, SUGGESTED)
  const bands = debounced ? (artists.data ?? []) : []
  const none = debounced && !users.isFetching && !artists.isFetching && !people.length && !bands.length && !venues.length

  return (
    <Light className="pb-16">
      <PageTitle>Search</PageTitle>
      <div className="mt-[22px]">
        <TextField
          autoFocus
          enterKeyHint="search"
          value={q}
          placeholder="Search users, bands or venues"
          aria-label="Search users, bands or venues"
          onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })}
        />
      </div>
      <p className="mt-4 mb-0 text-[14px] leading-[19px]">
        <Link to="/buscar/gigs" className="font-semibold text-pogo-500 underline">
          Search gigs
        </Link>
      </p>
      {!debounced && recent.length > 0 && (
        <Group title="Recent searches">
          {recent.map((r) => (
            <Row key={r.to} to={r.to} title={r.title} sub={r.kind} kind={r.kind} />
          ))}
          <li className="m-0">
            <button
              type="button"
              onClick={() => {
                clearLookups()
                setRecent([])
              }}
              className="!border-0 !bg-transparent !p-0 !py-2 !text-[12px] !font-semibold !normal-case !text-pogo-500 underline md:!px-4"
            >
              Clear
            </button>
          </li>
        </Group>
      )}
      {people.length > 0 && (
        <Group title={debounced ? 'Users' : 'Suggested people'}>
          {people.map((s) => (
            <PersonRow key={s.user.id} s={s} />
          ))}
          {!debounced && found.length > SUGGESTED && (
            <li className="m-0">
              <button
                type="button"
                aria-expanded={allSuggested}
                onClick={() => setAllSuggested(!allSuggested)}
                className="!border-0 !bg-transparent !p-0 !py-2 !text-[12px] !font-semibold !normal-case !text-pogo-500 underline md:!px-4"
              >
                {allSuggested ? 'Show less' : 'Show more'}
              </button>
            </li>
          )}
        </Group>
      )}
      {bands.length > 0 && (
        <Group title="Bands">
          {bands.map((a) => (
            <Row key={a.id} kind="Band" to={`/buscar/gigs?artistId=${a.id}&artistName=${encodeURIComponent(a.name)}`} title={a.name} sub={a.genre || undefined} />
          ))}
        </Group>
      )}
      {venues.length > 0 && (
        <Group title="Venues">
          {venues.map((v) => (
            <Row key={v.id} kind="Venue" to={`/salas/${v.id}`} title={v.name} sub={v.city} />
          ))}
        </Group>
      )}
      {none && <p className="mt-8 text-[14px] text-pogo-500">Nothing found.</p>}
    </Light>
  )
}
