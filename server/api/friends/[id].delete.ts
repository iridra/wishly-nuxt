import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  const currentUser = await requireUser(event)
  const friendId = getRouterParam(event, 'id')
  
  const db = getDb()
  db.prepare(`
    DELETE FROM friends 
    WHERE (user_id = ? AND friend_id = ?) OR (user_id = ? AND friend_id = ?)
  `).run(currentUser.id, friendId, friendId, currentUser.id)
  
  return { success: true }
})