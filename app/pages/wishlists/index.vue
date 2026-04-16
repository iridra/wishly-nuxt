<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-3xl font-bold text-foreground">Мои вишлисты</h1>
      <button
        @click="showModal = true"
        class="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 flex items-center space-x-2"
      >
        <Plus class="w-5 h-5" />
        <span>Создать вишлист</span>
      </button>
    </div>
    <div v-if="app.wishlists.length === 0" class="bg-white rounded-xl border border-border p-12 text-center">
      <Gift class="w-16 h-16 text-muted-foreground mx-auto mb-4" />
      <h2 class="text-xl font-semibold text-foreground mb-2">Нет вишлистов</h2>
      <p class="text-muted-foreground mb-6">Создайте свой первый вишлист для подарков</p>
      <button @click="showModal = true" class="px-6 py-3 bg-primary text-primary-foreground rounded-lg">
        Создать вишлист
      </button>
    </div>
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="wishlist in app.wishlists"
        :key="wishlist.id"
        class="bg-white rounded-xl border border-border hover:shadow-lg transition-shadow overflow-hidden group"
      >
        <div class="p-6">
          <div class="flex justify-between items-start mb-4">
            <div class="flex-1">
              <h3 class="text-xl font-semibold text-foreground mb-1">{{ wishlist.name }}</h3>
              <p v-if="wishlist.description" class="text-sm text-muted-foreground">{{ wishlist.description }}</p>
            </div>
            <div class="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button class="p-2 text-muted-foreground hover:text-foreground">
                <Settings class="w-4 h-4" />
              </button>
              <button @click="handleDelete(wishlist.id)" class="p-2 text-muted-foreground hover:text-destructive">
                <Trash2 class="w-4 h-4" />
              </button>
            </div>
          </div>
          <div class="flex items-center space-x-4 text-sm text-muted-foreground mb-4">
            <div class="flex items-center space-x-1">
              <Globe v-if="wishlist.privacy === 'public'" class="w-4 h-4" />
              <UsersIcon v-else-if="wishlist.privacy === 'friends'" class="w-4 h-4" />
              <Lock v-else class="w-4 h-4" />
              <span class="capitalize">{{ wishlist.privacy }}</span>
            </div>
            <div class="flex items-center space-x-1">
              <Gift class="w-4 h-4" />
              <span>{{ (wishlist.items || []).length }} желаний</span>
            </div>
          </div>
          <div class="mb-4">
            <div class="flex justify-between text-sm mb-2">
              <span class="text-muted-foreground">Забронировано</span>
              <span class="font-medium text-foreground">{{ getProgress(wishlist) }}%</span>
            </div>
            <div class="w-full bg-muted rounded-full h-2">
              <div
                class="bg-primary h-2 rounded-full transition-all duration-500"
                :style="{ width: `${getProgress(wishlist)}%` }"
              ></div>
            </div>
          </div>
          <div v-if="wishlist.anonymousBooking" class="mb-4 px-3 py-2 bg-accent rounded-lg flex items-center space-x-2">
            <Lock class="w-4 h-4 text-accent-foreground" />
            <span class="text-sm text-accent-foreground">Анонимное бронирование</span>
          </div>
          <NuxtLink :to="`/wishlists/${wishlist.id}`" class="block w-full px-4 py-2 bg-secondary text-secondary-foreground text-center rounded-lg font-medium hover:bg-secondary/90">
            Открыть
          </NuxtLink>
        </div>
      </div>
    </div>
    <div v-if="showModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-xl p-6 max-w-md w-full">
        <h2 class="text-2xl font-bold text-foreground mb-4">Создать вишлист</h2>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Название</label>
            <input v-model="newWishlist.name" class="w-full px-4 py-2 border rounded-lg" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Описание</label>
            <textarea v-model="newWishlist.description" class="w-full px-4 py-2 border rounded-lg" rows="2"></textarea>
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Дата события</label>
            <input type="date" v-model="newWishlist.eventDate" class="w-full px-4 py-2 border rounded-lg" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Тип</label>
            <div class="grid grid-cols-2 gap-2">
              <button @click="newWishlist.type = 'regular'" :class="newWishlist.type === 'regular' ? 'bg-primary text-white' : 'bg-muted'">Обычный</button>
              <button @click="newWishlist.type = 'collective'" :class="newWishlist.type === 'collective' ? 'bg-primary text-white' : 'bg-muted'">Коллективный</button>
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Приватность</label>
            <div class="grid grid-cols-3 gap-2">
              <button @click="newWishlist.privacy = 'public'" :class="newWishlist.privacy === 'public' ? 'bg-primary text-white' : 'bg-muted'">Публичный</button>
              <button @click="newWishlist.privacy = 'friends'" :class="newWishlist.privacy === 'friends' ? 'bg-primary text-white' : 'bg-muted'">Друзья</button>
              <button @click="newWishlist.privacy = 'private'" :class="newWishlist.privacy === 'private' ? 'bg-primary text-white' : 'bg-muted'">Приватный</button>
            </div>
          </div>
          <label class="flex items-center space-x-2">
            <input type="checkbox" v-model="newWishlist.anonymousBooking" />
            <span class="text-sm">Анонимное бронирование по умолчанию</span>
          </label>
        </div>
        <div class="flex space-x-3 mt-6">
          <button @click="showModal = false" class="flex-1 px-4 py-2 border rounded-lg">Отмена</button>
          <button @click="handleCreate" class="flex-1 px-4 py-2 bg-primary text-white rounded-lg">Создать</button>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
definePageMeta({ middleware: 'auth' })
import { Plus, Gift, Lock, Globe, Users as UsersIcon, Settings, Trash2 } from 'lucide-vue-next'
import { useAppStore } from '@/stores/app'
import { toast } from 'vue-sonner'
const app = useAppStore()
const showModal = ref(false)
const newWishlist = reactive({
  name: '',
  description: '',
  type: 'regular',
  privacy: 'friends',
  anonymousBooking: true,
  eventDate: '',
})
const getProgress = (wishlist) => {
  const items = wishlist.items || []
  const total = items.length
  if (total === 0) return 0
  const booked = items.filter(i => i.bookedBy).length
  return Math.round((booked / total) * 100)
}
const handleCreate = async () => {
  if (!newWishlist.name.trim()) {
    toast.error('Укажите название вишлиста')
    return
  }
  await app.createWishlist(newWishlist)
  showModal.value = false
  Object.assign(newWishlist, { name: '', description: '', type: 'regular', privacy: 'friends', anonymousBooking: true, eventDate: '' })
  toast.success('Вишлист создан!')
}
const handleDelete = async (id) => {
  if (confirm('Удалить вишлист?')) {
    await app.deleteWishlist(id)
    toast.success('Вишлист удален')
  }
}
onMounted(() => {
  app.fetchWishlists()
})
</script>