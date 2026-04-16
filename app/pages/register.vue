<template>
  <div class="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center px-4">
    <div class="w-full max-w-md">
      <div class="text-center mb-8">
        <Gift class="w-12 h-12 text-primary mx-auto mb-4" />
        <h1 class="text-3xl font-bold text-foreground mb-2">Регистрация в Wishly</h1>
        <p class="text-muted-foreground">Создайте аккаунт и начните создавать вишлисты</p>
      </div>
      <div class="bg-white rounded-xl border border-border p-8 shadow-lg">
        <form @submit.prevent="handleSubmit" class="space-y-6">
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Имя</label>
            <input
              v-model="name"
              type="text"
              required
              class="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-input-background"
            />
          </div>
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
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Подтвердите пароль</label>
            <input
              v-model="confirmPassword"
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
            {{ loading ? 'Регистрация...' : 'Зарегистрироваться' }}
          </button>
        </form>
        <div class="mt-6 text-center">
          <p class="text-sm text-muted-foreground">
            Уже есть аккаунт?
            <NuxtLink to="/login" class="text-primary hover:underline">Войти</NuxtLink>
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
const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const loading = ref(false)
const handleSubmit = async () => {
  if (password.value !== confirmPassword.value) {
    toast.error('Пароли не совпадают')
    return
  }
  if (password.value.length < 6) {
    toast.error('Пароль должен быть не менее 6 символов')
    return
  }
  loading.value = true
  try {
    await auth.register(email.value, password.value, name.value)
    toast.success('Регистрация успешна!')
    router.push('/wishlists')
  } catch (error) {
    toast.error(error.message || 'Ошибка регистрации')
  } finally {
    loading.value = false
  }
}
</script>