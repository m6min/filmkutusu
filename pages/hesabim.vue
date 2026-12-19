<script setup lang="ts">
import { onMounted } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useLibraryStore } from '~/stores/library'
import { useListsStore } from '~/stores/lists'

definePageMeta({
  layout: 'account',
  middleware: ['auth'],
})

const auth = useAuth()
const libraryStore = useLibraryStore()
const listsStore = useListsStore()

onMounted(async () => {
  await auth.init()
  if (auth.isAuthenticated.value) {
    await Promise.all([
      libraryStore.loadUserLibrary(),
      listsStore.loadUserLists(),
    ])
  }
})
</script>

<template>
  <NuxtPage />
</template>
