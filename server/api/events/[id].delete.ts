import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = getRouterParam(event, 'id')
  const db = getDb()
  db.prepare(`DELETE FROM events WHERE id = ? AND user_id = ?`).run(id, user.id)
  return { success: true }
})