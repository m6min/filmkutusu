export interface FilmListItem {
  filmId: string
  filmTitle: string
  filmYear: number
  filmDirector: string
  filmPosterUrl: string | null
  filmPosterColor: string
  note: string
  addedAt: string
  order: number
}

export interface FilmList {
  id: string
  uid: string
  title: string
  description: string
  isPublic: boolean
  items: FilmListItem[]
  createdAt: string
  updatedAt: string
}

export interface FilmListDraft {
  title: string
  description: string
  isPublic: boolean
}
