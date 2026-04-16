<template>
  <div class="max-w-5xl mx-auto">
    <h1 class="text-3xl font-bold text-foreground mb-6">Профиль</h1>
    <div class="bg-white rounded-xl border border-border overflow-hidden">
      <div class="flex border-b border-border overflow-x-auto">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          @click="activeTab = tab.key"
          class="px-6 py-4 font-medium transition-colors whitespace-nowrap"
          :class="activeTab === tab.key ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'"
        >
          <component :is="tab.icon" class="w-4 h-4 inline mr-2" />
          {{ tab.label }}
        </button>
      </div>
      <div class="p-6">
        <div v-if="activeTab === 'profile'" class="space-y-6">
          <div class="flex flex-col items-center">
            <div class="relative mb-4">
              <div class="w-32 h-32 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                <img v-if="avatarPreview" :src="avatarPreview" alt="Avatar" class="w-full h-full object-cover" />
                <User v-else class="w-16 h-16 text-primary" />
              </div>
              <button
                @click="triggerAvatarUpload"
                class="absolute bottom-0 right-0 p-2 bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition-colors"
              >
                <Camera class="w-4 h-4" />
              </button>
              <input type="file" ref="avatarInput" accept="image/*" class="hidden" @change="handleAvatarUpload" />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Имя</label>
            <input v-model="profileForm.name" class="w-full px-4 py-2 border border-border rounded-lg" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Email</label>
            <div class="flex items-center space-x-2 px-4 py-2 border border-border rounded-lg bg-muted text-muted-foreground">
              <Mail class="w-4 h-4" />
              <span>{{ auth.user?.email }}</span>
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">День рождения</label>
            <div class="flex items-center space-x-2">
              <Calendar class="w-4 h-4 text-muted-foreground" />
              <input type="date" v-model="profileForm.birthday" class="flex-1 px-4 py-2 border border-border rounded-lg" />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">URL аватара</label>
            <input v-model="profileForm.avatar" type="url" placeholder="https://example.com/avatar.jpg" class="w-full px-4 py-2 border border-border rounded-lg" />
          </div>
          <button @click="saveProfile" class="w-full px-4 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 flex items-center justify-center space-x-2">
            <Save class="w-4 h-4" />
            <span>Сохранить изменения</span>
          </button>
        </div>
        <div v-if="activeTab === 'questionnaire'" class="space-y-6">
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Интересы и хобби</label>
            <div class="flex flex-wrap gap-2 mb-2">
              <span v-for="(interest, idx) in questionnaire.interests" :key="idx" class="px-3 py-1 bg-accent text-accent-foreground rounded-full text-sm flex items-center space-x-1">
                <span>{{ interest }}</span>
                <button @click="removeInterest(idx)" class="hover:text-destructive">×</button>
              </span>
            </div>
            <input type="text" @keyup.enter="addInterest" placeholder="Добавить интерес (Enter для добавления)" class="w-full px-4 py-2 border border-border rounded-lg" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Размеры</label>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="text-xs text-muted-foreground mb-1 block">Одежда</label>
                <input v-model="questionnaire.sizes.clothing" placeholder="S, M, L..." class="w-full px-4 py-2 border border-border rounded-lg" />
              </div>
              <div>
                <label class="text-xs text-muted-foreground mb-1 block">Обувь</label>
                <input v-model="questionnaire.sizes.shoes" placeholder="42" class="w-full px-4 py-2 border border-border rounded-lg" />
              </div>
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Любимые цвета</label>
            <div class="flex flex-wrap gap-2 mb-2">
              <span v-for="(color, idx) in questionnaire.favoriteColors" :key="idx" class="px-3 py-1 bg-accent text-accent-foreground rounded-full text-sm flex items-center space-x-1">
                <span>{{ color }}</span>
                <button @click="removeColor(idx)" class="hover:text-destructive">×</button>
              </span>
            </div>
            <input type="text" @keyup.enter="addColor" placeholder="Добавить цвет (Enter для добавления)" class="w-full px-4 py-2 border border-border rounded-lg" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Аллергии</label>
            <div class="flex flex-wrap gap-2 mb-2">
              <span v-for="(allergy, idx) in questionnaire.allergies" :key="idx" class="px-3 py-1 bg-destructive/10 text-destructive rounded-full text-sm flex items-center space-x-1">
                <span>{{ allergy }}</span>
                <button @click="removeAllergy(idx)" class="hover:text-destructive-foreground">×</button>
              </span>
            </div>
            <input type="text" @keyup.enter="addAllergy" placeholder="Добавить аллергию (Enter для добавления)" class="w-full px-4 py-2 border border-border rounded-lg" />
          </div>
          <button @click="saveQuestionnaire" class="w-full px-4 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 flex items-center justify-center space-x-2">
            <Save class="w-4 h-4" />
            <span>Сохранить анкету</span>
          </button>
        </div>
        <div v-if="activeTab === 'settings'" class="space-y-6">
          <div>
            <h3 class="text-lg font-semibold text-foreground mb-4 flex items-center space-x-2">
              <Bell class="w-5 h-5" />
              <span>Уведомления</span>
            </h3>
            <div class="space-y-3">
              <label class="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-accent transition-colors cursor-pointer">
                <span class="text-sm text-foreground">Бронирования подарков</span>
                <input type="checkbox" v-model="settings.notifications.bookings" class="w-4 h-4 text-primary border-border rounded" />
              </label>
              <label class="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-accent transition-colors cursor-pointer">
                <span class="text-sm text-foreground">Запросы в друзья</span>
                <input type="checkbox" v-model="settings.notifications.friendRequests" class="w-4 h-4 text-primary border-border rounded" />
              </label>
              <label class="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-accent transition-colors cursor-pointer">
                <span class="text-sm text-foreground">Напоминания о событиях</span>
                <input type="checkbox" v-model="settings.notifications.events" class="w-4 h-4 text-primary border-border rounded" />
              </label>
            </div>
          </div>
          <div>
            <h3 class="text-lg font-semibold text-foreground mb-4 flex items-center space-x-2">
              <Lock class="w-5 h-5" />
              <span>Приватность</span>
            </h3>
            <div class="space-y-3">
              <div>
                <label class="block text-sm font-medium text-foreground mb-2">Видимость профиля</label>
                <div class="grid grid-cols-3 gap-2">
                  <button
                    v-for="visibility in ['public', 'friends', 'private']"
                    :key="visibility"
                    @click="settings.privacy.profileVisibility = visibility"
                    class="px-3 py-2 rounded-lg font-medium transition-colors text-sm"
                    :class="settings.privacy.profileVisibility === visibility ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-accent'"
                  >
                    {{ visibility === 'public' ? 'Публичный' : visibility === 'friends' ? 'Друзья' : 'Приватный' }}
                  </button>
                </div>
              </div>
              <label class="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-accent transition-colors cursor-pointer">
                <span class="text-sm text-foreground">Показывать день рождения</span>
                <input type="checkbox" v-model="settings.privacy.showBirthday" class="w-4 h-4 text-primary border-border rounded" />
              </label>
            </div>
          </div>
          <button @click="saveSettings" class="w-full px-4 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 flex items-center justify-center space-x-2">
            <Save class="w-4 h-4" />
            <span>Сохранить настройки</span>
          </button>
        </div>
        <div v-if="activeTab === 'stats'" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200">
              <div class="flex items-center justify-between mb-2">
                <h4 class="text-sm font-medium text-blue-900">Создано списков</h4>
                <div class="p-2 bg-blue-500 rounded-lg"><BarChart3 class="w-4 h-4 text-white" /></div>
              </div>
              <p class="text-3xl font-bold text-blue-900">{{ stats.totalWishlists }}</p>
            </div>
            <div class="p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border border-purple-200">
              <div class="flex items-center justify-between mb-2">
                <h4 class="text-sm font-medium text-purple-900">Желаний создано</h4>
                <div class="p-2 bg-purple-500 rounded-lg"><BarChart3 class="w-4 h-4 text-white" /></div>
              </div>
              <p class="text-3xl font-bold text-purple-900">{{ stats.totalItems }}</p>
            </div>
            <div class="p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-xl border border-green-200">
              <div class="flex items-center justify-between mb-2">
                <h4 class="text-sm font-medium text-green-900">Желаний забронировано</h4>
                <div class="p-2 bg-green-500 rounded-lg"><BarChart3 class="w-4 h-4 text-white" /></div>
              </div>
              <p class="text-3xl font-bold text-green-900">{{ stats.totalBooked }}</p>
            </div>
            <div class="p-6 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl border border-orange-200">
              <div class="flex items-center justify-between mb-2">
                <h4 class="text-sm font-medium text-orange-900">Первый список создан</h4>
                <div class="p-2 bg-orange-500 rounded-lg"><Calendar class="w-4 h-4 text-white" /></div>
              </div>
              <p class="text-lg font-bold text-orange-900">{{ stats.firstListDate || 'Нет списков' }}</p>
            </div>
          </div>
          <div class="p-4 bg-accent rounded-lg">
            <p class="text-sm text-accent-foreground">💡 Ваша активность помогает друзьям лучше узнать вас и выбрать подходящие подарки</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ middleware: 'auth' })
import { ref, reactive, onMounted } from 'vue'
import { User, Mail, Calendar, Settings as SettingsIcon, BarChart3, Camera, Bell, Lock, Save } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useAppStore } from '@/stores/app'
import { toast } from 'vue-sonner'

const auth = useAuthStore()
const appStore = useAppStore()

const tabs = [
  { key: 'profile', label: 'Основная информация', icon: User },
  { key: 'questionnaire', label: 'Анкета предпочтений', icon: SettingsIcon },
  { key: 'settings', label: 'Настройки', icon: SettingsIcon },
  { key: 'stats', label: 'Активность', icon: BarChart3 },
]

const activeTab = ref('profile')

const profileForm = reactive({
  name: auth.user?.name || '',
  birthday: auth.user?.birthday || '',
  avatar: auth.user?.avatar || '',
})

const avatarPreview = ref(profileForm.avatar)
const avatarInput = ref(null)

const triggerAvatarUpload = () => avatarInput.value?.click()

const handleAvatarUpload = (event) => {
  const file = event.target.files?.[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      avatarPreview.value = e.target?.result
      profileForm.avatar = e.target?.result
    }
    reader.readAsDataURL(file)
  }
}

const questionnaire = reactive({
  interests: auth.user?.preferences?.interests || [],
  sizes: auth.user?.preferences?.sizes || { clothing: '', shoes: '' },
  favoriteColors: auth.user?.preferences?.favoriteColors || [],
  allergies: auth.user?.preferences?.allergies || [],
})

const addInterest = (e) => {
  const val = e.target.value.trim()
  if (val) {
    questionnaire.interests.push(val)
    e.target.value = ''
  }
}
const removeInterest = (idx) => questionnaire.interests.splice(idx, 1)

const addColor = (e) => {
  const val = e.target.value.trim()
  if (val) {
    questionnaire.favoriteColors.push(val)
    e.target.value = ''
  }
}
const removeColor = (idx) => questionnaire.favoriteColors.splice(idx, 1)

const addAllergy = (e) => {
  const val = e.target.value.trim()
  if (val) {
    questionnaire.allergies.push(val)
    e.target.value = ''
  }
}
const removeAllergy = (idx) => questionnaire.allergies.splice(idx, 1)

const settings = reactive({
  notifications: { ...auth.user?.settings?.notifications },
  privacy: { ...auth.user?.settings?.privacy },
})

const stats = reactive({
  totalWishlists: 0,
  totalItems: 0,
  totalBooked: 0,
  firstListDate: null,
})

const updateStats = () => {
  stats.totalWishlists = appStore.wishlists.length

  stats.totalItems = appStore.wishlists.reduce((sum, wl) => {
    const items = wl.items || []
    return sum + items.length
  }, 0)

  stats.totalBooked = appStore.bookings.length

  let firstDate = null
  if (appStore.wishlists.length > 0) {
    const validTimestamps = appStore.wishlists
      .map(wl => wl.createdAt ? new Date(wl.createdAt).getTime() : null)
      .filter(t => t && !isNaN(t))
    if (validTimestamps.length) {
      firstDate = new Date(Math.min(...validTimestamps))
    }
  }
  if (firstDate) {
    const day = String(firstDate.getDate()).padStart(2, '0')
    const month = String(firstDate.getMonth() + 1).padStart(2, '0')
    const year = firstDate.getFullYear()
    stats.firstListDate = `${day}.${month}.${year}`
  } else {
    stats.firstListDate = 'Нет данных'
  }
}

const saveProfile = async () => {
  await auth.updateProfile({
    name: profileForm.name,
    birthday: profileForm.birthday,
    avatar: profileForm.avatar,
  })
  toast.success('Профиль обновлен!')
}

const saveQuestionnaire = async () => {
  await auth.updateProfile({
    preferences: {
      interests: questionnaire.interests,
      sizes: questionnaire.sizes,
      favoriteColors: questionnaire.favoriteColors,
      allergies: questionnaire.allergies,
    },
  })
  toast.success('Анкета сохранена!')
}

const saveSettings = async () => {
  await auth.updateProfile({
    settings: {
      notifications: settings.notifications,
      privacy: settings.privacy,
    },
  })
  toast.success('Настройки сохранены!')
}

onMounted(async () => {
  await appStore.fetchWishlists()
  await appStore.fetchBookings()
  updateStats()
})
</script>