import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)
  const { name, description, type, privacy, anonymousBooking, eventDate } = body
  const db = getDb()
  const existing = db.prepare('SELECT user_id FROM wishlists WHERE id = ?').get(id)
  if (!existing || existing.user_id !== user.id) {
    throw createError({ statusCode: 403, message: 'Нет доступа' })
  }
  db.prepare(`
    UPDATE wishlists SET name = ?, description = ?, type = ?, privacy = ?, anonymous_booking = ?, eventDate = ? WHERE id = ?
  `).run(name, description || null, type || 'regular', privacy || 'friends', anonymousBooking ? 1 : 0, eventDate || null, id)
  const updated = db.prepare('SELECT * FROM wishlists WHERE id = ?').get(id)
  updated.anonymousBooking = updated.anonymous_booking === 1
  return updated
})