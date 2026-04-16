import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'

export default defineEventHandler(async (event) => {
  const currentUser = await requireUser(event)
  const wishlistId = getRouterParam(event, 'id')
  const itemId = getRouterParam(event, 'itemId')
  const { anonymous } = await readBody(event)
  
  const db = getDb()
  
  const item = db.prepare(`
    SELECT wi.*, w.user_id as owner_id, w.name as wishlist_name, w.anonymous_booking as wishlist_anonymous
    FROM wish_items wi
    JOIN wishlists w ON wi.wishlist_id = w.id
    WHERE wi.id = ? AND wi.wishlist_id = ?
  `).get(itemId, wishlistId)
  
  if (!item) {
    throw createError({ statusCode: 404, message: 'Желание не найдено' })
  }
  if (item.booked_by) {
    throw createError({ statusCode: 400, message: 'Подарок уже забронирован' })
  }
  if (item.owner_id === currentUser.id) {
    throw createError({ statusCode: 403, message: 'Нельзя бронировать свои подарки' })
  }
  
  const wishlist = db.prepare('SELECT privacy, user_id, anonymous_booking FROM wishlists WHERE id = ?').get(wishlistId)
  if (wishlist.privacy !== 'public') {
    if (wishlist.privacy === 'private') {
      throw createError({ statusCode: 403, message: 'Вишлист приватный' })
    }
    if (wishlist.privacy === 'friends') {
      const isFriend = db.prepare(`
        SELECT 1 FROM friends 
        WHERE ((user_id = ? AND friend_id = ?) OR (user_id = ? AND friend_id = ?)) AND status = 'accepted'
      `).get(currentUser.id, wishlist.user_id, wishlist.user_id, currentUser.id)
      if (!isFriend) {
        throw createError({ statusCode: 403, message: 'Только для друзей' })
      }
    }
  }
  
  const isAnonymous = anonymous ?? (item.wishlist_anonymous === 1)
  const bookedByName = isAnonymous ? null : currentUser.name
  
  db.prepare(`
    UPDATE wish_items SET booked_by = ?, anonymous = ?, booked_by_name = ? WHERE id = ?
  `).run(currentUser.id, isAnonymous ? 1 : 0, bookedByName, itemId)
  
  const bookingId = Date.now().toString()
  const owner = db.prepare('SELECT name FROM users WHERE id = ?').get(item.owner_id)
  db.prepare(`
    INSERT INTO bookings (id, wishlist_id, wishlist_name, item_id, item_name, item_image, owner_id, owner_name, booker_id, anonymous, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(bookingId, wishlistId, item.wishlist_name, itemId, item.name, item.image, item.owner_id, owner.name, currentUser.id, isAnonymous ? 1 : 0, new Date().toISOString())
  
  const showDetailsInNotification = (wishlist.anonymous_booking === 0) && !anonymous
  
  let notificationMessage: string
  if (showDetailsInNotification) {
    notificationMessage = `${currentUser.name} забронировал(а) "${item.name}" в вашем вишлисте "${item.wishlist_name}"`
  } else {
    notificationMessage = `В вашем вишлисте "${item.wishlist_name}" забронирован подарок`
  }
  
  db.prepare(`
    INSERT INTO notifications (id, user_id, type, message, read, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    Date.now().toString(),
    item.owner_id,
    'booking',
    notificationMessage,
    0,
    new Date().toISOString()
  )
  
  return { success: true }
})