import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Async, MutationError, ReviewCard, Tabs } from '@/components/ui'
import { useDeleteReview, useReviews } from '@/queries'

export function Resenas() {
  const [scope, setScope] = useState<'mine' | 'friends'>('mine')
  const q = useReviews(scope)
  const del = useDeleteReview()
  return (
    <div>
      <h1>Reviews</h1>
      <Tabs
        value={scope}
        onChange={setScope}
        options={[
          { value: 'mine', label: 'My reviews' },
          { value: 'friends', label: 'From my friends' },
        ]}
      />
      <div className="mt-3">
        <Async
          query={q}
          isEmpty={(d) => d.length === 0}
          empty={
            scope === 'mine'
              ? 'You haven’t written any reviews yet. You can do it from the page of a gig you went to.'
              : 'Your friends haven’t written any reviews.'
          }
        >
          {(list) => (
            <ul className="m-0 list-none p-0">
              {list.map((r) => (
                <ReviewCard
                  key={r.attendance.id}
                  r={r}
                  footer={
                    scope === 'mine' && (
                      <>
                        <Link to={`/conciertos/${r.gig.gig.id}`}>Edit</Link>{' '}
                        <button className="link" disabled={del.isPending} onClick={() => del.mutate(r.gig.gig.id)}>
                          Delete
                        </button>
                      </>
                    )
                  }
                />
              ))}
            </ul>
          )}
        </Async>
        <MutationError error={del.error} />
      </div>
    </div>
  )
}
