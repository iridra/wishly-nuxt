import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const wishlistId = getRouterParam(event, 'id')
  const itemId = getRouterParam(event, 'itemId')
  const body = await readBody(event)
  const { name, link, price, description, image, priority } = body
  
  const db = getDb()
  const wishlist = db.prepare('SELECT user_id FROM wishlists WHERE id = ?').get(wishlistId)
  if (!wishlist || wishlist.user_id !== user.id) {
    throw createError({ statusCode: 403, message: 'Нет доступа' })
  }
  
  db.prepare(`
    UPDATE wish_items SET name = ?, link = ?, price = ?, description = ?, image = ?, priority = ?
    WHERE id = ? AND wishlist_id = ?
  `).run(name, link || null, price ? Number(price) : null, description || null, image || null, priority || 'medium', itemId, wishlistId)
  
  const updated = db.prepare('SELECT * FROM wish_items WHERE id = ?').get(itemId)
  return updated
})