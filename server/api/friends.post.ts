import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  const currentUser = await requireUser(event)
  const { email } = await readBody(event)
  
  const db = getDb()
  const friend = db.prepare('SELECT id, name FROM users WHERE email = ?').get(email)
  if (!friend) {
    throw createError({ statusCode: 404, message: 'Пользователь не найден' })
  }
  if (friend.id === currentUser.id) {
    throw createError({ statusCode: 400, message: 'Нельзя добавить самого себя' })
  }
  
  const existing = db.prepare(`
    SELECT status FROM friends 
    WHERE (user_id = ? AND friend_id = ?) OR (user_id = ? AND friend_id = ?)
  `).get(currentUser.id, friend.id, friend.id, currentUser.id)
  
  if (existing) {
    if (existing.status === 'pending') throw createError({ statusCode: 400, message: 'Запрос уже отправлен' })
    throw createError({ statusCode: 400, message: 'Уже друзья' })
  }
  
  const id = Date.now().toString()
  db.prepare(`
    INSERT INTO friends (id, user_id, friend_id, status, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, currentUser.id, friend.id, 'pending', new Date().toISOString())
  
  db.prepare(`
    INSERT INTO notifications (id, user_id, type, message, read, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(Date.now().toString(), friend.id, 'friend_request', `${currentUser.name} отправил(а) вам запрос в друзья`, 0, new Date().toISOString())
  
  return { success: true }
})
