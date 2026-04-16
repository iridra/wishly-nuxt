<template>
  <div class="min-h-screen bg-gradient-to-b from-blue-50 to-white">
    <div class="px-4 py-6 max-w-7xl mx-auto flex justify-between items-center">
      <div class="flex items-center space-x-2">
        <Gift class="w-8 h-8 text-primary" />
        <span class="text-2xl font-bold text-foreground">Wishly</span>
      </div>
      <div class="flex items-center space-x-4">
        <NuxtLink
          to="/login"
          class="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          Вход
        </NuxtLink>
        <NuxtLink
          to="/register"
          class="px-6 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90"
        >
          Регистрация
        </NuxtLink>
      </div>
    </div>
    <section class="max-w-7xl mx-auto px-4 py-20 text-center">
      <h1 class="text-5xl md:text-6xl font-bold text-foreground mb-6">
        Дарите правильные подарки
      </h1>
      <p class="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
        Wishly помогает создавать вишлисты, делиться желаниями с друзьями и избежать стресса при выборе подарков
      </p>
      <NuxtLink
        to="/register"
        class="inline-block px-8 py-4 bg-primary text-primary-foreground rounded-lg text-lg font-medium hover:bg-primary/90"
      >
        Начать бесплатно
      </NuxtLink>
    </section>
    <section class="max-w-7xl mx-auto px-4 py-20">
      <h2 class="text-3xl md:text-4xl font-bold text-center text-foreground mb-12">
        Решаем главные проблемы подарков
      </h2>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <div
          v-for="(feature, idx) in features"
          :key="idx"
          class="bg-white p-6 rounded-xl border border-border hover:shadow-lg transition-shadow"
        >
          <div class="w-12 h-12 bg-accent rounded-lg flex items-center justify-center mb-4">
            <component :is="feature.icon" class="w-6 h-6 text-accent-foreground" />
          </div>
          <h3 class="text-xl font-semibold text-foreground mb-2">{{ feature.title }}</h3>
          <p class="text-muted-foreground">{{ feature.description }}</p>
        </div>
      </div>
    </section>
    <section class="max-w-7xl mx-auto px-4 py-20 text-center">
      <h2 class="text-3xl md:text-4xl font-bold text-foreground mb-6">Готовы начать?</h2>
      <p class="text-xl text-muted-foreground mb-8">Создайте свой первый вишлист за несколько минут</p>
      <NuxtLink
        to="/register"
        class="inline-block px-8 py-4 bg-primary text-primary-foreground rounded-lg text-lg font-medium hover:bg-primary/90"
      >
        Зарегистрироваться
      </NuxtLink>
    </section>
    <footer class="border-t border-border mt-20">
      <div class="max-w-7xl mx-auto px-4 py-8 text-center text-muted-foreground">
        <p>&copy; 2026 Wishly. Все права защищены.</p>
      </div>
    </footer>
  </div>
</template>
<script setup>
import { Gift, Users, Lock, Bell, Calendar, Sparkles } from 'lucide-vue-next'
const features = [
  { icon: Gift, title: 'Никаких нежелательных подарков', description: 'Создавайте вишлисты с точными описаниями и ссылками на желаемые подарки' },
  { icon: Users, title: 'Избегайте дублирования', description: 'Система бронирования не даст друзьям купить одинаковые подарки' },
  { icon: Lock, title: 'Анонимное бронирование', description: 'Дарители могут забронировать подарок анонимно - владелец списка не узнает, кто что дарит' },
  { icon: Bell, title: 'Не теряйте идеи', description: 'Сохраняйте все пожелания в одном месте и получайте напоминания о важных датах' },
  { icon: Calendar, title: 'Календарь событий', description: 'Автоматическая синхронизация дней рождений друзей и добавление своих событий' },
  { icon: Sparkles, title: 'Меньше стресса при выборе', description: 'Легко находите подарки для друзей, просматривая их вишлисты' },
]
</script>