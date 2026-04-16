import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const db = getDb()
  
  const totalWishlists = db.prepare('SELECT COUNT(*) as count FROM wishlists WHERE user_id = ?').get(user.id).count
  const totalItems = db.prepare('SELECT COUNT(*) as count FROM wish_items wi JOIN wishlists w ON wi.wishlist_id = w.id WHERE w.user_id = ?').get(user.id).count
  const totalBooked = db.prepare('SELECT COUNT(*) as count FROM wish_items wi JOIN wishlists w ON wi.wishlist_id = w.id WHERE w.user_id = ? AND wi.booked_by IS NOT NULL').get(user.id).count
  const firstListDateRow = db.prepare('SELECT created_at FROM wishlists WHERE user_id = ? ORDER BY created_at ASC LIMIT 1').get(user.id)
  
  return {
    totalWishlists,
    totalItems,
    totalBooked,
    firstListDate: firstListDateRow ? firstListDateRow.created_at : null
  }
})
