import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody(event)
  
  const { name, description, type, privacy, anonymousBooking, eventDate } = body
  
  if (!name?.trim()) {
    throw createError({ statusCode: 400, message: 'Название вишлиста обязательно' })
  }
  
  const db = getDb()
  const id = Date.now().toString()
  const now = new Date().toISOString()
  
  db.prepare(`
    INSERT INTO wishlists (id, user_id, name, description, type, privacy, anonymous_booking, eventDate, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    user.id,
    name,
    description || null,
    type || 'regular',
    privacy || 'friends',
    anonymousBooking ? 1 : 0,
    eventDate || null,
    now
  )
  
  
  const newWishlist = db.prepare(`
    SELECT id, user_id, name, description, type, privacy, anonymous_booking, eventDate, created_at
    FROM wishlists WHERE id = ?
  `).get(id) as any
  
  return {
    id: newWishlist.id,
    userId: newWishlist.user_id,
    name: newWishlist.name,
    description: newWishlist.description,
    type: newWishlist.type,
    privacy: newWishlist.privacy,
    anonymousBooking: Boolean(newWishlist.anonymous_booking),
    eventDate: newWishlist.eventDate,
    createdAt: newWishlist.created_at,
    items: [],
  }
})