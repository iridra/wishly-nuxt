<template>
  <div class="min-h-screen bg-background">
    <nav v-if="!hideNav" class="bg-white border-b border-border sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex items-center">
            <NuxtLink to="/wishlists" class="flex items-center space-x-2">
              <Gift class="w-8 h-8 text-primary" />
              <span class="text-xl font-semibold text-foreground">Wishly</span>
            </NuxtLink>
          </div>
          <div class="hidden md:flex items-center space-x-4">
            <NuxtLink
              v-for="item in navigation"
              :key="item.name"
              :to="item.href"
              class="px-3 py-2 rounded-lg text-sm font-medium transition-colors"
              :class="{
                'bg-primary text-primary-foreground': $route.path === item.href,
                'text-muted-foreground hover:bg-accent hover:text-accent-foreground': $route.path !== item.href,
              }"
            >
              {{ item.name }}
            </NuxtLink>
          </div>
          <div class="flex items-center space-x-4">
            <NotificationsDropdown />
            <NuxtLink to="/profile" class="flex items-center space-x-2">
              <div class="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center">
                {{ auth.user?.name?.[0]?.toUpperCase() || 'U' }}
              </div>
            </NuxtLink>
            <button @click="logout" class="p-2 text-muted-foreground hover:text-foreground">
              <LogOut class="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </nav>
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <slot />
    </main>
    <Toaster position="top-right" richColors />
  </div>
</template>

<script setup>
import { Gift, LogOut } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { Toaster } from 'vue-sonner'
import NotificationsDropdown from '@/components/NotificationsDropdown.vue'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const hideNav = computed(() => ['/', '/login', '/register'].includes(route.path))

const navigation = [
  { name: 'Мои вишлисты', href: '/wishlists' },
  { name: 'Друзья', href: '/friends' },
  { name: 'Мои бронирования', href: '/bookings' },
  { name: 'Календарь', href: '/calendar' },
  { name: 'Открытки', href: '/cards' },
  { name: 'Тайный Санта', href: '/secret-santa' },
]

const logout = () => {
  auth.logout()
  router.push('/login')
}
</script>