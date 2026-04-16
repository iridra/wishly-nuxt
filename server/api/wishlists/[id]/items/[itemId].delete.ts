import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const wishlistId = getRouterParam(event, 'id')
  const itemId = getRouterParam(event, 'itemId')
  
  const db = getDb()
  const wishlist = db.prepare('SELECT user_id FROM wishlists WHERE id = ?').get(wishlistId)
  if (!wishlist || wishlist.user_id !== user.id) {
    throw createError({ statusCode: 403, message: 'Нет доступа' })
  }
  
  db.prepare('DELETE FROM wish_items WHERE id = ? AND wishlist_id = ?').run(itemId, wishlistId)
  return { success: true }
})