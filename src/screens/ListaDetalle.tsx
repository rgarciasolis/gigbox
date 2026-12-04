import { Link, useParams } from 'react-router-dom'
import { EmptyNote, Page } from '@/components/pogo'
import { Async, GigList, GigRow, MutationError } from '@/components/ui'
import { useCurrentUser, useList, useRemoveFromList } from '@/queries'

export function ListaDetalle() {
  const { id = '' } = useParams()
  const q = useList(id)
  const remove = useRemoveFromList()
  const me = useCurrentUser()
  return (
    <Async query={q}>
      {({ list, entries, owner }) => {
        const mine = me.data?.id === list.userId
        return (
          <Page
            title={list.title}
            parent={{ to: mine ? '/perfil/listas' : '/lists', label: 'Lists' }}
            meta={
              <>
                <div>
                  Lista de{' '}
                  <Link to={`/u/${owner.id}`} className="font-semibold underline">
                    {owner.displayName}
                  </Link>
                </div>
                {list.description && <div>{list.description}</div>}
              </>
            }
          >
            {entries.length === 0 ? (
              <EmptyNote>This list is empty. Add gigs from their page.</EmptyNote>
            ) : (
              <GigList>
                {entries.map((e) => (
                  <GigRow
                    key={e.gig.gig.id}
                    s={e.gig}
                    actions={
                      mine && (
                        <button
                          disabled={remove.isPending}
                          onClick={() => remove.mutate({ listId: list.id, gigId: e.gig.gig.id })}
                        >
                          Remove from list
                        </button>
                      )
                    }
                  />
                ))}
              </GigList>
            )}
            <MutationError error={remove.error} />
          </Page>
        )
      }}
    </Async>
  )
}
