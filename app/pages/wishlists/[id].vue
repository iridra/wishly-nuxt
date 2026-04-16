<template>
  <div>
    
    <div class="flex justify-between items-center mb-6">
      <div>
        <h1 class="text-3xl font-bold text-foreground">
          {{ wishlist?.name || 'Вишлист' }}
        </h1>
        <p v-if="wishlist?.description" class="text-muted-foreground mt-1">
          {{ wishlist.description }}
        </p>
        <p v-if="wishlist?.event_date" class="text-sm text-muted-foreground mt-1">
          📅 Дата события: {{ formatDate(wishlist.event_date) }}
        </p>
      </div>
      <button
        v-if="isOwner"
        @click="openCreateModal"
        class="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 flex items-center space-x-2"
      >
        <Plus class="w-5 h-5" />
        <span>Добавить желание</span>
      </button>
    </div>
    
    <div v-if="totalItems > 0" class="mb-6 max-w-md">
      <div class="flex justify-between text-sm mb-2">
        <span class="text-muted-foreground">Забронировано</span>
        <span>{{ bookedItems }} из {{ totalItems }} ({{ progress }}%)</span>
      </div>
      <div class="w-full bg-muted rounded-full h-2">
        <div class="bg-primary h-2 rounded-full" :style="{ width: `${progress}%` }"></div>
      </div>
    </div>
    
    <div v-if="loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
    
    <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
      <p class="text-red-600">{{ error }}</p>
      <NuxtLink to="/wishlists" class="mt-4 inline-block px-4 py-2 bg-primary text-white rounded-lg">
        Вернуться к списку
      </NuxtLink>
    </div>
    
    <div v-else-if="!wishlist?.items?.length" class="bg-white rounded-xl border border-border p-12 text-center">
      <p class="text-muted-foreground">
        {{ isOwner ? 'В этом вишлисте пока нет желаний. Добавьте первое!' : 'В этом вишлисте пока нет желаний.' }}
      </p>
    </div>
    
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="item in wishlist.items"
        :key="item.id"
        class="bg-white rounded-xl border border-border overflow-hidden hover:shadow-lg transition-shadow"
      >
        <div v-if="item.image" class="h-48 bg-muted relative">
          <img :src="item.image" :alt="item.name" class="w-full h-full object-cover" />
          <div v-if="item.bookedBy" class="absolute top-2 right-2 px-3 py-1 bg-green-500 text-white rounded-full text-sm">
            Забронировано
          </div>
        </div>
        <div class="p-4">
          <div class="flex justify-between items-start">
            <h3 class="text-lg font-semibold">{{ item.name }}</h3>
            <div v-if="isOwner" class="flex space-x-1">
              <button @click="editItem(item)" class="text-muted-foreground hover:text-foreground">✏️</button>
              <button @click="deleteItem(item.id)" class="text-muted-foreground hover:text-red-600">🗑️</button>
            </div>
          </div>
          <PriorityBadge v-if="item.priority && item.priority !== 'medium'" :priority="item.priority" class="my-2" />
          <p v-if="item.description" class="text-sm text-muted-foreground mt-1">{{ item.description }}</p>
          <p v-if="item.price" class="text-xl font-bold text-primary mt-2">{{ item.price.toLocaleString('ru-RU') }} ₽</p>
          <a v-if="item.link" :href="item.link" target="_blank" class="text-sm text-blue-500 hover:underline">Ссылка</a>
        </div>
      </div>
    </div>
    
    <div v-if="showModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-xl p-6 max-w-md w-full">
        <h2 class="text-2xl font-bold mb-4">{{ editingItem ? 'Редактировать желание' : 'Новое желание' }}</h2>
        <div class="space-y-3">
          <input v-model="itemForm.name" placeholder="Название *" class="w-full px-4 py-2 border rounded" />
          <input v-model="itemForm.link" placeholder="Ссылка" class="w-full px-4 py-2 border rounded" />
          <input v-model="itemForm.price" type="number" placeholder="Цена" class="w-full px-4 py-2 border rounded" />
          <textarea v-model="itemForm.description" placeholder="Описание" class="w-full px-4 py-2 border rounded"></textarea>
          <input v-model="itemForm.image" placeholder="URL картинки" class="w-full px-4 py-2 border rounded" />
          <select v-model="itemForm.priority" class="w-full px-4 py-2 border rounded">
            <option value="high">Высокий</option>
            <option value="medium">Средний</option>
            <option value="low">Низкий</option>
          </select>
        </div>
        <div class="flex space-x-3 mt-6">
          <button @click="closeModal" class="flex-1 px-4 py-2 border rounded">Отмена</button>
          <button @click="saveItem" class="flex-1 px-4 py-2 bg-primary text-white rounded">Сохранить</button>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
definePageMeta({ middleware: 'auth' })
import { ref, reactive, computed, onMounted } from 'vue'
import { Plus } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { toast } from 'vue-sonner'
import PriorityBadge from '@/components/PriorityBadge.vue'
const route = useRoute()
const auth = useAuthStore()
const wishlistId = route.params.id
const wishlist = ref(null)
const loading = ref(true)
const error = ref(null)
const isOwner = computed(() => {
  if (!wishlist.value || !auth.user) return false
  const ownerId = wishlist.value.userId || wishlist.value.user_id
  return ownerId === auth.user.id
})

const totalItems = computed(() => wishlist.value?.items?.length ?? 0)
const bookedItems = computed(() => wishlist.value?.items?.filter(i => i.bookedBy).length ?? 0)
const progress = computed(() => totalItems.value ? Math.round((bookedItems.value / totalItems.value) * 100) : 0)
const formatDate = (date) => new Date(date).toLocaleDateString('ru-RU')
const fetchWishlist = async () => {
  loading.value = true
  error.value = null
  try {
    const data = await $fetch(`/api/wishlists/${wishlistId}`, {
      headers: auth.authHeader,
    })
    
    wishlist.value = {
      ...data,
      items: Array.isArray(data.items) ? data.items : []
    }
  } catch (err) {
    error.value = err.data?.message || 'Не удалось загрузить вишлист'
  } finally {
    loading.value = false
  }
}

const showModal = ref(false)
const editingItem = ref(null)
const itemForm = reactive({
  name: '',
  link: '',
  price: '',
  description: '',
  image: '',
  priority: 'medium',
})
const openCreateModal = () => {
  editingItem.value = null
  Object.assign(itemForm, { name: '', link: '', price: '', description: '', image: '', priority: 'medium' })
  showModal.value = true
}
const editItem = (item) => {
  editingItem.value = item
  itemForm.name = item.name
  itemForm.link = item.link || ''
  itemForm.price = item.price?.toString() || ''
  itemForm.description = item.description || ''
  itemForm.image = item.image || ''
  itemForm.priority = item.priority || 'medium'
  showModal.value = true
}
const closeModal = () => {
  showModal.value = false
  editingItem.value = null
}
const saveItem = async () => {
  if (!itemForm.name.trim()) {
    toast.error('Введите название')
    return
  }
  const data = {
    name: itemForm.name,
    link: itemForm.link || null,
    price: itemForm.price ? parseFloat(itemForm.price) : null,
    description: itemForm.description || null,
    image: itemForm.image || null,
    priority: itemForm.priority,
  }
  try {
    if (editingItem.value) {
      await $fetch(`/api/wishlists/${wishlistId}/items/${editingItem.value.id}`, {
        method: 'PUT',
        body: data,
        headers: auth.authHeader,
      })
      toast.success('Желание обновлено')
    } else {
      await $fetch(`/api/wishlists/${wishlistId}/items`, {
        method: 'POST',
        body: data,
        headers: auth.authHeader,
      })
      toast.success('Желание добавлено')
    }
    await fetchWishlist()
    closeModal()
  } catch (err) {
    toast.error(err.data?.message || 'Ошибка сохранения')
  }
}
const deleteItem = async (itemId) => {
  if (!confirm('Удалить желание?')) return
  try {
    await $fetch(`/api/wishlists/${wishlistId}/items/${itemId}`, {
      method: 'DELETE',
      headers: auth.authHeader,
    })
    toast.success('Желание удалено')
    await fetchWishlist()
  } catch (err) {
    toast.error(err.data?.message || 'Ошибка удаления')
  }
}
onMounted(() => {
  fetchWishlist()
})
</script>