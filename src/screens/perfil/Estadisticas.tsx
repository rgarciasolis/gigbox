import { SubBack } from '@/components/pogo'
import { Async } from '@/components/ui'
import { formatRating } from '@/domain/format'
import { useStats } from '@/queries'

export function Estadisticas() {
  const q = useStats()
  return (
    <div>
      <SubBack to="/perfil" label="Profile" />
      <h1>Stats</h1>
      <Async
        query={q}
        isEmpty={(d) => d.byYear.length === 0}
        empty="No data yet. Mark gigs as Went to see your stats."
      >
        {(s) => (
          <>
            <p className="enter">Your average rating: {formatRating(s.avgRating)}</p>

            <h2>Gigs per year</h2>
            <Table head={['Year', 'Gigs']} rows={s.byYear.map((y) => [String(y.year), String(y.count)])} />

            <h2>Most seen artists</h2>
            <Table head={['Artist', 'Times']} rows={s.topArtists.map((a) => [a.artist.name, String(a.count)])} />

            <h2>Most visited venues</h2>
            <Table head={['Venue', 'Times']} rows={s.topVenues.map((v) => [v.venue.name, String(v.count)])} />

            <h2>Cities</h2>
            <Table head={['City', 'Gigs']} rows={s.topCities.map((c) => [c.city, String(c.count)])} />

            <h2>Genres</h2>
            <Table head={['Genre', 'Gigs']} rows={s.topGenres.map((g) => [g.genre, String(g.count)])} />
          </>
        )}
      </Async>
    </div>
  )
}

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <table className="enter w-full border-collapse text-left">
      <thead>
        <tr>
          {head.map((h, j) => (
            <th key={h} className={`border-b border-pogo-700 py-1 ${j ? 'w-px whitespace-nowrap !text-right' : 'w-full'}`}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((c, j) => (
              <td key={j} className={`border-b border-pogo-700 py-1 ${j ? 'w-px whitespace-nowrap !text-right tabular-nums' : 'w-full'}`}>
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
