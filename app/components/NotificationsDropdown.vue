<template>
  <div class="relative">
    <button
      @click="toggleDropdown"
      class="relative p-2 text-muted-foreground hover:text-foreground transition-colors"
      ref="trigger"
    >
      <Bell class="w-5 h-5" />
      <span
        v-if="unreadCount > 0"
        class="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"
      ></span>
    </button>

    <Teleport to="body">
      <div
        v-if="isOpen"
        class="fixed bg-white rounded-lg shadow-lg border border-border z-[100] overflow-hidden"
        :style="{
          top: dropdownTop + 'px',
          left: dropdownLeft + 'px',
          width: '320px',
          maxHeight: '400px'
        }"
        ref="dropdown"
      >
        <div class="p-3 border-b border-border flex justify-between items-center">
          <h3 class="font-semibold text-foreground">Уведомления</h3>
          <button
            v-if="unreadCount > 0"
            @click="markAllRead"
            class="text-xs text-primary hover:underline"
          >
            Прочитать все
          </button>
        </div>
        <div class="overflow-y-auto" :style="{ maxHeight: '340px' }">
          <div v-if="sortedNotifications.length === 0" class="p-4 text-center text-muted-foreground text-sm">
            Нет уведомлений
          </div>
          <div
            v-for="notification in sortedNotifications"
            :key="notification.id"
            @click="handleNotificationClick(notification)"
            class="p-3 border-b border-border last:border-b-0 hover:bg-accent cursor-pointer transition-colors"
            :class="{ 'bg-blue-50': !notification.read }"
          >
            <div class="flex items-start space-x-3">
              <component :is="iconForType(notification.type)" class="w-5 h-5 mt-0.5 flex-shrink-0" :class="iconColor(notification.type)" />
              <div class="flex-1 min-w-0">
                <p class="text-sm text-foreground break-words" :class="{ 'font-medium': !notification.read }">
                  {{ notification.message }}
                </p>
                <p class="text-xs text-muted-foreground mt-1">
                  {{ formatTimeAgo(notification.createdAt) }}
                </p>
              </div>
              <button
                v-if="!notification.read"
                @click.stop="markRead(notification.id)"
                class="text-xs text-primary hover:underline flex-shrink-0"
              >
                Прочитано
              </button>
            </div>
          </div>
        </div>
        <div class="p-2 border-t border-border">
          <NuxtLink
            to="/notifications"
            class="block w-full text-center text-sm text-primary hover:underline py-1"
            @click="isOpen = false"
          >
            Все уведомления
          </NuxtLink>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Bell, Gift, UserPlus, Calendar } from 'lucide-vue-next'
import { formatDistanceToNow, isValid } from 'date-fns'
import { ru } from 'date-fns/locale'
import { useAppStore } from '@/stores/app'
import { toast } from 'vue-sonner'

const appStore = useAppStore()
const isOpen = ref(false)
const trigger = ref(null)
const dropdown = ref(null)
const dropdownTop = ref(0)
const dropdownLeft = ref(0)

const unreadCount = computed(() => appStore.notifications.filter(n => !n.read).length)

const sortedNotifications = computed(() => {
  return [...appStore.notifications].sort((a, b) => {
    if (a.read !== b.read) return a.read ? 1 : -1
    const dateA = new Date(a.createdAt)
    const dateB = new Date(b.createdAt)
    const timeA = isValid(dateA) ? dateA.getTime() : 0
    const timeB = isValid(dateB) ? dateB.getTime() : 0
    return timeB - timeA
  })
})

const formatTimeAgo = (dateStr) => {
  try {
    const date = new Date(dateStr)
    if (!isValid(date)) return 'недавно'
    return formatDistanceToNow(date, { locale: ru, addSuffix: true })
  } catch (e) {
    return 'недавно'
  }
}

const iconForType = (type) => {
  switch (type) {
    case 'booking': return Gift
    case 'friend_request': return UserPlus
    case 'event': return Calendar
    case 'secret_santa': return Gift
    default: return Bell
  }
}

const iconColor = (type) => {
  switch (type) {
    case 'booking': return 'text-green-600'
    case 'friend_request': return 'text-blue-600'
    case 'event': return 'text-purple-600'
    case 'secret_santa': return 'text-red-600'
    default: return 'text-muted-foreground'
  }
}

const calculatePosition = () => {
  if (!trigger.value) return
  
  const rect = trigger.value.getBoundingClientRect()
  const dropdownWidth = 320
  const dropdownHeight = 400
  
  let top = rect.bottom + 8
  if (top + dropdownHeight > window.innerHeight) {
    top = rect.top - dropdownHeight - 8
  }
  
  let left = rect.right - dropdownWidth
  if (left < 8) left = 8
  if (left + dropdownWidth > window.innerWidth - 8) {
    left = window.innerWidth - dropdownWidth - 8
  }
  
  dropdownTop.value = top
  dropdownLeft.value = left
}

const toggleDropdown = () => {
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    appStore.fetchNotifications()
    setTimeout(() => {
      calculatePosition()
    }, 0)
  }
}

const markRead = async (id) => {
  await appStore.markNotificationRead(id)
}

const markAllRead = async () => {
  for (const n of appStore.notifications) {
    if (!n.read) await appStore.markNotificationRead(n.id)
  }
}

const handleNotificationClick = (notification) => {
  if (!notification.read) markRead(notification.id)
  isOpen.value = false
  toast.info(notification.message)
}

const handleClickOutside = (event) => {
  if (
    trigger.value &&
    dropdown.value &&
    !trigger.value.contains(event.target) &&
    !dropdown.value.contains(event.target)
  ) {
    isOpen.value = false
  }
}

const handleResizeOrScroll = () => {
  if (isOpen.value) {
    calculatePosition()
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  window.addEventListener('resize', handleResizeOrScroll)
  window.addEventListener('scroll', handleResizeOrScroll, true)
  appStore.fetchNotifications()
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  window.removeEventListener('resize', handleResizeOrScroll)
  window.removeEventListener('scroll', handleResizeOrScroll, true)
})
</script>