import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  await requireUser(event)
  const db = getDb()
  const users = db.prepare('SELECT id, email, name, avatar, birthday, created_at FROM users').all()
  return users
})
