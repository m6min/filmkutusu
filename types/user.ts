import type { FilmRatingValue } from './film'

export interface UserProfile {
  uid: string
  email: string
  displayName: string
  username: string
  bio: string
  avatarColor: string
  favoriteGenreSlugs: string[]
  createdAt: string
  updatedAt: string
}

export interface UserFilmState {
  id: string
  uid: string
  filmId: string
  filmTitle: string
  filmYear: number
  filmPosterUrl: string | null
  watched: boolean
  liked: boolean
  inWatchlist: boolean
  rating: FilmRatingValue | null
  updatedAt: string
}

export type UserLibraryTab = 'watchlist' | 'watched' | 'liked'

export interface UserStats {
  watchedCount: number
  watchlistCount: number
  likedCount: number
  reviewCount: number
  diaryCount: number
  listCount: number
  averageRating: number | null
}
