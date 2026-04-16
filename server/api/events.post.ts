import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const { title, date, type } = await readBody(event)
  const id = Date.now().toString()
  const db = getDb()
  db.prepare(`
    INSERT INTO events (id, user_id, title, date, type)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, user.id, title, date, type || 'custom')
  return { id, title, date, type: type || 'custom' }
})
