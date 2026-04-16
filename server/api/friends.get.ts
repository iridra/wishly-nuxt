import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const db = getDb()
  const rows = db.prepare(`
    SELECT 
      CASE 
        WHEN f.user_id = ? THEN f.friend_id
        ELSE f.user_id
      END as friend_id,
      f.status,
      u.name, u.email, u.avatar, u.birthday
    FROM friends f
    JOIN users u ON (u.id = f.friend_id OR u.id = f.user_id)
    WHERE (f.user_id = ? OR f.friend_id = ?) AND u.id != ?
  `).all(user.id, user.id, user.id, user.id)
  
  return rows.map(row => ({
    id: row.friend_id,
    name: row.name,
    email: row.email,
    avatar: row.avatar,
    birthday: row.birthday,
    status: row.status
  }))
})
