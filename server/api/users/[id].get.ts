import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  await requireUser(event)
  const id = getRouterParam(event, 'id')
  const db = getDb()
  const user = db.prepare('SELECT id, email, name, avatar, birthday, preferences, settings, created_at FROM users WHERE id = ?').get(id)
  if (!user) throw createError({ statusCode: 404, message: 'Пользователь не найден' })
  if (user.preferences) user.preferences = JSON.parse(user.preferences)
  if (user.settings) user.settings = JSON.parse(user.settings)
  return user
})