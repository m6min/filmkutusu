import { isValidFilmId } from '~/utils/validators'

export default defineNuxtRouteMiddleware((to) => {
  const rawId = to.params.id
  const filmId = Array.isArray(rawId) ? rawId[0] : rawId

  if (!filmId || !isValidFilmId(filmId)) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Aradığınız film bulunamadı.',
      fatal: false,
    })
  }
})
