<template>
  <div>
    <button
      @click="router.back()"
      class="flex items-center space-x-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
    >
      <ArrowLeft class="w-4 h-4" />
      <span>Вернуться к профилю</span>
    </button>

    <div v-if="pending" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
    <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
      <p class="text-red-600">{{ error.message || 'Не удалось загрузить вишлист' }}</p>
      <button @click="router.back()" class="mt-4 px-4 py-2 bg-primary text-white rounded-lg">Вернуться</button>
    </div>
    <div v-else-if="wishlist">
      <div class="flex justify-between items-center mb-6">
        <div class="flex-1">
          <div class="flex items-center space-x-2 text-sm text-muted-foreground mb-2">
            <span>Вишлист пользователя</span>
            <span class="font-medium text-primary">{{ ownerName }}</span>
          </div>
          <h1 class="text-3xl font-bold text-foreground">{{ wishlist.name }}</h1>
          <p v-if="wishlist.description" class="text-muted-foreground mt-1">{{ wishlist.description }}</p>
          <p v-if="wishlist.eventDate" class="text-sm text-muted-foreground mt-1">
            📅 Дата события: {{ formatDate(wishlist.eventDate) }}
          </p>
          <div v-if="totalItems > 0" class="mt-4 max-w-md">
            <div class="flex justify-between text-sm mb-2">
              <span class="text-muted-foreground">Прогресс выполнения</span>
              <span class="font-medium text-foreground">
                {{ bookedItems }} из {{ totalItems }} ({{ progress }}%)
              </span>
            </div>
            <div class="w-full bg-muted rounded-full h-2">
              <div
                class="bg-primary h-2 rounded-full transition-all duration-500"
                :style="{ width: `${progress}%` }"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="sortedItems.length === 0" class="bg-white rounded-xl border border-border p-12 text-center">
        <p class="text-muted-foreground">В этом вишлисте пока нет желаний</p>
      </div>
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="item in sortedItems"
          :key="item.id"
          class="bg-white rounded-xl border border-border overflow-hidden hover:shadow-lg transition-shadow"
        >
          <div v-if="item.image" class="h-48 bg-muted relative overflow-hidden">
            <img :src="item.image" :alt="item.name" class="w-full h-full object-cover" />
            <div
              v-if="item.bookedBy"
              class="absolute top-2 right-2 px-3 py-1 bg-green-500 text-white rounded-full text-sm font-medium flex items-center space-x-1"
            >
              <Check class="w-4 h-4" />
              <span>Забронировано</span>
            </div>
          </div>
          <div class="p-4">
            <h3 class="text-lg font-semibold text-foreground mb-2">{{ item.name }}</h3>
            <PriorityBadge v-if="item.priority && item.priority !== 'medium'" :priority="item.priority" class="mb-2" />
            <p v-if="item.description" class="text-sm text-muted-foreground mb-3">{{ item.description }}</p>
            <p v-if="item.price" class="text-xl font-bold text-primary mb-3">
              {{ item.price.toLocaleString('ru-RU') }} ₽
            </p>
            <a
              v-if="item.link"
              :href="item.link"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center space-x-1 text-sm text-secondary hover:underline mb-3"
            >
              <ExternalLink class="w-4 h-4" />
              <span>Ссылка на товар</span>
            </a>
            <p v-if="item.bookedBy && !item.anonymous && item.bookedByName" class="text-sm text-muted-foreground mb-3">
              Забронировал: {{ item.bookedByName }}
            </p>
            <div class="mt-4">
              <button
                v-if="item.bookedBy === auth.user?.id"
                @click="unbookItem(item.id)"
                class="w-full px-4 py-2 bg-destructive/10 text-destructive rounded-lg font-medium hover:bg-destructive/20 transition-colors flex items-center justify-center space-x-2"
              >
                <X class="w-4 h-4" />
                <span>Отменить бронь</span>
              </button>
              <button
                v-else-if="item.bookedBy"
                disabled
                class="w-full px-4 py-2 bg-muted text-muted-foreground rounded-lg font-medium cursor-not-allowed"
              >
                Уже забронировано
              </button>
              <button
                v-else
                @click="openBookingModal(item.id)"
                class="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
              >
                Забронировать
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="wishlist.anonymousBooking" class="mt-6 p-4 bg-accent rounded-lg">
        <p class="text-sm text-accent-foreground">
          🔒 Анонимное бронирование включено. Владелец не увидит, кто забронировал подарки.
        </p>
      </div>
    </div>

    <div v-if="showBookingModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-xl p-6 max-w-md w-full">
        <h2 class="text-xl font-bold text-foreground mb-4">Параметры бронирования</h2>
        <div class="space-y-3">
          <label class="flex items-start space-x-3 p-3 border border-border rounded-lg cursor-pointer hover:bg-accent transition-colors">
            <input type="radio" v-model="bookingAnonymous" :value="true" class="mt-1" />
            <div>
              <span class="font-medium text-foreground">Да, я хочу быть анонимным для всех</span>
              <p class="text-sm text-muted-foreground">Ваше имя не будет отображаться нигде.</p>
            </div>
          </label>
          <label class="flex items-start space-x-3 p-3 border border-border rounded-lg cursor-pointer hover:bg-accent transition-colors">
            <input type="radio" v-model="bookingAnonymous" :value="false" class="mt-1" />
            <div>
              <span class="font-medium text-foreground">Нет, я хочу, чтобы другие пользователи видели моё имя</span>
              <p class="text-sm text-muted-foreground">Ваше имя будет видно другим пользователям (кроме получателя, если он включил анонимность).</p>
            </div>
          </label>
        </div>
        <div class="flex space-x-3 mt-6">
          <button @click="showBookingModal = false" class="flex-1 px-4 py-2 border border-border rounded-lg font-medium text-foreground hover:bg-accent transition-colors">
            Отмена
          </button>
          <button @click="confirmBooking" class="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors">
            Подтвердить
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ middleware: 'auth' })
import { useRoute, useRouter } from '#app'
import { ArrowLeft, ExternalLink, Check, X } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useAppStore } from '@/stores/app'
import { toast } from 'vue-sonner'
import PriorityBadge from '@/components/PriorityBadge.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const appStore = useAppStore()

const userId = route.params.userId
const wishlistId = route.params.wishlistId

const wishlist = ref(null)
const ownerName = ref('')
const pending = ref(true)
const error = ref(null)

const showBookingModal = ref(false)
const bookingItemId = ref(null)
const bookingAnonymous = ref(true)

const totalItems = computed(() => wishlist.value?.items?.length ?? 0)
const bookedItems = computed(() => wishlist.value?.items?.filter(i => i.bookedBy).length ?? 0)
const progress = computed(() => totalItems.value ? Math.round((bookedItems.value / totalItems.value) * 100) : 0)

const sortedItems = computed(() => {
  if (!wishlist.value) return []
  const items = wishlist.value.items || []
  const priorityOrder = { high: 0, medium: 1, low: 2 }
  return [...items].sort((a, b) => {
    const aPriority = a.priority || 'medium'
    const bPriority = b.priority || 'medium'
    return priorityOrder[aPriority] - priorityOrder[bPriority]
  })
})

const formatDate = (date) => new Date(date).toLocaleDateString('ru-RU')

const fetchWishlist = async () => {
  pending.value = true
  error.value = null
  try {
    const data = await $fetch(`/api/wishlists/${wishlistId}`, {
      headers: auth.authHeader,
    })
    wishlist.value = {
      ...data,
      items: Array.isArray(data.items) ? data.items : []
    }
    ownerName.value = data.ownerName || 'Пользователь'
  } catch (err) {
    console.error(err)
    error.value = err.data || { message: 'Ошибка загрузки вишлиста' }
  } finally {
    pending.value = false
  }
}

const openBookingModal = (itemId) => {
  bookingItemId.value = itemId
  bookingAnonymous.value = wishlist.value?.anonymousBooking || true
  showBookingModal.value = true
}

const confirmBooking = async () => {
  if (!bookingItemId.value) return
  showBookingModal.value = false
  await bookItem(bookingItemId.value, bookingAnonymous.value)
}

const bookItem = async (itemId, anonymous) => {
  try {
    await $fetch(`/api/wishlists/${wishlistId}/items/${itemId}/book`, {
      method: 'POST',
      body: { anonymous },
      headers: auth.authHeader,
    })
    toast.success('Подарок забронирован!', {
      description: anonymous ? 'Вы забронировали анонимно' : 'Бронирование подтверждено',
    })
    await fetchWishlist()
  } catch (err) {
    toast.error(err.data?.message || 'Ошибка бронирования')
  }
}

const unbookItem = async (itemId) => {
  try {
    await $fetch(`/api/wishlists/${wishlistId}/items/${itemId}/unbook`, {
      method: 'DELETE',
      headers: auth.authHeader,
    })
    toast.success('Бронирование отменено')
    await fetchWishlist()
  } catch (err) {
    toast.error(err.data?.message || 'Ошибка отмены бронирования')
  }
}

onMounted(() => {
  fetchWishlist()
})
</script>