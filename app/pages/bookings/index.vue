<template>
  <div>
    <h1 class="text-3xl font-bold text-foreground mb-6">Мои бронирования</h1>
    <div v-if="app.bookings.length === 0" class="bg-white rounded-xl border border-border p-12 text-center">
      <Gift class="w-16 h-16 text-muted-foreground mx-auto mb-4" />
      <h2 class="text-xl font-semibold mb-2">Нет бронирований</h2>
      <p class="text-muted-foreground">Вы еще не забронировали ни одного подарка</p>
    </div>
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="booking in app.bookings" :key="booking.id" class="bg-white rounded-xl border border-border overflow-hidden hover:shadow-lg">
        <div v-if="booking.itemImage" class="h-48 bg-muted">
          <img :src="booking.itemImage" :alt="booking.itemName" class="w-full h-full object-cover" />
        </div>
        <div class="p-4">
          <h3 class="text-lg font-semibold mb-2">{{ booking.itemName }}</h3>
          <p class="text-sm text-muted-foreground mb-2">Вишлист: {{ booking.wishlistName }}</p>
          <p class="text-sm text-muted-foreground mb-4">Владелец: {{ booking.ownerName || 'Загрузка...' }}</p>
          <div v-if="booking.anonymous" class="mb-4 px-3 py-2 bg-accent rounded-lg text-sm">Анонимное бронирование</div>
          <button @click="unbook(booking.id)" class="w-full px-4 py-2 bg-destructive/10 text-destructive rounded-lg">Отменить бронь</button>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
definePageMeta({ middleware: 'auth' })
import { Gift } from 'lucide-vue-next'
import { useAppStore } from '@/stores/app'
import { toast } from 'vue-sonner'
const app = useAppStore()
const unbook = async (id) => {
  if (confirm('Отменить бронирование?')) {
    await app.unbookItem(id)
    toast.success('Бронирование отменено')
  }
}
onMounted(() => {
  app.fetchBookings()
})
</script>