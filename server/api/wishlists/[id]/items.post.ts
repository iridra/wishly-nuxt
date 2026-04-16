import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const wishlistId = getRouterParam(event, 'id')
  const { name, link, price, description, image, priority } = await readBody(event)
  
  const db = getDb()
  const wishlist = db.prepare('SELECT user_id FROM wishlists WHERE id = ?').get(wishlistId)
  if (!wishlist || wishlist.user_id !== user.id) {
    throw createError({ statusCode: 403, message: 'Нет доступа' })
  }
  
  const itemId = Date.now().toString()
  db.prepare(`
    INSERT INTO wish_items (id, wishlist_id, name, link, price, description, image, priority)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(itemId, wishlistId, name, link || null, price ? Number(price) : null, description || null, image || null, priority || 'medium')
  
  const newItem = db.prepare('SELECT * FROM wish_items WHERE id = ?').get(itemId)
  return newItem
})