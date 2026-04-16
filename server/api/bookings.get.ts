import { requireUser } from '~/server/utils/auth'
import { getDb } from '~/server/database'
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const db = getDb()
  const rows = db.prepare(`
    SELECT * FROM bookings WHERE booker_id = ?
  `).all(user.id)
  
  return rows.map(b => ({
    id: b.id,
    wishlistId: b.wishlist_id,
    wishlistName: b.wishlist_name,
    itemId: b.item_id,
    itemName: b.item_name,
    itemImage: b.item_image,
    ownerId: b.owner_id,
    ownerName: b.owner_name,
    anonymous: b.anonymous === 1,
    createdAt: b.created_at,
  }))
})