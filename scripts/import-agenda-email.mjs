#!/usr/bin/env node
// Importa la agenda de conciertos que sale de las newsletters de sellos y grupos
// ("Agenda conciertos (email).xlsx" de Drive, exportado a JSON: [{date, artists, venue, city, country, link}]).
//
//   node scripts/import-agenda-email.mjs [data/source/agenda-email-raw.json]
//
// - "artists" puede traer varios artistas separados por coma ("Mudhoney, The Damned").
// - Artistas: se comparan con los de Songkick y los del Excel (scripts/lib/artist-key.mjs); los que faltan se crean.
// - Salas: se comparan dentro de la misma ciudad con las de Songkick y del Excel (scripts/lib/venue-key.mjs); las nuevas
//   usan las coordenadas de su ciudad (data/source/agenda-cities.json) mas una variacion estable por nombre.
// - Filas de la misma fecha y sala se unen en un solo concierto; se descartan los que ya existen (misma fecha, sala y
//   algun artista en comun).
// Salida: data/source/agenda-{venues,artists,events}.json (con pais, para el filtro por pais) y un resumen por consola.

import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createNormalizer } from './lib/artist-key.mjs'
import { createVenueNormalizer } from './lib/venue-key.mjs'

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..', 'data/source')
const read = (n) => JSON.parse(readFileSync(join(SRC, n), 'utf8'))
const raw = read(process.argv[2] ?? 'agenda-email-raw.json')
const centers = read('agenda-cities.json')
const skArtists = read('songkick-artists.json')
const xlArtists = read('excel-artists.json')
const skVenues = read('songkick-venues.json')
const xlVenues = read('excel-venues.json')
const skEvents = read('songkick-events.json')
const xlEvents = read('excel-events.json')

const COUNTRY = {
  Espana: 'España', Belgica: 'Bélgica', 'Paises Bajos': 'Países Bajos', Canada: 'Canadá', Mexico: 'México',
  Hungria: 'Hungría', Rumania: 'Rumanía', 'Republica Checa': 'Chequia',
}
const country = (c) => COUNTRY[c] ?? c

const norm = createNormalizer(SRC)
const vn = createVenueNormalizer(SRC)

function hash(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return (h >>> 0) / 4294967296
}

// --- Artistas
const known = new Map() // clave -> id (sk o xl)
for (const a of skArtists) if (!known.has(norm.key(a.name))) known.set(norm.key(a.name), a.sk)
for (const a of xlArtists) if (!known.has(norm.key(a.name))) known.set(norm.key(a.name), a.id)
const spelling = new Map()
const rows = []
for (const r of raw) {
  const names = String(r.artists).split(',').map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean)
  const keys = [...new Set(names.map((n) => norm.key(n)).filter(Boolean))]
  names.forEach((n) => {
    const k = norm.key(n)
    const m = spelling.get(k) ?? new Map()
    m.set(n, (m.get(n) ?? 0) + 1)
    spelling.set(k, m)
  })
  if (!keys.length) continue
  rows.push({ date: r.date, venue: r.venue.trim(), city: r.city.trim(), country: country(r.country), keys })
}
const best = (m) => [...m].sort((a, b) => b[1] - a[1] || b[0].length - a[0].length || a[0].localeCompare(b[0]))[0][0]
const newArtists = []
for (const [k, m] of [...spelling].sort((a, b) => a[0].localeCompare(b[0]))) {
  if (known.has(k)) continue
  const id = `ag-artist-${newArtists.length + 1}`
  newArtists.push({ id, name: norm.display(best(m)), genre: '' })
  known.set(k, id)
}

// --- Salas
const venueByKey = new Map()
for (const v of skVenues) if (!venueByKey.has(vn.key(v.name, v.city))) venueByKey.set(vn.key(v.name, v.city), v.sk)
for (const v of xlVenues) if (!venueByKey.has(vn.key(v.name, v.city))) venueByKey.set(vn.key(v.name, v.city), v.id)
const newVenues = []
const preexisting = new Set(venueByKey.keys())
const venueSeen = new Set()
for (const e of rows) {
  e.vk = vn.key(e.venue, e.city)
  if (venueByKey.has(e.vk)) {
    if (preexisting.has(e.vk)) venueSeen.add(e.vk)
    continue
  }
  const c = centers[e.city]
  if (!c) throw new Error(`Falta la ciudad "${e.city}" en agenda-cities.json`)
  const id = `ag-venue-${newVenues.length + 1}`
  newVenues.push({
    id,
    name: vn.display(e.venue),
    address: '',
    city: e.city,
    country: e.country,
    lat: Number((c[0] + (hash(e.vk + 'a') - 0.5) * 0.04).toFixed(5)),
    lng: Number((c[1] + (hash(e.vk + 'b') - 0.5) * 0.05).toFixed(5)),
  })
  venueByKey.set(e.vk, id)
}

// --- Conciertos
const existing = new Map() // fecha|sala -> artistas
const venueKeyById = new Map([...venueByKey].map(([k, id]) => [id, k]))
const addExisting = (events) => {
  for (const ev of events) {
    const vk = venueKeyById.get(ev.venue)
    if (!vk) continue
    const k = `${ev.date}|${vk}`
    existing.set(k, new Set([...(existing.get(k) ?? []), ...ev.artists]))
  }
}
// las salas de Songkick/Excel ya estan en venueByKey; las nuevas de esta agenda no pueden coincidir
addExisting(skEvents)
addExisting(xlEvents)
const merged = new Map()
let dups = 0
for (const e of rows) {
  const k = `${e.date}|${e.vk}`
  const refs = e.keys.map((x) => known.get(x))
  const ex = existing.get(k)
  if (ex && refs.some((r) => ex.has(r))) {
    dups++
    continue
  }
  const m = merged.get(k) ?? { date: e.date, venue: venueByKey.get(e.vk), artists: [] }
  for (const r of refs) if (!m.artists.includes(r)) m.artists.push(r)
  merged.set(k, m)
}
const events = [...merged.values()].sort((a, b) => a.date.localeCompare(b.date))

writeFileSync(join(SRC, 'agenda-artists.json'), JSON.stringify(newArtists))
writeFileSync(join(SRC, 'agenda-venues.json'), JSON.stringify(newVenues))
writeFileSync(join(SRC, 'agenda-events.json'), JSON.stringify(events))

console.log(`Filas: ${raw.length} | conciertos importados: ${events.length} | ya existentes: ${dups}`)
console.log(`Artistas distintos: ${spelling.size} | ya en la BBDD: ${spelling.size - newArtists.length} | nuevos: ${newArtists.length}`)
console.log(`Salas ya en la BBDD: ${venueSeen.size} | nuevas: ${newVenues.length}`)
