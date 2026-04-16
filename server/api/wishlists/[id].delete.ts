import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = getRouterParam(event, 'id')
  const db = getDb()
  const wishlist = db.prepare('SELECT user_id FROM wishlists WHERE id = ?').get(id)
  if (!wishlist || wishlist.user_id !== user.id) {
    throw createError({ statusCode: 403, message: 'Нет доступа' })
  }
  db.prepare('DELETE FROM wishlists WHERE id = ?').run(id)
  return { success: true }
})