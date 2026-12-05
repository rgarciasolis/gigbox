import { lazy, Suspense, useState } from 'react'
import { Link } from 'react-router-dom'
import { SubBack, PanelRule } from '@/components/pogo'
import { Async, MutationError } from '@/components/ui'
import { DATA_ADAPTER } from '@/data'
import { NOTIFICATION_RADIUS_OPTIONS, RADIUS_NO_LIMIT, type User } from '@/domain/types'
import {
  useCurrentUser,
  useNotificationSettings,
  useSetRadius,
  useSubscription,
  useUpdateProfile,
} from '@/queries'

const MockDevPanel = lazy(() => import('@/data/mock/MockDevPanel'))

export function Ajustes() {
  const me = useCurrentUser()
  const sub = useSubscription()
  return (
    <div className="settings-flat">
      <SubBack to="/perfil" label="Profile" />
      <h1>Settings</h1>

      <h2>Edit profile</h2>
      <Async query={me}>{(u) => <ProfileForm user={u} />}</Async>

      <PanelRule />

      <h2>Alerts</h2>
      <RadiusSetting />

      <PanelRule />

      <h2>Subscription</h2>
      <p>
        Current plan: <strong>{sub.data ? (sub.data.plus ? 'Plus' : 'Free') : '...'}</strong>.{' '}
        <Link to="/perfil/ajustes/suscripcion">Manage subscription</Link>
      </p>

      {DATA_ADAPTER === 'mock' && (
        <>
          <PanelRule />
          <h2>Developer tools</h2>
          <Suspense fallback={<p className="muted">Loading...</p>}>
            <MockDevPanel />
          </Suspense>
        </>
      )}
    </div>
  )
}

function RadiusSetting() {
  const q = useNotificationSettings()
  const set = useSetRadius()
  return (
    <Async query={q}>
      {(s) => (
        <div className="box enter">
          <h3 id="radius-label" className="m-0 mb-3 text-[12px] leading-3 font-semibold tracking-[0.1px] text-pogo-400 uppercase">
            Artist alert radius
          </h3>
          <div role="group" aria-labelledby="radius-label" className="mb-3 flex flex-wrap gap-2">
            {NOTIFICATION_RADIUS_OPTIONS.map((r) => {
              const on = s.radiusKm === r
              return (
                <button
                  key={r}
                  type="button"
                  aria-pressed={on}
                  disabled={set.isPending}
                  onClick={() => set.mutate(r)}
                  className={`!rounded-full !border !px-4 !py-2 !text-[12px] !leading-3 ${
                    on
                      ? '!border-pogo-100 !bg-pogo-100 !text-pogo-900'
                      : '!border-pogo-700 !bg-transparent !text-pogo-100 hover:!bg-pogo-900'
                  }`}
                >
                  {r === RADIUS_NO_LIMIT ? 'No limit' : `${r} km`}
                </button>
              )
            })}
          </div>
          <p className="muted">
            You only get alerts for gigs by artists you follow inside this radius from your city. No limit means anywhere.
          </p>
          <MutationError error={set.error} />
        </div>
      )}
    </Async>
  )
}

function ProfileForm({ user }: { user: User }) {
  const update = useUpdateProfile()
  const [displayName, setDisplayName] = useState(user.displayName)
  const [bio, setBio] = useState(user.bio)
  const [city, setCity] = useState(user.city)
  const [saved, setSaved] = useState(false)
  return (
    <form
      className="box enter"
      onSubmit={(e) => {
        e.preventDefault()
        setSaved(false)
        update.mutate({ displayName: displayName.trim(), bio, city: city.trim() }, { onSuccess: () => setSaved(true) })
      }}
    >
      <label htmlFor="name">Name</label>
      <input id="name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
      <label htmlFor="city">City</label>
      <input id="city" value={city} onChange={(e) => setCity(e.target.value)} />
      <label htmlFor="bio">Bio</label>
      <textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} />
      <button className="mt-2" disabled={!displayName.trim() || !city.trim() || update.isPending}>
        Save
      </button>
      {saved && <span role="status"> Saved.</span>}
      <MutationError error={update.error} />
    </form>
  )
}
