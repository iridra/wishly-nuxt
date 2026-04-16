import { getDb } from '~/server/database'
import type { UserRow } from '~/server/api/database'
export default defineEventHandler(async (event) => {
  console.log('📝 Register attempt received')
  const { email, password, name } = await readBody(event)
  console.log('👤 Email:', email, 'Name:', name)
  
  if (!email || !password || !name) {
    throw createError({ statusCode: 400, message: 'Все поля обязательны' })
  }
  
  try {
    const db = getDb()
    console.log('✅ Database connected')
    
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email)
    if (existing) {
      throw createError({ statusCode: 400, message: 'Пользователь с таким email уже существует' })
    }
    
    const id = Date.now().toString()
    const now = new Date().toISOString()
    const preferences = JSON.stringify({ interests: [], sizes: {}, favoriteColors: [], allergies: [] })
    const settings = JSON.stringify({
      notifications: { bookings: true, friendRequests: true, events: true },
      privacy: { profileVisibility: 'public', showBirthday: true },
    })
    
    console.log('📊 Creating user with ID:', id)
    db.prepare(`
      INSERT INTO users (id, email, password, name, avatar, birthday, preferences, settings, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, email, password, name, '', null, preferences, settings, now)
    
    const user = db.prepare<[string], UserRow>('SELECT id, email, name, avatar, birthday, preferences, settings, created_at FROM users WHERE id = ?').get(id)
    const response = {
      user: {
        ...user,
        preferences: user?.preferences ? JSON.parse(user.preferences) : null,
        settings: user?.settings ? JSON.parse(user.settings) : null,
      },
      token: id,
    }
    console.log('✅ Registration successful for:', email)
    return response
  } catch (err) {
    console.error('❌ Register error:', err)
    throw err
  }
})
