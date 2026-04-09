import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'

import { swaggerMiddleware } from './swagger.js'
import { pollsRouter } from './routes/polls.js'

export function createApp() {
  const app = express()

  app.set('trust proxy', true)

  app.use(helmet())
  app.use(morgan('dev'))
  app.use(express.json({ limit: '256kb' }))

  const corsOriginRaw = process.env.CORS_ORIGIN || ''
  const corsOrigins = corsOriginRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  app.use(
    cors({
      origin: corsOrigins.length ? corsOrigins : true,
      credentials: false,
    })
  )

  app.get('/', (req, res) =>
    res.json({
      message: 'Polling API is running',
      health: '/health',
      docs: '/docs',
    })
  )
  app.get('/health', (req, res) => res.json({ ok: true }))

  swaggerMiddleware(app)
  app.use('/polls', pollsRouter)

  app.use((req, res) => res.status(404).json({ message: 'Not found' }))

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    // eslint-disable-next-line no-console
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  })

  return app
}
