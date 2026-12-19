export type FilmRatingValue =
  | 0.5
  | 1
  | 1.5
  | 2
  | 2.5
  | 3
  | 3.5
  | 4
  | 4.5
  | 5

export interface FilmSummary {
  id: string
  tmdbId: number
  title: string
  originalTitle: string
  year: number
  runtime: number | null
  director: string
  genres: string[]
  studios: string[]
  posterUrl: string | null
  backdropUrl: string | null
  posterColor: string
  voteAverage: number
  rating: number
  voteCount: number
  popularity: number
  featured: boolean
  trending: boolean
}

export interface Film extends FilmSummary {
  overview: string
  tagline: string
  releaseDate: string
  originalLanguage: string
  countries: string[]
  cast: string[]
  similarIds: string[]
}
