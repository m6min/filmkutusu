import { createApp } from './app.js'

const PORT = Number.parseInt(process.env.PORT ?? '3001', 10)
const CORS_ORIGINS = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean)
  : ['http://localhost:3000', 'http://127.0.0.1:3000']

const app = createApp({ corsOrigins: CORS_ORIGINS })

app.listen(PORT, () => {
  console.log(`filmkutusu API http://localhost:${PORT} adresinde çalışıyor.`)
})
