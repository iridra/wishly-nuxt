import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  const currentUser = await requireUser(event)
  const friendId = getRouterParam(event, 'id')
  
  const db = getDb()
  const relation = db.prepare(`
    SELECT id FROM friends 
    WHERE user_id = ? AND friend_id = ? AND status = 'pending'
  `).get(friendId, currentUser.id)
  
  if (!relation) {
    throw createError({ statusCode: 404, message: 'Запрос не найден' })
  }
  
  db.prepare(`UPDATE friends SET status = 'accepted' WHERE id = ?`).run(relation.id)
  
  db.prepare(`
    INSERT INTO notifications (id, user_id, type, message, read, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(Date.now().toString(), friendId, 'friend_request', `${currentUser.name} принял(а) ваш запрос в друзья`, 0, new Date().toISOString())
  
  return { success: true }
})