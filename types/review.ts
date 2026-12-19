import type { FilmRatingValue } from './film'

export interface Review {
  id: string
  uid: string
  authorName: string
  authorUsername: string
  authorAvatarColor: string
  filmId: string
  filmTitle: string
  filmYear: number
  filmDirector: string
  filmPosterUrl: string | null
  filmPosterColor: string
  rating: FilmRatingValue | null
  title: string
  body: string
  hasSpoiler: boolean
  watchedAt: string | null
  likesCount: number
  createdAt: string
  updatedAt: string
}

export interface ReviewDraft {
  filmId: string
  rating: FilmRatingValue | null
  title: string
  body: string
  hasSpoiler: boolean
  watchedAt: string | null
}

export type ReviewSortOption = 'newest' | 'oldest' | 'highest' | 'lowest'
