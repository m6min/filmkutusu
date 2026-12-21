import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useCatalogStore } from '~/stores/catalog'
import type { Banner, CuratedCollection, Genre, Studio } from '~/types'

const sampleGenres: Genre[] = [
  { slug: 'dram', name: 'Dram', description: '', imageUrl: null, accentColor: '#BC3D3A', filmCount: 20, featuredOnHome: true },
  { slug: 'bilim-kurgu', name: 'Bilim Kurgu', description: '', imageUrl: null, accentColor: '#4A6FA5', filmCount: 15, featuredOnHome: true },
  { slug: 'komedi', name: 'Komedi', description: '', imageUrl: null, accentColor: '#FFD27A', filmCount: 10, featuredOnHome: true },
  { slug: 'animasyon', name: 'Animasyon', description: '', imageUrl: null, accentColor: '#E07A5F', filmCount: 12, featuredOnHome: true },
  { slug: 'gerilim', name: 'Gerilim', description: '', imageUrl: null, accentColor: '#50483F', filmCount: 8, featuredOnHome: false },
]

const sampleStudios: Studio[] = [
  { slug: 'a24', name: 'A24', country: 'ABD', foundedYear: 2012, description: '', logoUrl: null, filmCount: 9 },
]

const sampleCurated: CuratedCollection[] = [
  { slug: 'baslangic', title: 'Baslangic', subtitle: '', description: '', curator: 'Editor', coverUrl: null, accentColor: '#FF7854', filmIds: ['tmdb-278'] },
]

const sampleBanners: Banner[] = [
  { id: 'hero', placement: 'hero', title: 'Hero', description: '', ctaLabel: 'Basla', ctaTo: '/kayit', imageUrl: null },
  { id: 'disc', placement: 'discovery', title: 'Kesfet', description: '', ctaLabel: 'Git', ctaTo: '/filmler', imageUrl: null },
  { id: 'join', placement: 'join', title: 'Katil', description: '', ctaLabel: 'Kayit', ctaTo: '/kayit', imageUrl: null },
]

describe('stores/catalog', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('homeGenres one cikan 4 turu secer ve slug ile bulma yardimcilari calisir', () => {
    const catalog = useCatalogStore()
    catalog.setGenres(sampleGenres)
    catalog.setStudios(sampleStudios)
    catalog.setCurated(sampleCurated)
    catalog.setBanners(sampleBanners)

    expect(catalog.homeGenres).toHaveLength(4)
    expect(catalog.homeGenres.map((item) => item.slug)).toEqual([
      'dram',
      'bilim-kurgu',
      'komedi',
      'animasyon',
    ])

    expect(catalog.getGenreBySlug('bilim-kurgu')?.name).toBe('Bilim Kurgu')
    expect(catalog.getStudioBySlug('a24')?.country).toBe('ABD')
    expect(catalog.getCuratedBySlug('baslangic')?.filmIds).toEqual(['tmdb-278'])
  })

  it('banner yerlesimlerini dogru dondurur', () => {
    const catalog = useCatalogStore()
    catalog.setBanners(sampleBanners)

    expect(catalog.heroBanner?.id).toBe('hero')
    expect(catalog.discoveryBanner?.id).toBe('disc')
    expect(catalog.joinBanner?.id).toBe('join')
  })
})
