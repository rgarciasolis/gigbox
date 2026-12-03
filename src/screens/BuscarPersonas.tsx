import { useState } from 'react'
import { Async, GigList, UserRow, useDebounced } from '@/components/ui'
import { Page, TextField } from '@/components/pogo'
import { useSearchUsers } from '@/queries'

export function BuscarPersonas() {
  const [text, setText] = useState('')
  const query = useDebounced(text.trim())
  const q = useSearchUsers(query)
  return (
    <Page title="People">
      <TextField
        aria-label="Nombre o usuario"
        value={text}
        placeholder="Nombre o usuario"
        onChange={(e) => setText(e.target.value)}
      />
      <div className="mt-8">
        <Async query={q} isEmpty={(d) => d.length === 0} empty="No se ha encontrado a nadie.">
          {(list) => (
            <GigList>
              {list.map((s) => (
                <UserRow key={s.user.id} s={s} />
              ))}
            </GigList>
          )}
        </Async>
      </div>
    </Page>
  )
}
