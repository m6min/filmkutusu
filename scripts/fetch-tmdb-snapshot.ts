import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Film } from '../types/film'
import type { Genre, Studio } from '../types/catalog'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT_DIR = path.resolve(__dirname, '..')
const DATA_DIR = path.join(ROOT_DIR, 'server-api', 'data')
const ENV_PATH = path.join(ROOT_DIR, '.env')

const TMDB_BASE = 'https://api.themoviedb.org/3'
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p'
const TARGET_FILM_COUNT = 140
const REQUEST_DELAY_MS = 70

interface TmdbListResponse {
  page: number
  results: Array<{
    id: number
    title: string
    original_title: string
    release_date?: string
    vote_average: number
    vote_count: number
    popularity: number
    poster_path: string | null
    backdrop_path: string | null
    genre_ids?: number[]
  }>
  total_pages: number
}

interface TmdbGenreResponse {
  genres: Array<{
    id: number
    name: string
  }>
}

interface TmdbMovieDetail {
  id: number
  title: string
  original_title: string
  overview: string
  tagline: string
  release_date: string
  runtime: number | null
  original_language: string
  poster_path: string | null
  backdrop_path: string | null
  vote_average: number
  vote_count: number
  popularity: number
  genres: Array<{ id: number; name: string }>
  production_companies: Array<{
    id: number
    name: string
    origin_country: string
    logo_path: string | null
  }>
  production_countries: Array<{ iso_3166_1: string; name: string }>
  credits?: {
    cast: Array<{ name: string; order: number }>
    crew: Array<{ name: string; job: string }>
  }
  similar?: {
    results: Array<{ id: number }>
  }
}

const POSTER_COLORS = [
  '#3B2621',
  '#2D2926',
  '#243038',
  '#382829',
  '#2E3328',
  '#3A2F23',
  '#2B2836',
  '#273332',
]

const GENRE_ACCENT_COLORS: Record<string, string> = {
  'bilim-kurgu': '#4A6FA5',
  dram: '#BC3D3A',
  animasyon: '#E07A5F',
  komedi: '#D4A359',
  aksiyon: '#C84B31',
  macera: '#5E8B7E',
  suc: '#7D5A50',
  belgesel: '#6D8299',
  aile: '#D49A6A',
  fantastik: '#7B6079',
  tarih: '#9A7B4F',
  korku: '#6E2E35',
  muzik: '#A65D7F',
  gizem: '#4F5D75',
  romantik: '#C0576A',
  gerilim: '#5B626A',
  savas: '#6B635B',
  western: '#A46B39',
}

const GENRE_DESCRIPTIONS: Record<string, string> = {
  'bilim-kurgu': 'Gelecek tasvirleri, uzay yolculukları ve teknolojiyle şekillenen dünyalar.',
  dram: 'İnsan ilişkileri, içsel çatışmalar ve derin karakter hikâyeleri.',
  animasyon: 'Her yaşa seslenen yaratıcı dünyalar ve özgün görsel anlatımlar.',
  komedi: 'Gündelik hayatı mizahla aydınlatan, tempo dolu ve eğlenceli filmler.',
  aksiyon: 'Yüksek tempolu sahneler, takip hikâyeleri ve gerilim dolu anlar.',
  macera: 'Bilinmeyen rotalar, keşifler ve soluksuz yolculuklar.',
  suc: 'Soruşturmalar, yeraltı dünyası ve adalet arayışını işleyen yapımlar.',
  belgesel: 'Gerçek hayat hikâyelerine ve dünyaya yakından bakan yapımlar.',
  aile: 'Birlikte izlenebilen sıcak, eğlenceli ve ilham verici filmler.',
  fantastik: 'Gerçekliğin sınırlarını aşan büyülü evrenler ve efsaneler.',
  tarih: 'Geçmiş dönemleri, gerçek olayları ve unutulmaz figürleri anlatan filmler.',
  korku: 'Tansiyonu yükselten, karanlık atmosferli ve ürpertici yapımlar.',
  muzik: 'Müzik, sahne ve ritmin hikâyenin merkezinde olduğu filmler.',
  gizem: 'İpuçlarını birleştirerek gerçeğe ulaşılan sürükleyici öyküler.',
  romantik: 'Aşk, karşılaşmalar ve duygusal bağlar üzerine filmler.',
  gerilim: 'Merak duygusunu diri tutan, psikolojik ve tempolu hikâyeler.',
  savas: 'Çatışma dönemlerini ve insanlık hikâyelerini ele alan yapımlar.',
  western: 'Sınır kasabaları, düellolar ve klasik Batı sineması örnekleri.',
}

const FEATURED_HOME_GENRES: Record<
  string,
  {
    imageUrl: string
    imagePosition: string
    imageCredit: string
    imageSourceUrl: string
  }
> = {
  'bilim-kurgu': {
    imageUrl: 'https://images.unsplash.com/photo-1777047023610-570a81998609?auto=format&fit=crop&w=800&q=80',
    imagePosition: 'center',
    imageCredit: 'NASA',
    imageSourceUrl: 'https://unsplash.com/photos/xJt4Q7WRrJU',
  },
  dram: {
    imageUrl: 'https://images.unsplash.com/photo-1772056900817-32d7ac158b79?auto=format&fit=crop&w=800&q=80',
    imagePosition: 'center',
    imageCredit: 'Vlad Ionita',
    imageSourceUrl: 'https://unsplash.com/photos/IzyZpfvLhVM',
  },
  animasyon: {
    imageUrl: 'https://images.unsplash.com/photo-1517981834318-5f56734fe518?auto=format&fit=crop&w=800&q=80',
    imagePosition: 'center',
    imageCredit: 'Ankush Minda',
    imageSourceUrl: 'https://unsplash.com/photos/VcD5OD2jDGA',
  },
  komedi: {
    imageUrl: 'https://images.unsplash.com/photo-1761585501321-862927978237?auto=format&fit=crop&w=800&q=80',
    imagePosition: 'center 35%',
    imageCredit: 'Jared Pizarro',
    imageSourceUrl: 'https://unsplash.com/photos/Ehk94eNSk7Q',
  },
}

const STUDIO_METADATA: Record<
  string,
  { country: string; foundedYear: number | null; description: string }
> = {
  'Warner Bros. Pictures': {
    country: 'ABD',
    foundedYear: 1923,
    description: 'Büyük ölçekli sinema yapımları ve klasik arşiv filmleriyle tanınan köklü stüdyo.',
  },
  'Universal Pictures': {
    country: 'ABD',
    foundedYear: 1912,
    description: 'Hollywood tarihinin en eski aktif film stüdyolarından biri.',
  },
  'Paramount Pictures': {
    country: 'ABD',
    foundedYear: 1912,
    description: 'Geniş tür yelpazesi ve unutulmaz sinema serileriyle bilinen Amerikan stüdyosu.',
  },
  'Columbia Pictures': {
    country: 'ABD',
    foundedYear: 1924,
    description: 'Drama, komedi ve aksiyon alanında pek çok klasik esere imza atan stüdyo.',
  },
  'Walt Disney Pictures': {
    country: 'ABD',
    foundedYear: 1923,
    description: 'Aile filmleri, animasyon ve macera yapımlarıyla dünya çapında tanınan stüdyo.',
  },
  '20th Century Studios': {
    country: 'ABD',
    foundedYear: 1935,
    description: 'Bilim kurgu, dram ve gişe yapımlarıyla sinema tarihinde iz bırakan stüdyo.',
  },
  'Marvel Studios': {
    country: 'ABD',
    foundedYear: 1993,
    description: 'Birbirine bağlı süper kahraman evreniyle tanınan yapım stüdyosu.',
  },
  Pixar: {
    country: 'ABD',
    foundedYear: 1986,
    description: 'Bilgisayar destekli animasyonda güçlü hikâye anlatıcılığıyla öne çıkan stüdyo.',
  },
  'DreamWorks Animation': {
    country: 'ABD',
    foundedYear: 1994,
    description: 'Eğlenceli karakterleri ve modern mizahıyla öne çıkan animasyon stüdyosu.',
  },
  A24: {
    country: 'ABD',
    foundedYear: 2012,
    description: 'Bağımsız sinemada özgün yönetmenleri ve cesur anlatımları destekleyen şirket.',
  },
  'Studio Ghibli': {
    country: 'Japonya',
    foundedYear: 1985,
    description: 'El çizimi animasyonları ve şiirsel dünyalarıyla dünyaca ünlü Japon stüdyosu.',
  },
  'New Line Cinema': {
    country: 'ABD',
    foundedYear: 1967,
    description: 'Korku klasiklerinden epik fantastik üçlemelere uzanan güçlü film kataloğu.',
  },
  'Metro-Goldwyn-Mayer': {
    country: 'ABD',
    foundedYear: 1924,
    description: 'Altın çağ Hollywood klasiklerinden günümüz yapımlarına uzanan simge stüdyo.',
  },
  Lionsgate: {
    country: 'ABD',
    foundedYear: 1997,
    description: 'Gerilim, aksiyon ve bağımsız dram yapımlarıyla dikkat çeken stüdyo.',
  },
  'Legendary Pictures': {
    country: 'ABD',
    foundedYear: 2000,
    description: 'Yüksek bütçeli bilim kurgu ve macera prodüksiyonlarıyla öne çıkan yapım şirketi.',
  },
  'Syncopy': {
    country: 'Birleşik Krallık',
    foundedYear: 2001,
    description: 'Katmanlı senaryoları ve sinematik ölçeğiyle bilinen İngiliz yapım şirketi.',
  },
  'Searchlight Pictures': {
    country: 'ABD',
    foundedYear: 1994,
    description: 'Ödül sezonunun öne çıkan bağımsız ve karakter odaklı filmlerini üreten stüdyo.',
  },
  'Focus Features': {
    country: 'ABD',
    foundedYear: 2002,
    description: 'Uluslararası ve yazar sinemasına odaklanan dağıtım ve yapım şirketi.',
  },
  'Canal+': {
    country: 'Fransa',
    foundedYear: 1984,
    description: 'Avrupa sinemasının en önemli ortak yapım ve dağıtım ağlarından biri.',
  },
  'TSG Entertainment': {
    country: 'ABD',
    foundedYear: 2012,
    description: 'Büyük stüdyo yapımlarının finansman ve ortak yapımında yer alan şirket.',
  },
}

const COUNTRY_NAMES_TR: Record<string, string> = {
  US: 'ABD',
  GB: 'Birleşik Krallık',
  FR: 'Fransa',
  DE: 'Almanya',
  IT: 'İtalya',
  ES: 'İspanya',
  JP: 'Japonya',
  KR: 'Güney Kore',
  CA: 'Kanada',
  AU: 'Avustralya',
  NZ: 'Yeni Zelanda',
  TR: 'Türkiye',
  BR: 'Brezilya',
  MX: 'Meksika',
  IN: 'Hindistan',
  CN: 'Çin',
  HK: 'Hong Kong',
  SE: 'İsveç',
  NO: 'Norveç',
  DK: 'Danimarka',
  IE: 'İrlanda',
  NL: 'Hollanda',
  BE: 'Belçika',
  PL: 'Polonya',
  CH: 'İsviçre',
  AT: 'Avusturya',
  CZ: 'Çekya',
}

function readTokenFromEnv(): string {
  if (!fs.existsSync(ENV_PATH)) {
    throw new Error('.env dosyası bulunamadı.')
  }

  const raw = fs.readFileSync(ENV_PATH, 'utf8').replace(/^\uFEFF/, '')
  const lines = raw.split(/\r?\n/)

  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIndex = trimmed.indexOf('=')
    if (eqIndex === -1) continue
    const key = trimmed.slice(0, eqIndex).trim()
    if (key === 'TMDB_API_READ_ACCESS_TOKEN') {
      let value = trimmed.slice(eqIndex + 1).trim()
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1).trim()
      }
      if (!value) {
        throw new Error('TMDB_API_READ_ACCESS_TOKEN değeri boş.')
      }
      return value
    }
  }

  throw new Error('.env içinde TMDB_API_READ_ACCESS_TOKEN anahtarı bulunamadı.')
}

function slugifyTr(input: string): string {
  return input
    .toLocaleLowerCase('tr-TR')
    .replaceAll('ç', 'c')
    .replaceAll('ğ', 'g')
    .replaceAll('ı', 'i')
    .replaceAll('ö', 'o')
    .replaceAll('ş', 's')
    .replaceAll('ü', 'u')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function toHalfStarRating(voteAverage: number): number {
  if (!Number.isFinite(voteAverage) || voteAverage <= 0) return 3
  const rounded = Math.round(voteAverage) / 2
  return Math.max(0.5, Math.min(5, rounded))
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function tmdbGet<T>(token: string, endpoint: string, attempt = 1): Promise<T> {
  const url = `${TMDB_BASE}${endpoint}`
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  })

  if (response.status === 429 && attempt <= 3) {
    await sleep(1000 * attempt)
    return tmdbGet<T>(token, endpoint, attempt + 1)
  }

  if (!response.ok) {
    throw new Error(`TMDB isteği başarısız: ${endpoint} (HTTP ${response.status})`)
  }

  return (await response.json()) as T
}

function pickPosterColor(tmdbId: number): string {
  return POSTER_COLORS[tmdbId % POSTER_COLORS.length] ?? '#2D2926'
}

function mapCountryName(code: string, fallbackName: string): string {
  return COUNTRY_NAMES_TR[code] ?? fallbackName
}

function writeJsonFile(fileName: string, data: unknown): void {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  const target = path.join(DATA_DIR, fileName)
  fs.writeFileSync(target, JSON.stringify(data, null, 2) + '\n', 'utf8')
}

async function main(): Promise<void> {
  const token = readTokenFromEnv()
  console.log('TMDB erişim anahtarı .env dosyasından okundu (değer gizlendi).')

  const genreResponse = await tmdbGet<TmdbGenreResponse>(token, '/genre/movie/list?language=tr-TR')
  await sleep(REQUEST_DELAY_MS)

  const candidateIds: number[] = []
  const seenIds = new Set<number>()

  const listEndpoints = [
    '/movie/top_rated?language=tr-TR&page=1',
    '/movie/top_rated?language=tr-TR&page=2',
    '/movie/top_rated?language=tr-TR&page=3',
    '/movie/popular?language=tr-TR&page=1',
    '/movie/popular?language=tr-TR&page=2',
    '/movie/popular?language=tr-TR&page=3',
    '/discover/movie?language=tr-TR&sort_by=vote_count.desc&page=1',
    '/discover/movie?language=tr-TR&sort_by=vote_count.desc&page=2',
    '/discover/movie?language=tr-TR&with_genres=16&sort_by=vote_count.desc&page=1',
    '/discover/movie?language=tr-TR&with_genres=35&sort_by=vote_count.desc&page=1',
    '/discover/movie?language=tr-TR&with_genres=878&sort_by=vote_count.desc&page=1',
  ]

  for (const endpoint of listEndpoints) {
    const pageData = await tmdbGet<TmdbListResponse>(token, endpoint)
    for (const item of pageData.results) {
      if (!seenIds.has(item.id) && item.poster_path && item.release_date) {
        seenIds.add(item.id)
        candidateIds.push(item.id)
      }
    }
    await sleep(REQUEST_DELAY_MS)
  }

  console.log(`Toplam ${candidateIds.length} aday film bulundu. Detaylar çekiliyor...`)

  const details: TmdbMovieDetail[] = []
  for (const tmdbId of candidateIds) {
    if (details.length >= TARGET_FILM_COUNT) break
    try {
      const detail = await tmdbGet<TmdbMovieDetail>(
        token,
        `/movie/${tmdbId}?language=tr-TR&append_to_response=credits,similar`
      )
      if (!detail.title || !detail.release_date || !detail.poster_path) {
        continue
      }
      details.push(detail)
      if (details.length % 20 === 0) {
        console.log(`${details.length}/${TARGET_FILM_COUNT} film detayı alındı...`)
      }
    } catch (error) {
      console.warn(`Film detayı atlandı (tmdbId=${tmdbId}): ${(error as Error).message}`)
    }
    await sleep(REQUEST_DELAY_MS)
  }

  if (details.length < 120) {
    throw new Error(`Yeterli film toplanamadı: ${details.length} (en az 120 gerekli).`)
  }

  const snapshotIds = new Set<string>(details.map((item) => `tmdb-${item.id}`))
  const popularitySorted = [...details].sort((a, b) => b.popularity - a.popularity)
  const trendingSet = new Set<number>(popularitySorted.slice(0, 24).map((item) => item.id))

  const featuredCandidates = [...details]
    .filter((item) => Boolean(item.backdrop_path && item.poster_path && item.overview))
    .sort((a, b) => b.vote_average * Math.log10(b.vote_count + 10) - a.vote_average * Math.log10(a.vote_count + 10))
  const featuredSet = new Set<number>(featuredCandidates.slice(0, 18).map((item) => item.id))

  const genreCountMap = new Map<string, number>()
  const genreNameMap = new Map<string, string>()

  for (const g of genreResponse.genres) {
    const slug = slugifyTr(g.name)
    genreNameMap.set(slug, g.name)
  }

  const companyStats = new Map<
    string,
    {
      name: string
      countryCode: string
      logoPath: string | null
      count: number
    }
  >()

  const films: Film[] = details.map((detail) => {
    const yearStr = detail.release_date.slice(0, 4)
    const year = Number.parseInt(yearStr, 10) || 2000
    const directorObj = detail.credits?.crew.find((member) => member.job === 'Director')
    const cast = (detail.credits?.cast ?? [])
      .sort((a, b) => a.order - b.order)
      .slice(0, 8)
      .map((member) => member.name)

    const filmGenres = detail.genres.map((g) => {
      const slug = slugifyTr(g.name)
      genreNameMap.set(slug, g.name)
      genreCountMap.set(slug, (genreCountMap.get(slug) ?? 0) + 1)
      return g.name
    })

    const filmStudios = detail.production_companies.slice(0, 3).map((company) => {
      const existing = companyStats.get(company.name)
      if (existing) {
        existing.count += 1
        if (!existing.logoPath && company.logo_path) existing.logoPath = company.logo_path
        if (!existing.countryCode && company.origin_country) existing.countryCode = company.origin_country
      } else {
        companyStats.set(company.name, {
          name: company.name,
          countryCode: company.origin_country || '',
          logoPath: company.logo_path,
          count: 1,
        })
      }
      return company.name
    })

    const id = `tmdb-${detail.id}`
    const similarFromTmdb = (detail.similar?.results ?? [])
      .map((item) => `tmdb-${item.id}`)
      .filter((simId) => simId !== id && snapshotIds.has(simId))

    return {
      id,
      tmdbId: detail.id,
      title: detail.title,
      originalTitle: detail.original_title || detail.title,
      year,
      runtime: detail.runtime && detail.runtime > 0 ? detail.runtime : null,
      director: directorObj?.name ?? 'Bilinmeyen Yönetmen',
      genres: filmGenres,
      studios: filmStudios,
      posterUrl: detail.poster_path ? `${TMDB_IMAGE_BASE}/w500${detail.poster_path}` : null,
      backdropUrl: detail.backdrop_path ? `${TMDB_IMAGE_BASE}/w1280${detail.backdrop_path}` : null,
      posterColor: pickPosterColor(detail.id),
      voteAverage: Number(detail.vote_average.toFixed(1)),
      rating: toHalfStarRating(detail.vote_average),
      voteCount: detail.vote_count,
      popularity: Number(detail.popularity.toFixed(2)),
      featured: featuredSet.has(detail.id),
      trending: trendingSet.has(detail.id),
      overview: detail.overview?.trim() || `${detail.title} hakkında Türkçe özet yakında eklenecektir.`,
      tagline: detail.tagline?.trim() ?? '',
      releaseDate: detail.release_date,
      originalLanguage: detail.original_language || 'en',
      countries: detail.production_countries.map((c) => mapCountryName(c.iso_3166_1, c.name)),
      cast,
      similarIds: Array.from(new Set(similarFromTmdb)).slice(0, 6),
    }
  })

  // Benzer film listesi eksik kalan filmleri aynı türdeki filmlerle tamamla
  for (const film of films) {
    if (film.similarIds.length >= 6) continue
    const primaryGenre = film.genres[0]
    if (!primaryGenre) continue
    const candidates = films.filter(
      (other) =>
        other.id !== film.id &&
        !film.similarIds.includes(other.id) &&
        other.genres.includes(primaryGenre)
    )
    candidates.sort((a, b) => b.rating - a.rating || b.popularity - a.popularity)
    for (const candidate of candidates) {
      if (film.similarIds.length >= 6) break
      film.similarIds.push(candidate.id)
    }
  }

  const genres: Genre[] = Array.from(genreNameMap.entries())
    .map(([slug, name]) => {
      const homeMeta = FEATURED_HOME_GENRES[slug]
      return {
        slug,
        name,
        description: GENRE_DESCRIPTIONS[slug] ?? `${name} türündeki seçkin filmler.`,
        imageUrl: homeMeta?.imageUrl ?? null,
        ...(homeMeta
          ? {
              imagePosition: homeMeta.imagePosition,
              imageCredit: homeMeta.imageCredit,
              imageSourceUrl: homeMeta.imageSourceUrl,
              featuredOnHome: true,
            }
          : {}),
        accentColor: GENRE_ACCENT_COLORS[slug] ?? '#FF7854',
        filmCount: genreCountMap.get(slug) ?? 0,
      }
    })
    .sort((a, b) => {
      if (a.featuredOnHome && !b.featuredOnHome) return -1
      if (!a.featuredOnHome && b.featuredOnHome) return 1
      return b.filmCount - a.filmCount
    })

  // En az 10 stüdyo olacak şekilde snapshot'ta en sık geçen stüdyoları seç
  const sortedCompanies = Array.from(companyStats.values()).sort((a, b) => {
    const aKnown = STUDIO_METADATA[a.name] ? 1 : 0
    const bKnown = STUDIO_METADATA[b.name] ? 1 : 0
    if (b.count !== a.count) return b.count - a.count
    return bKnown - aKnown
  })

  const studios: Studio[] = sortedCompanies.slice(0, 14).map((company) => {
    const meta = STUDIO_METADATA[company.name]
    const country = meta?.country ?? (company.countryCode ? mapCountryName(company.countryCode, company.countryCode) : 'Uluslararası')
    return {
      slug: slugifyTr(company.name),
      name: company.name,
      country,
      foundedYear: meta?.foundedYear ?? null,
      description: meta?.description ?? `${company.name} yapım şirketinin katalogdaki filmleri.`,
      logoUrl: company.logoPath ? `${TMDB_IMAGE_BASE}/w300${company.logoPath}` : null,
      filmCount: company.count,
    }
  })

  writeJsonFile('films.json', films)
  writeJsonFile('genres.json', genres)
  writeJsonFile('studios.json', studios)

  console.log(`Tamamlandı: ${films.length} film, ${genres.length} tür, ${studios.length} stüdyo yazıldı.`)
}

main().catch((error: unknown) => {
  console.error('Snapshot oluşturma hatası:', (error as Error).message)
  process.exit(1)
})
