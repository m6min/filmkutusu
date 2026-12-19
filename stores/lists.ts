import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  updateDoc,
  where,
  type Firestore,
} from 'firebase/firestore'
import type { FilmList, FilmListDraft, FilmListItem, FilmSummary } from '~/types'
import { mapFirebaseError } from '~/utils/firebaseErrors'
import { useAuthStore } from './auth'

function getDb(): Firestore | null {
  if (!import.meta.client) {
    return null
  }
  return useNuxtApp().$firebaseDb ?? null
}

export const useListsStore = defineStore('lists', () => {
  const lists = ref<FilmList[]>([])
  const activeList = ref<FilmList | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const loadedForUid = ref<string | null>(null)

  const listCount = computed(() => lists.value.length)

  function getListById(id: string): FilmList | undefined {
    return lists.value.find((item) => item.id === id)
  }

  function reset(): void {
    lists.value = []
    activeList.value = null
    loadedForUid.value = null
    error.value = null
  }

  async function loadUserLists(force = false): Promise<void> {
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
      const snap = await getDocs(
        query(
          collection(db, 'lists'),
          where('uid', '==', currentUid),
          orderBy('updatedAt', 'desc'),
        ),
      )
      lists.value = snap.docs.map((docSnap) => ({
        ...(docSnap.data() as Omit<FilmList, 'id'>),
        id: docSnap.id,
      }))
      loadedForUid.value = currentUid
    } catch (err) {
      error.value = mapFirebaseError(err, 'Listeler yüklenemedi.')
    } finally {
      loading.value = false
    }
  }

  async function fetchListById(listId: string): Promise<FilmList | null> {
    const cached = getListById(listId)
    if (cached) {
      activeList.value = cached
      return cached
    }

    const db = getDb()
    if (!db) {
      return null
    }

    loading.value = true
    error.value = null

    try {
      const snap = await getDoc(doc(db, 'lists', listId))
      if (!snap.exists()) {
        activeList.value = null
        return null
      }
      const fetched: FilmList = {
        ...(snap.data() as Omit<FilmList, 'id'>),
        id: snap.id,
      }
      activeList.value = fetched
      return fetched
    } catch (err) {
      error.value = mapFirebaseError(err, 'Liste detayı yüklenemedi.')
      return null
    } finally {
      loading.value = false
    }
  }

  async function createList(draft: FilmListDraft): Promise<FilmList | null> {
    const authStore = useAuthStore()
    if (!authStore.uid) {
      error.value = 'Liste oluşturmak için oturum açmanız gerekiyor.'
      return null
    }
    const db = getDb()
    if (!db) {
      error.value = 'Firebase bağlantısı hazır değil.'
      return null
    }

    const now = new Date().toISOString()
    const payload: Omit<FilmList, 'id'> = {
      uid: authStore.uid,
      title: draft.title.trim(),
      description: draft.description.trim(),
      isPublic: draft.isPublic,
      items: [],
      createdAt: now,
      updatedAt: now,
    }

    error.value = null
    try {
      const refDoc = await addDoc(collection(db, 'lists'), payload)
      const created: FilmList = {
        ...payload,
        id: refDoc.id,
      }
      lists.value = [created, ...lists.value]
      activeList.value = created
      return created
    } catch (err) {
      error.value = mapFirebaseError(err, 'Liste oluşturulamadı.')
      return null
    }
  }

  async function updateList(listId: string, draft: Partial<FilmListDraft>): Promise<boolean> {
    const db = getDb()
    if (!db) {
      error.value = 'Firebase bağlantısı hazır değil.'
      return false
    }

    if (draft.title !== undefined && draft.title.trim().length < 2) {
      error.value = 'Liste başlığı en az 2 karakter olmalıdır.'
      return false
    }

    const patch: Partial<Pick<FilmList, 'title' | 'description' | 'isPublic'>> & {
      updatedAt: string
    } = {
      updatedAt: new Date().toISOString(),
    }
    if (draft.title !== undefined) {
      patch.title = draft.title.trim()
    }
    if (draft.description !== undefined) {
      patch.description = draft.description.trim()
    }
    if (draft.isPublic !== undefined) {
      patch.isPublic = draft.isPublic
    }

    error.value = null
    try {
      await updateDoc(doc(db, 'lists', listId), patch)
      lists.value = lists.value.map((item) =>
        item.id === listId ? { ...item, ...patch } : item,
      )
      if (activeList.value?.id === listId) {
        activeList.value = { ...activeList.value, ...patch }
      }
      return true
    } catch (err) {
      error.value = mapFirebaseError(err, 'Liste güncellenemedi.')
      return false
    }
  }

  async function deleteList(listId: string): Promise<boolean> {
    const db = getDb()
    if (!db) {
      error.value = 'Firebase bağlantısı hazır değil.'
      return false
    }

    error.value = null
    try {
      await deleteDoc(doc(db, 'lists', listId))
      lists.value = lists.value.filter((item) => item.id !== listId)
      if (activeList.value?.id === listId) {
        activeList.value = null
      }
      return true
    } catch (err) {
      error.value = mapFirebaseError(err, 'Liste silinemedi.')
      return false
    }
  }

  async function addFilmToList(
    listId: string,
    film: Pick<FilmSummary, 'id' | 'title' | 'year' | 'director' | 'posterUrl' | 'posterColor'>,
    note = '',
  ): Promise<boolean> {
    const target = getListById(listId) ?? (activeList.value?.id === listId ? activeList.value : null)
    if (!target) {
      error.value = 'Liste bulunamadı.'
      return false
    }
    if (target.items.some((item) => item.filmId === film.id)) {
      return true
    }

    const db = getDb()
    if (!db) {
      error.value = 'Firebase bağlantısı hazır değil.'
      return false
    }

    const nextItem: FilmListItem = {
      filmId: film.id,
      filmTitle: film.title,
      filmYear: film.year,
      filmDirector: film.director,
      filmPosterUrl: film.posterUrl,
      filmPosterColor: film.posterColor,
      note: note.trim(),
      addedAt: new Date().toISOString(),
      order: target.items.length,
    }

    const nextItems = [...target.items, nextItem]
    const updatedAt = new Date().toISOString()

    error.value = null
    try {
      await updateDoc(doc(db, 'lists', listId), {
        items: nextItems,
        updatedAt,
      })
      lists.value = lists.value.map((item) =>
        item.id === listId ? { ...item, items: nextItems, updatedAt } : item,
      )
      if (activeList.value?.id === listId) {
        activeList.value = { ...activeList.value, items: nextItems, updatedAt }
      }
      return true
    } catch (err) {
      error.value = mapFirebaseError(err, 'Film listeye eklenemedi.')
      return false
    }
  }

  async function removeFilmFromList(listId: string, filmId: string): Promise<boolean> {
    const target = getListById(listId) ?? (activeList.value?.id === listId ? activeList.value : null)
    if (!target) {
      return false
    }

    const db = getDb()
    if (!db) {
      error.value = 'Firebase bağlantısı hazır değil.'
      return false
    }

    const nextItems = target.items
      .filter((item) => item.filmId !== filmId)
      .map((item, index) => ({ ...item, order: index }))
    const updatedAt = new Date().toISOString()

    error.value = null
    try {
      await updateDoc(doc(db, 'lists', listId), {
        items: nextItems,
        updatedAt,
      })
      lists.value = lists.value.map((item) =>
        item.id === listId ? { ...item, items: nextItems, updatedAt } : item,
      )
      if (activeList.value?.id === listId) {
        activeList.value = { ...activeList.value, items: nextItems, updatedAt }
      }
      return true
    } catch (err) {
      error.value = mapFirebaseError(err, 'Film listeden çıkarılamadı.')
      return false
    }
  }

  return {
    lists,
    activeList,
    loading,
    error,
    loadedForUid,
    listCount,
    getListById,
    reset,
    loadUserLists,
    fetchListById,
    createList,
    updateList,
    deleteList,
    addFilmToList,
    removeFilmFromList,
  }
})
