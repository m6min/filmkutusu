import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import type { DiaryEntryDraft, FilmRatingValue, FilmSummary, ReviewDraft, UserStats } from '~/types'
import { useAuthStore } from '~/stores/auth'
import { useLibraryStore } from '~/stores/library'
import { useListsStore } from '~/stores/lists'
import { useUiStore } from '~/stores/ui'

type FilmRef = Pick<FilmSummary, 'id' | 'title' | 'year' | 'posterUrl'>
type FullFilmRef = Pick<
  FilmSummary,
  'id' | 'title' | 'year' | 'director' | 'posterUrl' | 'posterColor'
>

export function useLibrary() {
  const authStore = useAuthStore()
  const libraryStore = useLibraryStore()
  const listsStore = useListsStore()
  const uiStore = useUiStore()
  const route = useRoute()

  const {
    filmStates,
    diaryEntries,
    userReviews,
    publicReviews,
    watchlist,
    watchedFilms,
    likedFilms,
    averageRating,
    loading,
    reviewsLoading,
    error,
  } = storeToRefs(libraryStore)

  const stats = computed<UserStats>(() => ({
    watchedCount: watchedFilms.value.length,
    watchlistCount: watchlist.value.length,
    likedCount: likedFilms.value.length,
    reviewCount: userReviews.value.length,
    diaryCount: diaryEntries.value.length,
    listCount: listsStore.listCount,
    averageRating: averageRating.value,
  }))

  function requireAuth(reason?: string): boolean {
    if (authStore.isAuthenticated) {
      return true
    }
    uiStore.openModal('login', {
      redirectTo: route.fullPath,
      reason: reason ?? 'Bu işlemi yapmak için oturum açmanız gerekiyor.',
    })
    return false
  }

  async function toggleWatchlist(film: FilmRef): Promise<boolean> {
    if (!requireAuth('İzleme listenize film eklemek için oturum açın.')) {
      return false
    }
    const wasInList = libraryStore.getFilmState(film.id)?.inWatchlist ?? false
    const ok = await libraryStore.toggleWatchlist(film)
    if (ok) {
      uiStore.addToast({
        tone: 'success',
        message: wasInList
          ? `${film.title} izleme listenizden çıkarıldı.`
          : `${film.title} izleme listenize eklendi.`,
      })
    } else if (libraryStore.error) {
      uiStore.addToast({ tone: 'error', message: libraryStore.error })
    }
    return ok
  }

  async function toggleWatched(film: FilmRef): Promise<boolean> {
    if (!requireAuth('Filmi izlendi olarak işaretlemek için oturum açın.')) {
      return false
    }
    const wasWatched = libraryStore.getFilmState(film.id)?.watched ?? false
    const ok = await libraryStore.toggleWatched(film)
    if (ok) {
      uiStore.addToast({
        tone: 'success',
        message: wasWatched
          ? `${film.title} izlendi listesinden çıkarıldı.`
          : `${film.title} izlendi olarak işaretlendi.`,
      })
    } else if (libraryStore.error) {
      uiStore.addToast({ tone: 'error', message: libraryStore.error })
    }
    return ok
  }

  async function toggleLiked(film: FilmRef): Promise<boolean> {
    if (!requireAuth('Filmi beğenmek için oturum açın.')) {
      return false
    }
    const wasLiked = libraryStore.getFilmState(film.id)?.liked ?? false
    const ok = await libraryStore.toggleLiked(film)
    if (ok) {
      uiStore.addToast({
        tone: 'success',
        message: wasLiked
          ? `${film.title} beğenilerinizden çıkarıldı.`
          : `${film.title} beğenildi.`,
      })
    } else if (libraryStore.error) {
      uiStore.addToast({ tone: 'error', message: libraryStore.error })
    }
    return ok
  }

  async function setRating(film: FilmRef, rating: FilmRatingValue | null): Promise<boolean> {
    if (!requireAuth('Filmi puanlamak için oturum açın.')) {
      return false
    }
    const ok = await libraryStore.setRating(film, rating)
    if (ok) {
      uiStore.addToast({
        tone: 'success',
        message: rating === null ? `${film.title} puanı kaldırıldı.` : `${film.title} puanlandı.`,
      })
    } else if (libraryStore.error) {
      uiStore.addToast({ tone: 'error', message: libraryStore.error })
    }
    return ok
  }

  async function submitReview(film: FullFilmRef, draft: ReviewDraft) {
    if (!requireAuth('Yorum yazmak için oturum açın.')) {
      return null
    }
    const created = await libraryStore.addReview(film, draft)
    if (created) {
      uiStore.addToast({ tone: 'success', message: 'Yorumunuz yayınlandı.' })
    } else if (libraryStore.error) {
      uiStore.addToast({ tone: 'error', message: libraryStore.error })
    }
    return created
  }

  async function submitDiaryEntry(film: FilmRef, draft: DiaryEntryDraft) {
    if (!requireAuth('İzleme günlüğüne kayıt eklemek için oturum açın.')) {
      return null
    }
    const created = await libraryStore.addDiaryEntry(film, draft)
    if (created) {
      uiStore.addToast({ tone: 'success', message: 'İzleme günlüğünüze eklendi.' })
    } else if (libraryStore.error) {
      uiStore.addToast({ tone: 'error', message: libraryStore.error })
    }
    return created
  }

  return {
    filmStates,
    diaryEntries,
    userReviews,
    publicReviews,
    watchlist,
    watchedFilms,
    likedFilms,
    averageRating,
    stats,
    loading,
    reviewsLoading,
    error,
    getFilmState: libraryStore.getFilmState,
    loadUserLibrary: libraryStore.loadUserLibrary,
    fetchPublicReviews: libraryStore.fetchPublicReviews,
    toggleWatchlist,
    toggleWatched,
    toggleLiked,
    setRating,
    submitReview,
    updateReview: libraryStore.updateReview,
    deleteReview: libraryStore.deleteReview,
    submitDiaryEntry,
    updateDiaryEntry: libraryStore.updateDiaryEntry,
    deleteDiaryEntry: libraryStore.deleteDiaryEntry,
  }
}
