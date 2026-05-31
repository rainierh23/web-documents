import { MongoClient, Db } from 'mongodb'

const mongoUri = process.env.MONGODB_URI as string
const dbName = process.env.MONGODB_DB as string

if (!mongoUri) {
  throw new Error('MONGODB_URI is not set')
}

if (!dbName) {
  throw new Error('MONGODB_DB is not set')
}

let cachedClient: MongoClient | null = null
let cachedDb: Db | null = null

export async function connectToDatabase(): Promise<{ client: MongoClient; db: Db }> {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb }
  }

  const client = new MongoClient(mongoUri)
  await client.connect()
  const db = client.db(dbName)

  cachedClient = client
  cachedDb = db

  return { client, db }
}

export async function getDb(): Promise<Db> {
  const { db } = await connectToDatabase()
  return db
}
