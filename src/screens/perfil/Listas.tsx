import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Async, MutationError } from '@/components/ui'
import { useCreateList, useDeleteList, useLists, useUpdateList } from '@/queries'

export function Listas() {
  const q = useLists()
  const create = useCreateList()
  const update = useUpdateList()
  const del = useDeleteList()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')

  return (
    <div>
      <form
        className="box"
        onSubmit={(e) => {
          e.preventDefault()
          if (!title.trim()) return
          create.mutate(
            { title: title.trim(), description: description.trim() || null },
            {
              onSuccess: () => {
                setTitle('')
                setDescription('')
              },
            },
          )
        }}
      >
        <label htmlFor="title">New list</label>
        <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" />
        <label htmlFor="desc">Description (optional)</label>
        <input id="desc" value={description} onChange={(e) => setDescription(e.target.value)} />
        <button className="mt-2" disabled={!title.trim() || create.isPending}>
          Make list
        </button>
        <MutationError error={create.error} />
      </form>

      <div className="mt-3">
        <Async query={q} isEmpty={(d) => d.length === 0} empty="You don't have any lists yet.">
          {(lists) => (
            <ul className="m-0 list-none p-0">
              {lists.map((l) => (
                <li key={l.id} className="border-b border-pogo-700 py-3">
                  {editing === l.id ? (
                    <div className="row">
                      <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                      <button
                        
                        disabled={!editTitle.trim() || update.isPending}
                        onClick={() =>
                          update.mutate({ id: l.id, title: editTitle.trim() }, { onSuccess: () => setEditing(null) })
                        }
                      >
                        Save
                      </button>
                      <button onClick={() => setEditing(null)}>Cancel</button>
                    </div>
                  ) : (
                    <>
                      <Link to={`/listas/${l.id}`} className="font-bold">
                        {l.title}
                      </Link>{' '}
                      <span className="muted">({l.items.length} gigs)</span>
                      {l.description && <div className="muted">{l.description}</div>}
                      <div className="row mt-2">
                        <button
                          onClick={() => {
                            setEditing(l.id)
                            setEditTitle(l.title)
                          }}
                        >
                          Rename
                        </button>
                        <button
                          disabled={del.isPending}
                          onClick={() => {
                            if (window.confirm(`Delete the list "${l.title}"?`)) del.mutate(l.id)
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Async>
        <MutationError error={update.error ?? del.error} />
      </div>
    </div>
  )
}
