import type { FilmRatingValue } from './film'

export interface DiaryEntry {
  id: string
  uid: string
  filmId: string
  filmTitle: string
  filmYear: number
  filmPosterUrl: string | null
  watchedDate: string
  rating: FilmRatingValue | null
  liked: boolean
  rewatch: boolean
  note: string
  createdAt: string
  updatedAt: string
}

export interface DiaryEntryDraft {
  filmId: string
  watchedDate: string
  rating: FilmRatingValue | null
  liked: boolean
  rewatch: boolean
  note: string
}
