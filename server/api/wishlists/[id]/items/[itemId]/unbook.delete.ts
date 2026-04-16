import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  const currentUser = await requireUser(event)
  const wishlistId = getRouterParam(event, 'id')
  const itemId = getRouterParam(event, 'itemId')
  
  const db = getDb()
  const item = db.prepare('SELECT booked_by FROM wish_items WHERE id = ? AND wishlist_id = ?').get(itemId, wishlistId)
  if (!item || item.booked_by !== currentUser.id) {
    throw createError({ statusCode: 403, message: 'Вы не бронировали этот подарок' })
  }
  
  db.prepare(`UPDATE wish_items SET booked_by = NULL, anonymous = 0, booked_by_name = NULL WHERE id = ?`).run(itemId)
  db.prepare(`DELETE FROM bookings WHERE item_id = ? AND wishlist_id = ?`).run(itemId, wishlistId)
  
  return { success: true }
})