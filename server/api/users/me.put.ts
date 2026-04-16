import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody(event)
  const { name, avatar, birthday, preferences, settings } = body
  
  const db = getDb()
  const updates = []
  const params = []
  
  if (name !== undefined) { updates.push('name = ?'); params.push(name) }
  if (avatar !== undefined) { updates.push('avatar = ?'); params.push(avatar) }
  if (birthday !== undefined) { updates.push('birthday = ?'); params.push(birthday) }
  if (preferences !== undefined) { updates.push('preferences = ?'); params.push(JSON.stringify(preferences)) }
  if (settings !== undefined) { updates.push('settings = ?'); params.push(JSON.stringify(settings)) }
  
  if (updates.length === 0) return user
  
  params.push(user.id)
  db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...params)
  
  const updated = db.prepare('SELECT id, email, name, avatar, birthday, preferences, settings, created_at FROM users WHERE id = ?').get(user.id)
  if (updated.preferences) updated.preferences = JSON.parse(updated.preferences)
  if (updated.settings) updated.settings = JSON.parse(updated.settings)
  return updated
})
