import { acceptHMRUpdate, defineStore } from 'pinia'
import { computed, ref } from 'vue'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  type Firestore,
} from 'firebase/firestore'
import type {
  DiaryEntry,
  DiaryEntryDraft,
  FilmRatingValue,
  FilmSummary,
  Review,
  ReviewDraft,
  UserFilmState,
} from '~/types'
import { mapFirebaseError } from '~/utils/firebaseErrors'
import { useAuthStore } from './auth'

function getDb(): Firestore | null {
  if (!import.meta.client) {
    return null
  }
  return useNuxtApp().$firebaseDb ?? null
}

function buildUserFilmDocId(uid: string, filmId: string): string {
  return `${uid}_${filmId}`
}

export const useLibraryStore = defineStore('library', () => {
  const filmStates = ref<Record<string, UserFilmState>>({})
  const diaryEntries = ref<DiaryEntry[]>([])
  const userReviews = ref<Review[]>([])
  const publicReviews = ref<Review[]>([])

  const loading = ref(false)
  const reviewsLoading = ref(false)
  const error = ref<string | null>(null)
  const loadedForUid = ref<string | null>(null)

  const allFilmStates = computed(() => Object.values(filmStates.value))
  const watchlist = computed(() => allFilmStates.value.filter((item) => item.inWatchlist))
  const watchedFilms = computed(() => allFilmStates.value.filter((item) => item.watched))
  const likedFilms = computed(() => allFilmStates.value.filter((item) => item.liked))

  const averageRating = computed<number | null>(() => {
    const rated = allFilmStates.value.filter(
      (item): item is UserFilmState & { rating: FilmRatingValue } => item.rating !== null,
    )
    if (rated.length === 0) {
      return null
    }
    const sum = rated.reduce((acc, item) => acc + item.rating, 0)
    return Math.round((sum / rated.length) * 10) / 10
  })

  function getFilmState(filmId: string): UserFilmState | null {
    return filmStates.value[filmId] ?? null
  }

  function reset(): void {
    filmStates.value = {}
    diaryEntries.value = []
    userReviews.value = []
    loadedForUid.value = null
    error.value = null
  }

  async function loadUserLibrary(force = false): Promise<void> {
    const authStore = useAuthStore()
    const currentUid = authStore.uid
    if (!currentUid) {
      reset()
      return
    }
    if (loadedForUid.value === currentUid && !force) {
      return
    }

    const db = getDb()
    if (!db) {
      return
    }

    loading.value = true
    error.value = null

    try {
      const [statesSnap, diarySnap, reviewsSnap] = await Promise.all([
        getDocs(query(collection(db, 'userFilms'), where('uid', '==', currentUid))),
        getDocs(query(collection(db, 'diaryEntries'), where('uid', '==', currentUid))),
        getDocs(query(collection(db, 'reviews'), where('uid', '==', currentUid))),
      ])

      const nextStates: Record<string, UserFilmState> = {}
      statesSnap.forEach((docSnap) => {
        const data = docSnap.data() as UserFilmState
        nextStates[data.filmId] = {
          ...data,
          id: docSnap.id,
        }
      })

      filmStates.value = nextStates
      diaryEntries.value = diarySnap.docs
        .map((docSnap) => ({
          ...(docSnap.data() as Omit<DiaryEntry, 'id'>),
          id: docSnap.id,
        }))
        .sort((a, b) => b.watchedDate.localeCompare(a.watchedDate))
      userReviews.value = reviewsSnap.docs
        .map((docSnap) => ({
          ...(docSnap.data() as Omit<Review, 'id'>),
          id: docSnap.id,
        }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      loadedForUid.value = currentUid
    } catch (err) {
      error.value = mapFirebaseError(err, 'Kütüphane verileri yüklenemedi.')
    } finally {
      loading.value = false
    }
  }

  async function upsertFilmState(
    film: Pick<FilmSummary, 'id' | 'title' | 'year' | 'posterUrl'>,
    patch: Partial<Pick<UserFilmState, 'watched' | 'liked' | 'inWatchlist' | 'rating'>>,
  ): Promise<UserFilmState | null> {
    const authStore = useAuthStore()
    if (!authStore.uid) {
      error.value = 'Bu işlem için oturum açmanız gerekiyor.'
      return null
    }
    const db = getDb()
    if (!db) {
      error.value = 'Firebase bağlantısı hazır değil.'
      return null
    }

    const docId = buildUserFilmDocId(authStore.uid, film.id)
    const existing = filmStates.value[film.id]
    const now = new Date().toISOString()

    const nextState: UserFilmState = {
      id: docId,
      uid: authStore.uid,
      filmId: film.id,
      filmTitle: film.title,
      filmYear: film.year,
      filmPosterUrl: film.posterUrl,
      watched: patch.watched ?? existing?.watched ?? false,
      liked: patch.liked ?? existing?.liked ?? false,
      inWatchlist: patch.inWatchlist ?? existing?.inWatchlist ?? false,
      rating: patch.rating !== undefined ? patch.rating : (existing?.rating ?? null),
      updatedAt: now,
    }

    error.value = null
    try {
      await setDoc(doc(db, 'userFilms', docId), nextState)
      filmStates.value = {
        ...filmStates.value,
        [film.id]: nextState,
      }
      return nextState
    } catch (err) {
      error.value = mapFirebaseError(err, 'Film durumu kaydedilemedi.')
      return null
    }
  }

  async function toggleWatchlist(
    film: Pick<FilmSummary, 'id' | 'title' | 'year' | 'posterUrl'>,
  ): Promise<boolean> {
    const current = getFilmState(film.id)?.inWatchlist ?? false
    const updated = await upsertFilmState(film, { inWatchlist: !current })
    return updated !== null
  }

  async function toggleWatched(
    film: Pick<FilmSummary, 'id' | 'title' | 'year' | 'posterUrl'>,
  ): Promise<boolean> {
    const current = getFilmState(film.id)?.watched ?? false
    const updated = await upsertFilmState(film, { watched: !current })
    return updated !== null
  }

  async function toggleLiked(
    film: Pick<FilmSummary, 'id' | 'title' | 'year' | 'posterUrl'>,
  ): Promise<boolean> {
    const current = getFilmState(film.id)?.liked ?? false
    const updated = await upsertFilmState(film, { liked: !current })
    return updated !== null
  }

  async function setRating(
    film: Pick<FilmSummary, 'id' | 'title' | 'year' | 'posterUrl'>,
    rating: FilmRatingValue | null,
  ): Promise<boolean> {
    const updated = await upsertFilmState(film, {
      rating,
      watched: rating !== null ? true : (getFilmState(film.id)?.watched ?? false),
    })
    return updated !== null
  }

  async function fetchPublicReviews(options?: {
    filmId?: string
    maxItems?: number
  }): Promise<Review[]> {
    const db = getDb()
    if (!db) {
      return []
    }

    reviewsLoading.value = true
    try {
      const maxItems = options?.maxItems ?? 24
      const constraints = options?.filmId
        ? [where('filmId', '==', options.filmId)]
        : [orderBy('createdAt', 'desc'), limit(maxItems)]

      const snap = await getDocs(query(collection(db, 'reviews'), ...constraints))
      const rawItems = snap.docs.map((docSnap) => ({
        ...(docSnap.data() as Omit<Review, 'id'>),
        id: docSnap.id,
      }))
      const items = options?.filmId
        ? rawItems.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, maxItems)
        : rawItems

      if (!options?.filmId) {
        publicReviews.value = items
      }
      return items
    } catch (err) {
      error.value = mapFirebaseError(err, 'Yorumlar yüklenemedi.')
      return []
    } finally {
      reviewsLoading.value = false
    }
  }

  async function addReview(
    film: Pick<FilmSummary, 'id' | 'title' | 'year' | 'director' | 'posterUrl' | 'posterColor'>,
    draft: ReviewDraft,
  ): Promise<Review | null> {
    const authStore = useAuthStore()
    if (!authStore.uid || !authStore.profile) {
      error.value = 'Yorum yazmak için oturum açmanız gerekiyor.'
      return null
    }
    const db = getDb()
    if (!db) {
      error.value = 'Firebase bağlantısı hazır değil.'
      return null
    }

    const now = new Date().toISOString()
    const payload: Omit<Review, 'id'> = {
      uid: authStore.uid,
      authorUsername: authStore.profile.username,
      authorAvatarColor: authStore.profile.avatarColor,
      filmId: film.id,
      filmTitle: film.title,
      filmYear: film.year,
      filmDirector: film.director,
      filmPosterUrl: film.posterUrl,
      filmPosterColor: film.posterColor,
      rating: draft.rating,
      title: draft.title.trim(),
      body: draft.body.trim(),
      hasSpoiler: draft.hasSpoiler,
      watchedAt: draft.watchedAt,
      likesCount: 0,
      createdAt: now,
      updatedAt: now,
    }

    error.value = null
    try {
      const refDoc = await addDoc(collection(db, 'reviews'), payload)
      const created: Review = {
        ...payload,
        id: refDoc.id,
      }
      userReviews.value = [created, ...userReviews.value]
      publicReviews.value = [created, ...publicReviews.value]
      if (draft.rating !== null) {
        await upsertFilmState(film, { rating: draft.rating, watched: true })
      }
      return created
    } catch (err) {
      error.value = mapFirebaseError(err, 'Yorum kaydedilirken bir hata oluştu.')
      return null
    }
  }

  async function updateReview(
    reviewId: string,
    patch: Partial<Pick<Review, 'rating' | 'title' | 'body' | 'hasSpoiler' | 'watchedAt'>>,
  ): Promise<boolean> {
    const db = getDb()
    if (!db) {
      error.value = 'Firebase bağlantısı hazır değil.'
      return false
    }

    const updatedAt = new Date().toISOString()
    const payload = {
      ...patch,
      updatedAt,
    }

    error.value = null
    try {
      await updateDoc(doc(db, 'reviews', reviewId), payload)
      userReviews.value = userReviews.value.map((item) =>
        item.id === reviewId ? { ...item, ...payload } : item,
      )
      publicReviews.value = publicReviews.value.map((item) =>
        item.id === reviewId ? { ...item, ...payload } : item,
      )
      return true
    } catch (err) {
      error.value = mapFirebaseError(err, 'Yorum güncellenemedi.')
      return false
    }
  }

  async function deleteReview(reviewId: string): Promise<boolean> {
    const db = getDb()
    if (!db) {
      error.value = 'Firebase bağlantısı hazır değil.'
      return false
    }

    error.value = null
    try {
      await deleteDoc(doc(db, 'reviews', reviewId))
      userReviews.value = userReviews.value.filter((item) => item.id !== reviewId)
      publicReviews.value = publicReviews.value.filter((item) => item.id !== reviewId)
      return true
    } catch (err) {
      error.value = mapFirebaseError(err, 'Yorum silinemedi.')
      return false
    }
  }

  async function addDiaryEntry(
    film: Pick<FilmSummary, 'id' | 'title' | 'year' | 'posterUrl'>,
    draft: DiaryEntryDraft,
  ): Promise<DiaryEntry | null> {
    const authStore = useAuthStore()
    if (!authStore.uid) {
      error.value = 'Günlüğe eklemek için oturum açmanız gerekiyor.'
      return null
    }
    const db = getDb()
    if (!db) {
      error.value = 'Firebase bağlantısı hazır değil.'
      return null
    }

    const now = new Date().toISOString()
    const payload: Omit<DiaryEntry, 'id'> = {
      uid: authStore.uid,
      filmId: film.id,
      filmTitle: film.title,
      filmYear: film.year,
      filmPosterUrl: film.posterUrl,
      watchedDate: draft.watchedDate,
      rating: draft.rating,
      liked: draft.liked,
      rewatch: draft.rewatch,
      note: draft.note.trim(),
      createdAt: now,
      updatedAt: now,
    }

    error.value = null
    try {
      const refDoc = await addDoc(collection(db, 'diaryEntries'), payload)
      const created: DiaryEntry = {
        ...payload,
        id: refDoc.id,
      }
      diaryEntries.value = [created, ...diaryEntries.value].sort((a, b) =>
        b.watchedDate.localeCompare(a.watchedDate),
      )
      await upsertFilmState(film, {
        watched: true,
        liked: draft.liked || (getFilmState(film.id)?.liked ?? false),
        rating: draft.rating !== null ? draft.rating : (getFilmState(film.id)?.rating ?? null),
      })
      return created
    } catch (err) {
      error.value = mapFirebaseError(err, 'Günlük kaydı eklenemedi.')
      return null
    }
  }

  async function updateDiaryEntry(
    entryId: string,
    patch: Partial<Pick<DiaryEntry, 'watchedDate' | 'rating' | 'liked' | 'rewatch' | 'note'>>,
  ): Promise<boolean> {
    const db = getDb()
    if (!db) {
      error.value = 'Firebase bağlantısı hazır değil.'
      return false
    }

    const updatedAt = new Date().toISOString()
    const payload: Partial<Pick<DiaryEntry, 'watchedDate' | 'rating' | 'liked' | 'rewatch' | 'note' | 'updatedAt'>> = {
      ...patch,
      updatedAt,
    }
    if (patch.note !== undefined) {
      payload.note = patch.note.trim()
    }

    error.value = null
    try {
      await updateDoc(doc(db, 'diaryEntries', entryId), payload)
      diaryEntries.value = diaryEntries.value
        .map((item) => (item.id === entryId ? { ...item, ...payload } : item))
        .sort((a, b) => b.watchedDate.localeCompare(a.watchedDate))
      return true
    } catch (err) {
      error.value = mapFirebaseError(err, 'Günlük kaydı güncellenemedi.')
      return false
    }
  }

  function syncAuthorProfile(
    targetUid: string,
    patch: { authorUsername?: string; authorAvatarColor?: string },
  ): void {
    if (!targetUid) return
    const applyPatch = (item: Review): Review => {
      if (item.uid !== targetUid) return item
      return {
        ...item,
        ...(patch.authorUsername !== undefined ? { authorUsername: patch.authorUsername } : {}),
        ...(patch.authorAvatarColor !== undefined
          ? { authorAvatarColor: patch.authorAvatarColor }
          : {}),
      }
    }
    userReviews.value = userReviews.value.map(applyPatch)
    publicReviews.value = publicReviews.value.map(applyPatch)
  }

  async function deleteDiaryEntry(entryId: string): Promise<boolean> {
    const db = getDb()
    if (!db) {
      error.value = 'Firebase bağlantısı hazır değil.'
      return false
    }

    error.value = null
    try {
      await deleteDoc(doc(db, 'diaryEntries', entryId))
      diaryEntries.value = diaryEntries.value.filter((item) => item.id !== entryId)
      return true
    } catch (err) {
      error.value = mapFirebaseError(err, 'Günlük kaydı silinemedi.')
      return false
    }
  }

  return {
    filmStates,
    diaryEntries,
    userReviews,
    publicReviews,
    loading,
    reviewsLoading,
    error,
    loadedForUid,
    allFilmStates,
    watchlist,
    watchedFilms,
    likedFilms,
    averageRating,
    getFilmState,
    reset,
    loadUserLibrary,
    upsertFilmState,
    toggleWatchlist,
    toggleWatched,
    toggleLiked,
    setRating,
    fetchPublicReviews,
    addReview,
    updateReview,
    deleteReview,
    addDiaryEntry,
    updateDiaryEntry,
    deleteDiaryEntry,
    syncAuthorProfile,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useLibraryStore, import.meta.hot))
}
