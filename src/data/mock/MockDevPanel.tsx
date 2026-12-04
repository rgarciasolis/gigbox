import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { getMockConfig, setMockConfig, type MockConfig } from './config'
import { resetMockState } from './db'
import { generateTestNotification } from './notifications'

/** Panel para simular latencia, errores y listas vacías. Solo se carga con el adaptador mock. */
export default function MockDevPanel() {
  const qc = useQueryClient()
  const [cfg, setCfg] = useState<MockConfig>(getMockConfig())

  const change = (patch: Partial<MockConfig>) => {
    setCfg(setMockConfig(patch))
    qc.invalidateQueries()
  }

  return (
    <div className="box">
      <p className="muted">Sample data saved in this browser. These settings don't exist with the real adapter.</p>
      <label style={{ fontWeight: 400 }}>
        <input type="checkbox" checked={cfg.latency} onChange={(e) => change({ latency: e.target.checked })} /> Simulated latency
        (300-600 ms)
      </label>
      <label style={{ fontWeight: 400 }}>
        <input type="checkbox" checked={cfg.empty} onChange={(e) => change({ empty: e.target.checked })} /> Empty lists
      </label>
      <label style={{ fontWeight: 400 }}>
        <input type="checkbox" checked={cfg.noContacts} onChange={(e) => change({ noContacts: e.target.checked })} /> No friends
        (Home in city mode)
      </label>
      <label htmlFor="err">Error chance: {Math.round(cfg.errorRate * 100)}%</label>
      <input
        id="err"
        type="range"
        min={0}
        max={1}
        step={0.1}
        value={cfg.errorRate}
        onChange={(e) => change({ errorRate: Number(e.target.value) })}
      />
      <div className="mt-2">
        <button
          onClick={() => {
            if (generateTestNotification() === null) window.alert('No upcoming gigs left without an alert.')
            qc.invalidateQueries()
          }}
        >
          Make a test alert
        </button>{' '}
        <button
          onClick={() => {
            if (window.confirm('Your changes will be erased and you’ll go back to the starting data. Continue?')) resetMockState()
          }}
        >
          Reset sample data
        </button>
      </div>
    </div>
  )
}
