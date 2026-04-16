<template>
  <div>
    <h1 class="text-3xl font-bold text-foreground mb-6">Друзья</h1>
    <div class="bg-white rounded-xl border border-border p-6 mb-6">
      <h2 class="text-xl font-semibold mb-4">Добавить друга</h2>
      <div class="flex space-x-2">
        <input v-model="email" type="email" placeholder="Email друга" class="flex-1 px-4 py-2 border rounded-lg" @keyup.enter="handleAddFriend" />
        <button @click="handleAddFriend" class="px-6 py-2 bg-primary text-white rounded-lg flex items-center space-x-2">
          <UserPlus class="w-5 h-5" />
          <span>Добавить</span>
        </button>
      </div>
    </div>
    <div v-if="pendingRequests.length > 0" class="bg-white rounded-xl border border-border p-6 mb-6">
      <h2 class="text-xl font-semibold mb-4">Запросы в друзья</h2>
      <div class="space-y-3">
        <div v-for="friend in pendingRequests" :key="friend.id" class="flex items-center justify-between p-4 bg-accent rounded-lg">
          <div>
            <p class="font-medium">{{ friend.name }}</p>
            <p class="text-sm text-muted-foreground">{{ friend.email }}</p>
          </div>
          <div class="flex space-x-2">
            <button @click="acceptFriend(friend.id)" class="px-4 py-2 bg-primary text-white rounded-lg">Принять</button>
            <button @click="removeFriend(friend.id)" class="px-4 py-2 border rounded-lg text-destructive">Отклонить</button>
          </div>
        </div>
      </div>
    </div>
    <div class="bg-white rounded-xl border border-border p-6">
      <h2 class="text-xl font-semibold mb-4">Мои друзья ({{ acceptedFriends.length }})</h2>
      <div v-if="acceptedFriends.length === 0" class="text-center py-8 text-muted-foreground">У вас пока нет друзей</div>
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div v-for="friend in acceptedFriends" :key="friend.id" class="p-4 border rounded-lg hover:bg-accent">
          <div class="flex items-center space-x-3 mb-3">
            <div class="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center text-xl font-bold">
              {{ friend.name[0]?.toUpperCase() }}
            </div>
            <div>
              <p class="font-medium">{{ friend.name }}</p>
              <p class="text-sm text-muted-foreground">{{ friend.email }}</p>
            </div>
          </div>
          <p v-if="friend.birthday" class="text-sm text-muted-foreground mb-3">День рождения: {{ formatDate(friend.birthday) }}</p>
          <NuxtLink :to="`/profile/${friend.id}`" class="block w-full px-4 py-2 bg-primary text-white text-center rounded-lg">Посмотреть профиль</NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
definePageMeta({ middleware: 'auth' })
import { UserPlus } from 'lucide-vue-next'
import { useAppStore } from '@/stores/app'
import { toast } from 'vue-sonner'
const app = useAppStore()
const email = ref('')
const pendingRequests = computed(() => app.friends.filter(f => f.status === 'pending'))
const acceptedFriends = computed(() => app.friends.filter(f => f.status === 'accepted'))
const formatDate = (date) => new Date(date).toLocaleDateString('ru-RU')
const handleAddFriend = async () => {
  if (!email.value.trim()) {
    toast.error('Введите email')
    return
  }
  await app.addFriend(email.value)
  email.value = ''
  toast.success('Запрос в друзья отправлен')
}
const acceptFriend = (id) => {
  app.acceptFriend(id)
  toast.success('Запрос принят')
}
const removeFriend = (id) => {
  app.removeFriend(id)
  toast.success('Удален из друзей')
}
onMounted(() => {
  app.fetchFriends()
})
</script>