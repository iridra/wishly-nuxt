<template>
  <div>
    <button @click="router.back()" class="flex items-center space-x-2 text-muted-foreground hover:text-foreground mb-6">
      <ArrowLeft class="w-4 h-4" />
      <span>Вернуться к друзьям</span>
    </button>

    <div class="bg-white rounded-xl border overflow-hidden mb-6">
      <div class="h-32 bg-gradient-to-r from-blue-400 to-blue-600"></div>
      <div class="px-6 pb-6">
        <div class="flex flex-col md:flex-row md:items-end md:justify-between -mt-16 mb-4">
          <div class="flex items-end space-x-4">
            <div class="w-32 h-32 rounded-full border-4 border-white bg-white overflow-hidden flex items-center justify-center">
              <div v-if="userData?.avatar" class="w-full h-full bg-cover" :style="{ backgroundImage: `url(${userData.avatar})` }"></div>
              <User v-else class="w-16 h-16 text-primary" />
            </div>
            <div>
              <h1 class="text-3xl font-bold">{{ userData?.name }}</h1>
              <p class="text-muted-foreground">{{ userData?.email }}</p>
            </div>
          </div>
          <div class="flex items-center space-x-2 mt-4 md:mt-0">
            <button
              v-if="auth.user?.id !== userId"
              @click="handleFriendAction"
              :class="friend ? 'border-2 border-destructive text-destructive hover:bg-destructive/10' : 'bg-primary text-white hover:bg-primary/90'"
              class="px-6 py-3 rounded-lg font-medium flex items-center space-x-2"
            >
              <UserMinus v-if="friend" class="w-5 h-5" />
              <UserPlus v-else class="w-5 h-5" />
              <span>{{ friend ? (friend.status === 'pending' ? 'Отменить запрос' : 'Удалить из друзей') : 'Добавить в друзья' }}</span>
            </button>
          </div>
        </div>
        <div v-if="userData?.birthday && showBirthday" class="flex items-center space-x-2 text-muted-foreground">
          <Calendar class="w-4 h-4" />
          <span>День рождения: {{ formatDate(userData.birthday) }}</span>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl border border-border overflow-hidden mb-6">
      <div class="p-6">
        <h2 class="text-2xl font-bold mb-6">Анкета предпочтений</h2>

        <div class="space-y-6">
          <div>
            <h3 class="text-lg font-semibold mb-3">Интересы и хобби</h3>
            <div class="flex flex-wrap gap-2">
              <span v-for="interest in userData?.preferences?.interests || []" :key="interest" class="px-3 py-1 bg-accent text-accent-foreground rounded-full text-sm">
                {{ interest }}
              </span>
              <span v-if="!userData?.preferences?.interests?.length" class="text-muted-foreground">Не указано</span>
            </div>
          </div>

          <div>
            <h3 class="text-lg font-semibold mb-3">Размеры</h3>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <p class="text-sm text-muted-foreground mb-1">Одежда</p>
                <p class="font-medium">{{ userData?.preferences?.sizes?.clothing || '—' }}</p>
              </div>
              <div>
                <p class="text-sm text-muted-foreground mb-1">Обувь</p>
                <p class="font-medium">{{ userData?.preferences?.sizes?.shoes || '—' }}</p>
              </div>
            </div>
          </div>

          <div>
            <h3 class="text-lg font-semibold mb-3">Любимые цвета</h3>
            <div class="flex flex-wrap gap-2">
              <span v-for="color in userData?.preferences?.favoriteColors || []" :key="color" class="px-3 py-1 bg-accent text-accent-foreground rounded-full text-sm">
                {{ color }}
              </span>
              <span v-if="!userData?.preferences?.favoriteColors?.length" class="text-muted-foreground">Не указано</span>
            </div>
          </div>

          <div>
            <h3 class="text-lg font-semibold mb-3">Аллергии</h3>
            <div class="flex flex-wrap gap-2">
              <span v-for="allergy in userData?.preferences?.allergies || []" :key="allergy" class="px-3 py-1 bg-destructive/10 text-destructive rounded-full text-sm">
                {{ allergy }}
              </span>
              <span v-if="!userData?.preferences?.allergies?.length" class="text-muted-foreground">Не указано</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl border p-6">
      <h2 class="text-2xl font-bold mb-4">Вишлисты {{ userData?.name?.split(' ')[0] }}</h2>
      <div v-if="userWishlists.length === 0" class="text-center py-12 text-muted-foreground">
        {{ isFriend ? 'У этого пользователя пока нет доступных вишлистов' : 'Добавьте пользователя в друзья, чтобы увидеть его вишлисты' }}
      </div>
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="wishlist in userWishlists" :key="wishlist.id" class="bg-white rounded-xl border p-6">
          <h3 class="text-xl font-semibold mb-1">{{ wishlist.name }}</h3>
          <p v-if="wishlist.description" class="text-sm text-muted-foreground">{{ wishlist.description }}</p>
          <div class="flex items-center space-x-4 text-sm text-muted-foreground my-4">
            <div class="flex items-center space-x-1">
              <component :is="privacyIcon(wishlist.privacy)" class="w-4 h-4" />
              <span>{{ privacyLabel(wishlist.privacy) }}</span>
            </div>
            <div class="flex items-center space-x-1">
              <Gift class="w-4 h-4" />
              <span>{{ wishlist.items?.length || 0 }} желаний</span>
            </div>
          </div>
          <NuxtLink :to="`/user/${userId}/wishlist/${wishlist.id}`" class="block w-full px-4 py-2 bg-primary text-white text-center rounded-lg">
            Открыть вишлист
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ middleware: 'auth' })
import { useRoute, useRouter } from '#app'
import { ArrowLeft, User, Calendar, UserPlus, UserMinus, Gift, Globe, Lock, Users as UsersIcon } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useAppStore } from '@/stores/app'
import { toast } from 'vue-sonner'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const appStore = useAppStore()

const userId = route.params.userId
const userData = ref(null)
const userWishlists = ref([])

const friend = computed(() => appStore.friends.find(f => f.id === userId))
const isFriend = computed(() => friend.value?.status === 'accepted')
const showBirthday = computed(() => userData.value?.settings?.privacy?.showBirthday !== false)

const formatDate = (date) => new Date(date).toLocaleDateString('ru-RU')

const privacyIcon = (privacy) => ({ public: Globe, friends: UsersIcon, private: Lock })[privacy]
const privacyLabel = (privacy) => ({ public: 'Публичный', friends: 'Для друзей', private: 'Приватный' })[privacy]

const handleFriendAction = () => {
  if (friend.value) {
    appStore.removeFriend(userId)
    toast.success(friend.value.status === 'pending' ? 'Запрос отменен' : 'Удален из друзей')
  } else {
    appStore.addFriend(userData.value.email)
    toast.success('Запрос в друзья отправлен')
  }
}

onMounted(async () => {
  try {
    userData.value = await $fetch(`/api/users/${userId}`, {
      headers: auth.authHeader,
    })

    userWishlists.value = await $fetch(`/api/users/${userId}/wishlists`, {
      headers: auth.authHeader,
    })

    appStore.fetchFriends()
  } catch (err) {
    console.error(err)
    toast.error('Не удалось загрузить профиль пользователя')
  }
})
</script>