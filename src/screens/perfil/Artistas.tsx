import { ROW_LIST, SubBack } from '@/components/pogo'
import { Async, FollowArtistButton } from '@/components/ui'
import { useFollowedArtists } from '@/queries'

export function Artistas() {
  const q = useFollowedArtists()
  return (
    <div>
      <SubBack to="/perfil" label="Profile" />
      <h1>Artists you follow</h1>
      <Async
        query={q}
        isEmpty={(d) => d.length === 0}
        empty="You're not following any artists yet. You can follow them from a gig page."
      >
        {(list) => (
          <ul className={ROW_LIST}>
            {list.map((a) => (
              <li key={a.id} className="row m-0 list-none md:px-4 md:py-2">
                <div className="grow">
                  <div className="font-bold">{a.name}</div>
                  <div className="muted">{a.genre}</div>
                </div>
                <FollowArtistButton artistId={a.id} />
              </li>
            ))}
          </ul>
        )}
      </Async>
    </div>
  )
}
