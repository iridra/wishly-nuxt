import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody(event)
  const { name, description, type, privacy, anonymousBooking, eventDate } = body
  const id = Date.now().toString()
  const now = new Date().toISOString()
  const db = getDb()
  db.prepare(`
    INSERT INTO wishlists (id, user_id, name, description, type, privacy, anonymous_booking, eventDate, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, user.id, name, description || null, type || 'regular', privacy || 'friends', anonymousBooking ? 1 : 0, eventDate || null, now)
  
  const newWishlist = db.prepare('SELECT * FROM wishlists WHERE id = ?').get(id)
  newWishlist.items = []
  newWishlist.anonymousBooking = newWishlist.anonymous_booking === 1
  return newWishlist
})
