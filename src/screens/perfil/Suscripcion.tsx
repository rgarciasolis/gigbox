import { Link } from 'react-router-dom'
import { Async, MutationError } from '@/components/ui'
import { useSetPlus, useSubscription } from '@/queries'

export function Suscripcion() {
  const q = useSubscription()
  const set = useSetPlus()
  return (
    <div>
      <p>
        <Link to="/perfil/ajustes">Back to Settings</Link>
      </p>
      <h1>Subscription</h1>
      <Async query={q}>
        {(s) => (
          <div className="box enter">
            <p>
              Current plan: <strong>{s.plus ? 'Plus' : 'Free'}</strong>
            </p>
            <p className="muted">Plus includes alerts for new gigs by the artists you follow.</p>
            <button  disabled={set.isPending} onClick={() => set.mutate(!s.plus)}>
              {s.plus ? 'Back to the free plan' : 'Turn on Plus (simulated)'}
            </button>
            <p className="muted">There are no payments in the MVP: the button only simulates the plan change.</p>
            <MutationError error={set.error} />
          </div>
        )}
      </Async>
    </div>
  )
}
