import type { FeedRepository } from '@/domain/repositories'
import { ACTIVITY_LIST_MAX, COMMUNITY_REVIEWS_MAX, HOME_BLOCK_SIZE } from '@/domain/limits'
import type {
  CommunityListScope,
  CommunityReviewScope,
  ContactWishlistAdd,
  FriendsGig,
  HomeFeed,
  ListSummary,
  ReviewView,
} from '@/domain/types'
import { getMockConfig } from './config'
import { ME_ID, gigs, state, userById, venueById } from './db'
import { call } from './latency'
import { followingIds, isPastGig, me, myWishlist, reviewView, summary } from './selectors'

const DAY_MS = 86_400_000
const NEW_WINDOW_DAYS = 30

function contactWishlistAdds(): ContactWishlistAdd[] {
  if (getMockConfig().empty) return []
  const following = new Set(followingIds())
  return state.activities
    .filter((a) => a.type === 'wishlist_add' && following.has(a.userId))
    .filter((a) => !isPastGig(gigs.find((g) => g.id === a.gigId)!))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, ACTIVITY_LIST_MAX)
    .map((a) => ({ user: userById.get(a.userId)!, gig: summary(a.gigId), addedAt: a.createdAt }))
}

function contactReviews(): ReviewView[] {
  if (getMockConfig().empty) return []
  const following = new Set(followingIds())
  return state.attendances
    .filter((a) => a.review && following.has(a.userId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, ACTIVITY_LIST_MAX)
    .map(reviewView)
}

/** Listas PUBLICAS (no la Wishlist) con alta conocida: la de la lista o la de su primer concierto. */
function listSummaries(pick: (ownerId: string) => boolean): ListSummary[] {
  return state.gigslists
    .filter((l) => l.kind === 'custom' && l.isPublic === true && l.items.length > 0 && pick(l.userId))
    .map((l) => ({
      list: l,
      owner: userById.get(l.userId)!,
      createdAt: l.createdAt ?? l.items.map((i) => i.addedAt).sort()[0],
    }))
    .filter((s) => s.owner)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** Resenas ordenadas por votos (de cualquier usuario); a igualdad, las mas recientes. */
function popularReviewViews(): ReviewView[] {
  const likes = new Map<string, number>()
  for (const l of state.reviewLikes) likes.set(l.attendanceId, (likes.get(l.attendanceId) ?? 0) + 1)
  return state.attendances
    .filter((a) => a.review)
    .sort((a, b) => (likes.get(b.id) ?? 0) - (likes.get(a.id) ?? 0) || b.createdAt.localeCompare(a.createdAt))
    .map(reviewView)
}

/** Agrupa las altas de los contactos por concierto (el mas reciente primero). */
function groupByGig(adds: ContactWishlistAdd[]): FriendsGig[] {
  const byGig = new Map<string, FriendsGig>()
  for (const a of adds) {
    const found = byGig.get(a.gig.gig.id)
    if (found) found.users.push(a.user)
    else byGig.set(a.gig.gig.id, { gig: a.gig, users: [a.user], addedAt: a.addedAt })
  }
  return [...byGig.values()]
}

export const feedRepository: FeedRepository = {
  listContactWishlistAdds: () => call(contactWishlistAdds),
  listContactReviews: () => call(contactReviews),
  listCommunityReviews: (scope: CommunityReviewScope) =>
    call(() => {
      if (getMockConfig().empty) return []
      if (scope === 'popular') return popularReviewViews().slice(0, COMMUNITY_REVIEWS_MAX)
      const following = new Set(followingIds())
      return state.attendances
        .filter((a) => a.review && following.has(a.userId))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, COMMUNITY_REVIEWS_MAX)
        .map(reviewView)
    }),
  listCommunityLists: (scope: CommunityListScope) =>
    call(() => {
      if (getMockConfig().empty) return []
      const following = new Set(followingIds())
      const city = me().city
      return scope === 'friends'
        ? listSummaries((id) => following.has(id))
        : listSummaries((id) => id !== ME_ID && userById.get(id)?.city === city)
    }),
  getHome: () =>
    call((): HomeFeed => {
      const city = me().city
      const hasContacts = followingIds().length > 0
      if (getMockConfig().empty) {
        return {
          city,
          hasContacts,
          friendsGigs: [],
          moreFriendsGigs: false,
          latestInCity: [],
          friendsLists: [],
          cityLists: [],
          friendsReviews: [],
          moreFriendsReviews: false,
          popularReviews: [],
          counters: { newGigs: 0, inWishlist: 0, newReviews: 0 },
        }
      }
      const since = Date.now() - NEW_WINDOW_DAYS * DAY_MS

      const friendsAll = groupByGig(contactWishlistAdds())
      const reviewsAll = contactReviews()

      const inCity = gigs.filter((g) => !isPastGig(g) && venueById.get(g.venueId)!.city === city)
      const latestInCityAll = [...inCity].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

      const popularReviews = popularReviewViews().slice(0, HOME_BLOCK_SIZE)

      const following = new Set(followingIds())
      return {
        city,
        hasContacts,
        friendsGigs: friendsAll.slice(0, HOME_BLOCK_SIZE),
        moreFriendsGigs: friendsAll.length > HOME_BLOCK_SIZE,
        latestInCity: latestInCityAll.slice(0, HOME_BLOCK_SIZE).map((g) => summary(g.id)),
        friendsLists: listSummaries((id) => following.has(id)).slice(0, HOME_BLOCK_SIZE),
        cityLists: listSummaries((id) => id !== ME_ID && userById.get(id)?.city === city).slice(0, HOME_BLOCK_SIZE),
        friendsReviews: reviewsAll.slice(0, HOME_BLOCK_SIZE),
        moreFriendsReviews: reviewsAll.length > HOME_BLOCK_SIZE,
        popularReviews,
        counters: {
          newGigs: inCity.filter((g) => new Date(g.createdAt).getTime() >= since).length,
          inWishlist: myWishlist().items.filter((i) => !isPastGig(gigs.find((g) => g.id === i.gigId)!)).length,
          newReviews: state.attendances.filter(
            (a) => a.review && following.has(a.userId) && new Date(a.createdAt).getTime() >= since,
          ).length,
        },
      }
    }),
}
