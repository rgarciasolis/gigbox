// Ultimas busquedas de la lupa: los resultados que se han abierto (las 5 mas recientes, solo en este navegador).

const KEY = 'pogo.recentLookups.v1'
const MAX = 5

export interface Lookup {
  to: string
  title: string
  kind: string
}

export function loadLookups(): Lookup[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(raw) ? raw.slice(0, MAX) : []
  } catch {
    return []
  }
}

function save(list: Lookup[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    // sin almacenamiento: el historial simplemente no persiste
  }
}

export function addLookup(item: Lookup) {
  save([item, ...loadLookups().filter((r) => r.to !== item.to)].slice(0, MAX))
}

export function clearLookups() {
  save([])
}
