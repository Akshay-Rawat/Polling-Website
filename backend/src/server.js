import dotenv from 'dotenv'
dotenv.config()

import { createApp } from './app.js'
import { connectDb } from './db.js'

const PORT = Number(process.env.PORT || 4000)

await connectDb()
const app = createApp()

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`API listening on http://localhost:${PORT}`)
})
