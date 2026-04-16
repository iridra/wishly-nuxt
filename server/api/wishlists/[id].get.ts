import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const wishlistId = event.context.params?.id
  if (!wishlistId) {
    throw createError({ statusCode: 400, message: 'ID вишлиста не указан' })
  }
  const db = getDb()
  
  const wishlist = db
    .prepare(
      `SELECT id, user_id, name, description, type, privacy, anonymous_booking, eventDate, created_at
       FROM wishlists WHERE id = ?`
    )
    .get(wishlistId) as any
  if (!wishlist) {
    throw createError({ statusCode: 404, message: 'Вишлист не найден' })
  }
  
  const isOwner = wishlist.user_id === user.id
  const isFriend = db
    .prepare(
      `SELECT 1 FROM friends 
       WHERE (user_id = ? AND friend_id = ? OR user_id = ? AND friend_id = ?) 
       AND status = 'accepted'`
    )
    .get(user.id, wishlist.user_id, wishlist.user_id, user.id)
  if (!isOwner && wishlist.privacy === 'private') {
    throw createError({ statusCode: 403, message: 'Нет доступа к этому вишлисту' })
  }
  if (!isOwner && wishlist.privacy === 'friends' && !isFriend) {
    throw createError({ statusCode: 403, message: 'Вишлист доступен только друзьям' })
  }
  
  const items = db
    .prepare(
      `SELECT id, name, link, price, description, image, priority, booked_by, anonymous,
              (SELECT name FROM users WHERE id = booked_by) as booked_by_name
       FROM wish_items WHERE wishlist_id = ?`
    )
    .all(wishlistId) as any[]
  
  const result = {
    id: wishlist.id,
    userId: wishlist.user_id,
    name: wishlist.name,
    description: wishlist.description,
    type: wishlist.type,
    privacy: wishlist.privacy,
    anonymousBooking: Boolean(wishlist.anonymous_booking),
    eventDate: wishlist.eventDate,
    createdAt: wishlist.created_at,
    items: items.map(item => ({
      id: item.id,
      name: item.name,
      link: item.link,
      price: item.price,
      description: item.description,
      image: item.image,
      priority: item.priority,
      bookedBy: item.booked_by,
      bookedByName: item.booked_by_name,
      anonymous: Boolean(item.anonymous),
    })),
  }
  return result
})