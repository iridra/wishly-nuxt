<template>
  <div>
    <h1 class="text-3xl font-bold text-foreground mb-6">Тайный Санта</h1>

    <div class="bg-white rounded-xl border border-border p-6">
      <h2 class="text-xl font-semibold text-foreground mb-4">Участники</h2>

      <label class="flex items-center space-x-3 p-3 rounded-lg bg-accent mb-4 cursor-pointer">
        <input
          type="checkbox"
          v-model="includeSelf"
          class="w-5 h-5 text-primary border-border rounded focus:ring-primary"
        />
        <div class="flex-1">
          <p class="font-medium text-foreground">Я тоже участвую</p>
          <p class="text-sm text-muted-foreground">{{ auth.user?.name }} ({{ auth.user?.email }})</p>
        </div>
      </label>

      <div v-if="acceptedFriends.length === 0" class="text-center py-8 text-muted-foreground">
        У вас нет друзей для игры. Добавьте друзей в разделе "Друзья"
      </div>
      <div v-else class="space-y-2 mb-6">
        <label
          v-for="friend in acceptedFriends"
          :key="friend.id"
          class="flex items-center space-x-3 p-3 rounded-lg hover:bg-accent transition-colors cursor-pointer"
        >
          <input
            type="checkbox"
            :value="friend.id"
            v-model="selectedFriends"
            class="w-5 h-5 text-primary border-border rounded focus:ring-primary"
          />
          <div class="flex-1">
            <p class="font-medium text-foreground">{{ friend.name }}</p>
            <p class="text-sm text-muted-foreground">{{ friend.email }}</p>
          </div>
        </label>
      </div>

      <div class="p-4 bg-accent rounded-lg mb-4">
        <div class="flex items-center space-x-2 mb-2">
          <Users class="w-5 h-5 text-accent-foreground" />
          <span class="font-medium text-accent-foreground">
            Выбрано участников: {{ totalParticipants }}
          </span>
        </div>
        <p v-if="totalParticipants < 3" class="text-sm text-muted-foreground">
          Минимум 3 участника для игры
        </p>
      </div>

      <button
        @click="handleDraw"
        :disabled="totalParticipants < 3 || drawing"
        class="w-full px-4 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
      >
        <Shuffle class="w-5 h-5" />
        <span>{{ drawing ? 'Жеребьёвка...' : 'Провести жеребьёвку' }}</span>
      </button>
    </div>

    <div v-if="currentAssignment" class="mt-6 bg-white rounded-xl border border-border p-6">
      <h2 class="text-xl font-semibold text-foreground mb-4">Ваш подопечный</h2>
      <div class="p-6 bg-accent rounded-lg text-center">
        <p class="text-lg mb-2">Вы дарите подарок для</p>
        <p class="text-3xl font-bold text-primary">{{ currentAssignment.receiverName }}</p>
        <p class="text-sm text-muted-foreground mt-4">
          Сохраните в секрете!
        </p>
      </div>
    </div>

    <div v-if="allAssignments.length" class="mt-6 bg-white rounded-xl border border-border p-6">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-xl font-semibold text-foreground">Все назначения (только для организатора)</h2>
        <button
          @click="showAllAssignments = !showAllAssignments"
          class="text-sm text-primary hover:underline"
        >
          {{ showAllAssignments ? 'Скрыть' : 'Показать' }}
        </button>
      </div>
      <div v-if="showAllAssignments" class="space-y-2">
        <div
          v-for="(pair, idx) in allAssignments"
          :key="idx"
          class="flex items-center justify-between p-3 bg-muted rounded-lg"
        >
          <span class="font-medium">{{ pair.giverName }}</span>
          <span class="text-muted-foreground">→</span>
          <span class="font-medium text-primary">{{ pair.receiverName }}</span>
        </div>
      </div>
      <p v-else class="text-sm text-muted-foreground text-center py-4">
        Нажмите «Показать», чтобы увидеть все пары
      </p>
    </div>

    <div v-if="participantsList.length" class="mt-6 bg-white rounded-xl border border-border p-6">
      <h3 class="font-semibold text-foreground mb-3">Участники игры ({{ participantsList.length }})</h3>
      <div class="flex flex-wrap gap-2">
        <span v-for="p in participantsList" :key="p.id" class="px-3 py-1 bg-muted rounded-full text-sm">
          {{ p.name }}
        </span>
      </div>
    </div>

    <div class="mt-6 p-4 bg-accent rounded-lg">
      <h3 class="font-semibold text-accent-foreground mb-2">Как это работает?</h3>
      <ul class="text-sm text-accent-foreground space-y-1 list-disc list-inside">
        <li>Выберите участников из списка друзей (и себя при желании)</li>
        <li>Нажмите "Провести жеребьёвку" для случайного распределения</li>
        <li>Каждый участник получит уведомление с именем того, кому он дарит</li>
        <li>Минимум 3 участника для игры</li>
      </ul>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ middleware: 'auth' })
import { ref, computed, onMounted } from 'vue'
import { Shuffle, Users } from 'lucide-vue-next'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'
import { toast } from 'vue-sonner'
import confetti from 'canvas-confetti'

const appStore = useAppStore()
const auth = useAuthStore()

const acceptedFriends = computed(() => appStore.friends.filter(f => f.status === 'accepted'))
const selectedFriends = ref([])
const includeSelf = ref(true)
const drawing = ref(false)
const gameAssignments = ref(null)
const participantsList = ref([])
const showAllAssignments = ref(false)

const totalParticipants = computed(() => {
  let count = selectedFriends.value.length
  if (includeSelf.value) count++
  return count
})

const currentAssignment = computed(() => {
  if (!gameAssignments.value || !auth.user) return null
  const receiverId = gameAssignments.value[auth.user.id]
  if (!receiverId) return null
  const receiver = participantsList.value.find(p => p.id === receiverId)
  return {
    receiverId,
    receiverName: receiver?.name || 'Неизвестный участник'
  }
})

const allAssignments = computed(() => {
  if (!gameAssignments.value || !participantsList.value.length) return []
  const pairs = []
  for (const [giverId, receiverId] of Object.entries(gameAssignments.value)) {
    const giver = participantsList.value.find(p => p.id === giverId)
    const receiver = participantsList.value.find(p => p.id === receiverId)
    if (giver && receiver) {
      pairs.push({
        giverName: giver.name,
        receiverName: receiver.name
      })
    }
  }
  return pairs
})

const loadGame = async () => {
  const data = await appStore.fetchCurrentSecretSanta()
  if (data) {
    gameAssignments.value = data.assignments
    participantsList.value = data.participants || []
  }
}

const handleDraw = async () => {
  const participantIds = [...selectedFriends.value]
  if (includeSelf.value) {
    participantIds.push(auth.user.id)
  }

  if (participantIds.length < 3) {
    toast.error('Минимум 3 участника')
    return
  }

  drawing.value = true
  try {
    const result = await appStore.drawSecretSanta(participantIds)
    gameAssignments.value = result.assignments
    participantsList.value = result.participants

    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    })
    toast.success('Жеребьёвка проведена! Участники получили уведомления.')
    
    showAllAssignments.value = true
    
    await appStore.fetchNotifications()
  } catch (error) {
    toast.error(error.message || 'Ошибка при жеребьёвке')
  } finally {
    drawing.value = false
  }
}

onMounted(() => {
  appStore.fetchFriends()
  loadGame()
  appStore.fetchNotifications()
})
</script>