import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  const currentUser = await requireUser(event)
  const userId = getRouterParam(event, 'userId')
  const db = getDb()
  
  let wishlists
  if (userId === currentUser.id) {
    wishlists = db.prepare('SELECT * FROM wishlists WHERE user_id = ?').all(userId)
  } else {
    const isFriend = db.prepare(`
      SELECT 1 FROM friends 
      WHERE ((user_id = ? AND friend_id = ?) OR (user_id = ? AND friend_id = ?)) AND status = 'accepted'
    `).get(currentUser.id, userId, userId, currentUser.id)
    
    let privacyCondition = "privacy = 'public'"
    if (isFriend) privacyCondition += " OR privacy = 'friends'"
    
    wishlists = db.prepare(`SELECT * FROM wishlists WHERE user_id = ? AND (${privacyCondition})`).all(userId)
  }
  
  for (const w of wishlists) {
    w.items = db.prepare(`
      SELECT id, name, link, price, description, image, priority,
             booked_by as bookedBy, anonymous, booked_by_name as bookedByName
      FROM wish_items WHERE wishlist_id = ?
    `).all(w.id)
    w.anonymousBooking = w.anonymous_booking === 1
  }
  
  return wishlists
})