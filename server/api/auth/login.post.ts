import { getDb } from '~/server/database'
import type { UserRow } from '~/server/api/database'
export default defineEventHandler(async (event) => {
  console.log('🔐 Login attempt received')
  const { email, password } = await readBody(event)
  console.log('📧 Email:', email, 'Password length:', password?.length)
  
  try {
    const db = getDb()
    console.log('✅ Database connected')
    
    const user = db.prepare<[string, string], UserRow>('SELECT id, email, name, avatar, birthday, preferences, settings, created_at FROM users WHERE email = ? AND password = ?').get(email, password)
    console.log('🔍 Query result:', user ? 'User found' : 'User not found')
    
    if (!user) {
      throw createError({ statusCode: 401, message: 'Неверный email или пароль' })
    }
    
    const response = {
      user: {
        ...user,
        preferences: user.preferences ? JSON.parse(user.preferences) : null,
        settings: user.settings ? JSON.parse(user.settings) : null,
      },
      token: user.id,
    }
    console.log('✅ Login successful for:', email)
    return response
  } catch (err) {
    console.error('❌ Login error:', err)
    throw err
  }
})
