import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const db = getDb()
  
  const userEvents = db.prepare(`SELECT * FROM events WHERE user_id = ?`).all(user.id)
  
  const friends = db.prepare(`
    SELECT u.id, u.name, u.birthday
    FROM friends f
    JOIN users u ON (u.id = f.friend_id OR u.id = f.user_id)
    WHERE (f.user_id = ? OR f.friend_id = ?) AND f.status = 'accepted' AND u.id != ?
  `).all(user.id, user.id, user.id)
  
  const birthdayEvents = friends
    .filter(f => f.birthday)
    .map(f => ({
      id: `birthday-${f.id}`,
      title: `${f.name} - День рождения`,
      date: f.birthday,
      type: 'birthday',
      user_id: user.id,
      friend_id: f.id
    }))
  
  return [...userEvents, ...birthdayEvents]
})
