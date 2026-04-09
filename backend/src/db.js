import mongoose from 'mongoose'

export async function connectDb() {
  mongoose.set('strictQuery', true)

  const uri = process.env.MONGODB_URI
  const isProd = process.env.NODE_ENV === 'production'

  if (uri) {
    try {
      await mongoose.connect(uri)
      return
    } catch (err) {
      if (isProd) throw err
      // eslint-disable-next-line no-console
      console.warn(
        `MongoDB connection failed (${err.message}); falling back to in-memory MongoDB for dev.`
      )
    }
  } else if (isProd) {
    throw new Error('Missing MONGODB_URI in environment')
  }

  const { MongoMemoryServer } = await import('mongodb-memory-server')
  const mem = await MongoMemoryServer.create()
  await mongoose.connect(mem.getUri())
}
