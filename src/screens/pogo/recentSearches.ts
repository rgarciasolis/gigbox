// Ultimas busquedas de gigs: se guardan solo en este navegador (las 5 mas recientes, sin repetidas).

const KEY = 'pogo.recentGigSearches.v1'
export const RECENT_MAX = 5

export interface RecentSearch {
  label: string
  artist: string
  artistId: string
  country: string
  city: string
  venueId: string
  from: string
  to: string
}

export function loadRecent(): RecentSearch[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(raw) ? raw.slice(0, RECENT_MAX) : []
  } catch {
    return []
  }
}

function save(list: RecentSearch[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    // sin almacenamiento: el historial simplemente no persiste
  }
}

/** Anade una busqueda al principio (si ya estaba, la sube) y devuelve la lista nueva. */
export function addRecent(item: RecentSearch): RecentSearch[] {
  const next = [item, ...loadRecent().filter((r) => r.label !== item.label)].slice(0, RECENT_MAX)
  save(next)
  return next
}

export function clearRecent(): RecentSearch[] {
  save([])
  return []
}
