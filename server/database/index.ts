import Database from 'better-sqlite3'
import { resolve } from 'path'
import { readFileSync, existsSync, mkdirSync } from 'fs'
let db: Database.Database | null = null
export function getDb(): Database.Database {
  if (!db) {
    const dataRoot = resolve(process.cwd(), 'data')
    if (!existsSync(dataRoot)) mkdirSync(dataRoot, { recursive: true })
    const dbPath = resolve(dataRoot, 'wishly.sqlite')
    const schemaPath = resolve(process.cwd(), 'server', 'database', 'schema.sql')
    const seedPath = resolve(process.cwd(), 'server', 'database', 'seed.sql')
    console.log(`Initializing database at: ${dbPath}`)
    db = new Database(dbPath)
    db.pragma('foreign_keys = ON')
    const schema = readFileSync(schemaPath, 'utf-8')
    db.exec(schema)
    try {
      const row = db.prepare('SELECT COUNT(*) as c FROM users').get()
      const count = row?.c ?? 0
      if (count === 0 && existsSync(seedPath)) {
        const seedSql = readFileSync(seedPath, 'utf-8')
        db.exec(seedSql)
        console.log('Seed SQL applied from server/database/seed.sql')
      }
    } catch (err) {
      console.error('Error applying seed SQL', err)
    }
  }
  return db
}
export interface UserRow {
  id: string
  email: string
  password: string
  name: string
  avatar: string
  birthday: string | null
  preferences: string
  settings: string
  created_at: string
}
export interface WishlistRow {
  id: string
  user_id: string
  name: string
  description: string | null
  type: string
  privacy: string
  anonymous_booking: number
  eventDate: string | null
  created_at: string
}
export interface WishItemRow {
  id: string
  wishlist_id: string
  name: string
  link: string | null
  price: number | null
  description: string | null
  image: string | null
  priority: string
  booked_by: string | null
  anonymous: number
  booked_by_name: string | null
}
export interface BookingRow {
  id: string
  wishlist_id: string
  wishlist_name: string
  item_id: string
  item_name: string
  item_image: string | null
  owner_id: string
  owner_name: string
  booker_id: string
  anonymous: number
  created_at: string
}
export interface FriendRow {
  id: string
  user_id: string
  friend_id: string
  status: string
  created_at: string
}
export interface EventRow {
  id: string
  user_id: string
  title: string
  date: string
  type: string
  friend_id: string | null
}
export interface NotificationRow {
  id: string
  user_id: string
  type: string
  message: string
  read: number
  created_at: string
}
export default { getDb }
