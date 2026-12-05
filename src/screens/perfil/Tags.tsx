import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CONCERT_ROW, ROW_LIST, SubBack } from '@/components/pogo'
import { Async, MutationError } from '@/components/ui'
import { useCreateTag, useRemoveTag, useRenameTag, useTags } from '@/queries'

export function Tags() {
  const q = useTags()
  const create = useCreateTag()
  const rename = useRenameTag()
  const remove = useRemoveTag()
  const [name, setName] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  return (
    <div>
      <SubBack to="/perfil/historico" label="Diary" />
      <h1>Tags</h1>
      <p className="muted">Your own labels to organize your history.</p>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim()) return
          create.mutate(name.trim(), { onSuccess: () => setName('') })
        }}
      >
        <input aria-label="New tag" value={name} onChange={(e) => setName(e.target.value)} placeholder="New tag" />
        <button  disabled={!name.trim() || create.isPending}>
          Create
        </button>
      </form>
      <MutationError error={create.error} />

      <div className="mt-3">
        <Async query={q} isEmpty={(d) => d.length === 0} empty="You don't have any tags yet.">
          {(tags) => (
            <ul className={ROW_LIST}>
              {tags.map((t) => (
                <li key={t.id} className={`${CONCERT_ROW} row m-0 list-none [&_button:not(:hover)]:!bg-pogo-700`}>
                  {editing === t.id ? (
                    <>
                      <input value={editName} onChange={(e) => setEditName(e.target.value)} />
                      <button
                        
                        disabled={!editName.trim() || rename.isPending}
                        onClick={() =>
                          rename.mutate({ id: t.id, name: editName.trim() }, { onSuccess: () => setEditing(null) })
                        }
                      >
                        Save
                      </button>
                      <button onClick={() => setEditing(null)}>Cancel</button>
                    </>
                  ) : (
                    <>
                      <Link to={`/perfil/historico?tag=${t.id}`} className="grow">
                        {t.name}
                      </Link>
                      <button
                        onClick={() => {
                          setEditing(t.id)
                          setEditName(t.name)
                        }}
                      >
                        Rename
                      </button>
                      <button disabled={remove.isPending} onClick={() => remove.mutate(t.id)}>
                        Delete
                      </button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Async>
        <MutationError error={rename.error ?? remove.error} />
      </div>
    </div>
  )
}
