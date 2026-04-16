<template>
  <div class="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center px-4">
    <div class="w-full max-w-md">
      <div class="text-center mb-8">
        <Gift class="w-12 h-12 text-primary mx-auto mb-4" />
        <h1 class="text-3xl font-bold text-foreground mb-2">Вход в Wishly</h1>
        <p class="text-muted-foreground">Войдите, чтобы управлять своими вишлистами</p>
      </div>
      <div class="bg-white rounded-xl border border-border p-8 shadow-lg">
        <form @submit.prevent="handleSubmit" class="space-y-6">
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Email</label>
            <input
              v-model="email"
              type="email"
              required
              class="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-input-background"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Пароль</label>
            <input
              v-model="password"
              type="password"
              required
              class="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-input-background"
            />
          </div>
          <button
            type="submit"
            :disabled="loading"
            class="w-full px-4 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50"
          >
            {{ loading ? 'Вход...' : 'Войти' }}
          </button>
        </form>
        <div class="mt-6 text-center">
          <p class="text-sm text-muted-foreground">
            Нет аккаунта?
            <NuxtLink to="/register" class="text-primary hover:underline">Зарегистрироваться</NuxtLink>
          </p>
        </div>
      </div>
      <div class="mt-4 text-center">
        <NuxtLink to="/" class="text-sm text-muted-foreground hover:text-foreground">
          ← Вернуться на главную
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
<script setup>
import { Gift } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { toast } from 'vue-sonner'
const auth = useAuthStore()
const router = useRouter()
const email = ref('')
const password = ref('')
const loading = ref(false)
const handleSubmit = async () => {
  console.log('📝 Form: Submitting login form')
  loading.value = true
  try {
    console.log('📝 Form: Calling auth.login()')
    await auth.login(email.value, password.value)
    console.log('✅ Form: Login store action completed')
    toast.success('Вход выполнен успешно!')
    console.log('🔀 Form: Navigating to /wishlists')
    router.push('/wishlists')
  } catch (error) {
    console.error('❌ Form: Login error:', error)
    toast.error(error.message || 'Ошибка входа')
  } finally {
    loading.value = false
  }
}
</script>