<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-3xl font-bold text-foreground">Календарь событий</h1>
      <button
        @click="showModal = true"
        class="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors flex items-center space-x-2"
      >
        <Plus class="w-5 h-5" />
        <span>Добавить событие</span>
      </button>
    </div>

    <div class="bg-white rounded-xl border border-border p-6 mb-6">
      <div class="flex justify-between items-center mb-6">
        <button
          @click="currentMonth = subMonths(currentMonth, 1)"
          class="px-4 py-2 border border-border rounded-lg hover:bg-accent transition-colors"
        >
          ←
        </button>
        <h2 class="text-2xl font-bold text-foreground capitalize">
          {{ format(currentMonth, 'LLLL yyyy', { locale: ru }) }}
        </h2>
        <button
          @click="currentMonth = addMonths(currentMonth, 1)"
          class="px-4 py-2 border border-border rounded-lg hover:bg-accent transition-colors"
        >
          →
        </button>
      </div>

      <div class="grid grid-cols-7 gap-2">
        <div
          v-for="day in weekDays"
          :key="day"
          class="text-center font-semibold text-muted-foreground py-2"
        >
          {{ day }}
        </div>
        <div
          v-for="empty in emptyDays"
          :key="`empty-${empty}`"
          class="min-h-20 p-2 border border-border rounded-lg bg-muted"
        />
        <div
          v-for="day in daysInMonth"
          :key="day.toISOString()"
          class="min-h-20 p-2 border border-border rounded-lg transition-all"
          :class="{
            'bg-white': isSameMonth(day, currentMonth),
            'bg-muted': !isSameMonth(day, currentMonth),
            'ring-2 ring-primary': isSameDay(day, new Date()),
          }"
        >
          <div class="font-medium text-foreground mb-1">{{ format(day, 'd') }}</div>
          <div
            v-for="event in getEventsForDay(day)"
            :key="event.id"
            class="text-xs px-2 py-1 rounded mb-1 truncate"
            :class="event.type === 'birthday' ? 'bg-pink-100 text-pink-800' : 'bg-blue-100 text-blue-800'"
          >
            {{ event.title }}
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl border border-border p-6">
      <h2 class="text-xl font-semibold text-foreground mb-4">Ближайшие события</h2>
      <div class="space-y-3">
        <div
          v-for="event in upcomingEvents"
          :key="event.id"
          class="flex items-center justify-between p-4 bg-accent rounded-lg"
        >
          <div class="flex items-center space-x-3">
            <CalendarIcon class="w-5 h-5 text-primary" />
            <div>
              <p class="font-medium text-foreground">{{ event.title }}</p>
              <p class="text-sm text-muted-foreground">
                {{ format(new Date(event.date), 'dd MMMM yyyy', { locale: ru }) }}
              </p>
            </div>
          </div>
        </div>
        <div v-if="upcomingEvents.length === 0" class="text-center text-muted-foreground py-8">
          Нет предстоящих событий
        </div>
      </div>
    </div>

    <div v-if="showModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-xl p-6 max-w-md w-full">
        <h2 class="text-2xl font-bold text-foreground mb-4">Добавить событие</h2>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Название</label>
            <input
              v-model="newEventTitle"
              type="text"
              placeholder="Мероприятие"
              class="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-input-background"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Дата</label>
            <input
              v-model="newEventDate"
              type="date"
              class="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-input-background"
            />
          </div>
        </div>
        <div class="flex space-x-3 mt-6">
          <button
            @click="closeModal"
            class="flex-1 px-4 py-2 border border-border rounded-lg font-medium text-foreground hover:bg-accent transition-colors"
          >
            Отмена
          </button>
          <button
            @click="handleAddEvent"
            class="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
          >
            Добавить
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ middleware: 'auth' })

import { ref, computed, onMounted } from 'vue'
import { Plus, Calendar as CalendarIcon } from 'lucide-vue-next'
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
} from 'date-fns'
import { ru } from 'date-fns/locale'
import { toast } from 'vue-sonner'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

const currentMonth = ref(new Date())
const showModal = ref(false)
const newEventTitle = ref('')
const newEventDate = ref('')

const weekDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

const daysInMonth = computed(() => {
  const start = startOfMonth(currentMonth.value)
  const end = endOfMonth(currentMonth.value)
  return eachDayOfInterval({ start, end })
})

const emptyDays = computed(() => {
  const firstDay = daysInMonth.value[0]
  let startOffset = firstDay.getDay() - 1
  if (startOffset === -1) startOffset = 6
  return startOffset
})

const allEvents = computed(() => {
  const friendBirthdays = appStore.friends
    .filter(f => f.birthday)
    .map(f => ({
      id: `birthday-${f.id}`,
      title: `${f.name} - День рождения`,
      date: f.birthday,
      type: 'birthday',
    }))
  return [...appStore.events, ...friendBirthdays]
})

const getEventsForDay = (day) => {
  return allEvents.value.filter(event => isSameDay(new Date(event.date), day))
}

const upcomingEvents = computed(() => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return allEvents.value
    .filter(e => new Date(e.date) >= today)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5)
})

const handleAddEvent = async () => {
  if (!newEventTitle.value.trim() || !newEventDate.value) {
    toast.error('Заполните все поля')
    return
  }

  await appStore.addEvent({
    title: newEventTitle.value.trim(),
    date: newEventDate.value,
    type: 'custom',
  })

  closeModal()
  toast.success('Событие добавлено')
}

const closeModal = () => {
  showModal.value = false
  newEventTitle.value = ''
  newEventDate.value = ''
}

onMounted(() => {
  appStore.fetchEvents()
  appStore.fetchFriends()
})
</script>