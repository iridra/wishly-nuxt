import { getDb } from '../../database'
export async function requireUser(event: any): Promise<any> {
  const auth = getHeader(event, 'Authorization')
  if (!auth || !auth.startsWith('Bearer ')) {
    throw createError({ statusCode: 401, message: 'Не авторизован' })
  }
  const userId = auth.slice(7)
  const db = getDb()
  const user = db.prepare('SELECT id, email, name, avatar, birthday, preferences, settings, created_at FROM users WHERE id = ?').get(userId)
  if (!user) {
    throw createError({ statusCode: 401, message: 'Пользователь не найден' })
  }
  if (user.preferences) user.preferences = JSON.parse(user.preferences)
  if (user.settings) user.settings = JSON.parse(user.settings)
  return user
}
