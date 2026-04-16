import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const db = getDb()
  const rows = db.prepare('SELECT * FROM wishlists WHERE user_id = ?').all(user.id)
  const wishlists = rows.map(w => {
    const items = db.prepare(`
      SELECT id, name, link, price, description, image, priority,
             booked_by as bookedBy, anonymous, booked_by_name as bookedByName
      FROM wish_items WHERE wishlist_id = ?
    `).all(w.id)
    return { ...w, items, anonymousBooking: w.anonymous_booking === 1 }
  })
  return wishlists
})
