// Modelo de dominio. Replica el esquema final (Postgres): ver docs/DATA_MODEL.md.
// Los IDs son UUID (string). Las fechas son ISO 8601 (string).

export type ID = string
export type ISODate = string

export interface User {
  id: ID
  username: string
  displayName: string
  bio: string
  city: string
  createdAt: ISODate
}

export interface Artist {
  id: ID
  name: string
  genre: string
}

export interface Venue {
  id: ID
  name: string
  address: string
  city: string
  country: string
  lat: number
  lng: number
}

export interface Gig {
  id: ID
  artistIds: ID[] // cartel: el primero es cabeza de cartel
  venueId: ID
  startsAt: ISODate
  imageUrl: string | null
  createdAt: ISODate // cuando se anadio al catalogo
}

/** Asistencia de un usuario a un concierto pasado (Fui), con nota, resena, tags y foto. */
export interface Attendance {
  id: ID
  userId: ID
  gigId: ID
  rating: number | null // 0.5 a 5, pasos de 0.5
  review: string | null
  tagIds: ID[]
  photoUrl: string | null
  createdAt: ISODate
}

export type TicketStatus = 'no_ticket' | 'has_ticket'
export type GigslistKind = 'wishlist' | 'custom'

export interface GigslistItem {
  gigId: ID
  addedAt: ISODate
  ticketStatus: TicketStatus // solo tiene sentido en la wishlist
}

/** Lista de conciertos. kind 'wishlist' es la lista unica de futuros; 'custom' son las listas personales. */
export interface Gigslist {
  id: ID
  userId: ID
  kind: GigslistKind
  title: string
  description: string | null
  items: GigslistItem[]
  /** Alta de la lista (las de los datos de ejemplo la derivan de su primer concierto). */
  createdAt?: string
  /** Publica: aparece en Community para el resto. Por defecto (sin marcar) la lista es privada. */
  isPublic?: boolean
}

export interface Tag {
  id: ID
  userId: ID
  name: string
}

export interface Follow {
  followerId: ID
  followeeId: ID
  createdAt: ISODate
}

export type ActivityType = 'wishlist_add' | 'review' | 'attended'

export interface Activity {
  id: ID
  userId: ID
  type: ActivityType
  gigId: ID
  attendanceId: ID | null
  createdAt: ISODate
}

export interface GigLike {
  userId: ID
  gigId: ID
}

export interface ReviewLike {
  userId: ID
  attendanceId: ID
}

/** Un usuario sigue a un artista (gratis). Alimenta los avisos de la pestana Artists (Plus). */
export interface ArtistFollow {
  userId: ID
  artistId: ID
  createdAt: ISODate
}

export type NotificationType = 'artist_gig_announced' | 'review_like' | 'new_follower'

/** Aviso del buzon. Los de like y seguidor se generan en servidor (triggers), no desde el cliente. */
export interface Notification {
  id: ID
  userId: ID // destinatario
  type: NotificationType
  createdAt: ISODate
  read: boolean
  actorId: ID | null // quien hizo el like o el follow
  gigId: ID | null
  artistId: ID | null
  attendanceId: ID | null
}

export interface ExternalRef {
  id: ID
  entityType: 'artist' | 'venue' | 'gig'
  entityId: ID
  provider: 'musicbrainz' | 'ticketmaster' | 'setlistfm' | 'songkick' | 'bandsintown'
  externalId: string
}

// ---------------------------------------------------------------------------
// Vistas compuestas (lo que devuelven los repositorios a las pantallas)
// ---------------------------------------------------------------------------

export interface GigSummary {
  gig: Gig
  artists: Artist[]
  venue: Venue
  avgRating: number | null
  attendeeCount: number
  isPast: boolean
  likedByMe: boolean
  inMyWishlist: boolean
  attendedByMe: boolean
}

export interface ReviewView {
  attendance: Attendance
  user: User
  gig: GigSummary
  likeCount: number
  likedByMe: boolean
}

export interface ContactActivityEntry {
  user: User
  kind: 'attended' | 'going'
}

export interface GigDetail extends GigSummary {
  myAttendance: Attendance | null
  myTicketStatus: TicketStatus | null
  myListIds: ID[]
  reviews: ReviewView[]
  contacts: ContactActivityEntry[] // amigos que fueron o van
}

export interface WishlistEntry {
  item: GigslistItem
  gig: GigSummary
}

export interface ListDetail {
  list: Gigslist
  entries: WishlistEntry[]
  owner: User
}

export interface AttendanceView {
  attendance: Attendance
  gig: GigSummary
  tags: Tag[]
  liked: boolean
}

export interface ProfileStats {
  concertsTotal: number
  concertsThisYear: number
  artists: number
  venues: number
  cities: number
  following: number
  followers: number
}

export interface ActivityView {
  activity: Activity
  user: User
  gig: GigSummary
  review: Attendance | null
}

/** Linea de mi actividad: algo que hice o un me gusta que ha recibido una resena mia. */
export interface ActivityEntry {
  id: ID
  createdAt: ISODate
  type: ActivityType | 'like_received'
  gig: GigSummary
  actor: User | null // quien dio el me gusta
}

export interface ProfileView {
  user: User
  stats: ProfileStats
  favorites: GigSummary[]
  latest: GigSummary[]
  recentActivity: ActivityView[]
  isMe: boolean
  isFollowing: boolean
}

export interface UserSummary {
  user: User
  isFollowing: boolean
  concertsTotal: number
}

export interface StatsView {
  byYear: { year: number; count: number }[]
  topArtists: { artist: Artist; count: number }[]
  topVenues: { venue: Venue; count: number }[]
  topCities: { city: string; count: number }[]
  topGenres: { genre: string; count: number }[]
  avgRating: number | null
}

export interface SubscriptionState {
  plus: boolean
}

export interface NotificationView {
  notification: Notification
  actor: User | null
  gig: GigSummary | null
  artist: Artist | null
}

export type NotificationTab = 'artists' | 'interactions'

export interface NotificationSettings {
  radiusKm: number
}

/** Radios disponibles para los avisos de artistas (km) y valor por defecto. */
/** 0 = sin limite de distancia. */
export const RADIUS_NO_LIMIT = 0
export const NOTIFICATION_RADIUS_OPTIONS = [25, 50, 100, 200, 500, RADIUS_NO_LIMIT] as const
export const DEFAULT_NOTIFICATION_RADIUS_KM = 50

// ---------------------------------------------------------------------------
// Filtros y parametros
// ---------------------------------------------------------------------------

export type TimeScope = 'all' | 'future' | 'past'

export interface GigFilters {
  artistId?: ID
  artistQuery?: string
  country?: string
  city?: string
  venueId?: ID
  genre?: string
  dateFrom?: string // YYYY-MM-DD
  dateTo?: string // YYYY-MM-DD
  scope: TimeScope
}

export interface GigFacets {
  countries: string[]
  cities: string[]
  genres: string[]
  venues: Venue[]
  /** Conciertos de cada sala (id de sala -> numero). */
  venueGigCounts: Record<ID, number>
  /** Total de conciertos del catalogo (para el contador del menu). */
  gigCount: number
}

/** Un contacto ha anadido un concierto futuro a su Wishlist. */
export interface ContactWishlistAdd {
  user: User
  gig: GigSummary
  addedAt: ISODate
}

/** Upcoming gig que han guardado varios contactos (se agrupa por concierto). */
export interface FriendsGig {
  gig: GigSummary
  users: User[]
  addedAt: ISODate
}

/** Lista con su autora o autor, para los bloques de la pestana Lists. */
export interface ListSummary {
  list: Gigslist
  owner: User
  /** Fecha de alta (la de la lista o, si no la tiene, la de su primer concierto). */
  createdAt: string
}

/** Community: filtros de cada pestana. Reviews: contactos o populares (todo el sitio). Lists: contactos o tu ciudad. */
export type CommunityReviewScope = 'friends' | 'popular'
export type CommunityListScope = 'friends' | 'city'

/** Busqueda frecuente en una ciudad: artista y numero de busquedas. */
export interface PopularSearch {
  artist: Artist
  searches: number
}

export interface HomeFeed {
  city: string
  /** El usuario sigue a alguien (si no, los bloques de contactos salen vacios con un aviso). */
  hasContacts: boolean
  /** Los ultimos HOME_BLOCK_SIZE; el resto va en la pantalla Ver mas. */
  friendsGigs: FriendsGig[]
  moreFriendsGigs: boolean
  latestInCity: GigSummary[]
  /** Ultimas HOME_BLOCK_SIZE listas creadas por los contactos. */
  friendsLists: ListSummary[]
  /** Ultimas HOME_BLOCK_SIZE listas creadas en la ciudad del usuario (de cualquiera menos suyas). */
  cityLists: ListSummary[]
  friendsReviews: ReviewView[]
  moreFriendsReviews: boolean
  popularReviews: ReviewView[]
  counters: {
    /** Conciertos futuros de tu ciudad anadidos al catalogo en los ultimos 30 dias. */
    newGigs: number
    /** Conciertos futuros en tu Wishlist. */
    inWishlist: number
    /** Resenas de tus contactos de los ultimos 30 dias. */
    newReviews: number
  }
}
