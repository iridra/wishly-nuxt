<template>
  <div>
    <h1 class="text-3xl font-bold text-foreground mb-6">Конструктор открыток</h1>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="bg-white rounded-xl border border-border p-6">
        <h2 class="text-xl font-semibold text-foreground mb-4">Настройки</h2>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Основной текст</label>
            <input
              v-model="text"
              type="text"
              class="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-input-background"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Подпись</label>
            <div class="flex space-x-2">
              <input
                v-model="subtext"
                type="text"
                class="flex-1 px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-input-background"
              />
              <button
                @click="randomizeSignature"
                class="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/90 transition-colors flex items-center space-x-1"
                title="Случайная подпись"
              >
                <Shuffle class="w-4 h-4" />
              </button>
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Цвет фона</label>
            <input
              type="color"
              v-model="bgColor"
              class="w-full h-10 border border-border rounded-lg cursor-pointer"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Цвет текста</label>
            <input
              type="color"
              v-model="textColor"
              class="w-full h-10 border border-border rounded-lg cursor-pointer"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Размер шрифта: {{ fontSize }}px</label>
            <input
              type="range"
              min="20"
              max="60"
              v-model="fontSize"
              class="w-full"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-2">Шаблоны</label>
            <div class="grid grid-cols-2 gap-2">
              <button
                v-for="template in templates"
                :key="template.name"
                @click="applyTemplate(template)"
                class="px-4 py-2 rounded-lg font-medium transition-colors"
                :style="{ backgroundColor: template.bg, color: template.text }"
              >
                {{ template.name }}
              </button>
            </div>
          </div>
          <div class="pt-4 border-t border-border">
            <label class="block text-sm font-medium text-foreground mb-2">Фоновое изображение (URL)</label>
            <input
              v-model="bgImage"
              type="url"
              placeholder="https://example.com/background.jpg"
              class="w-full px-4 py-2 border border-border rounded-lg"
            />
            <p class="text-xs text-muted-foreground mt-1">Если указано, перекрывает цвет фона</p>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-xl border border-border p-6">
        <h2 class="text-xl font-semibold text-foreground mb-4">Предпросмотр</h2>
        <div
          ref="cardRef"
          class="aspect-video rounded-lg flex flex-col items-center justify-center p-8 text-center transition-all"
          :style="cardStyle"
        >
          <h1
            class="font-bold mb-4"
            :style="{
              color: textColor,
              fontSize: `${fontSize}px`,
            }"
          >
            {{ text }}
          </h1>
          <p
            class="text-lg"
            :style="{
              color: textColor,
              fontSize: `${fontSize / 2}px`,
            }"
          >
            {{ subtext }}
          </p>
        </div>
        <button
          @click="downloadCard"
          :disabled="downloading"
          class="w-full mt-6 px-4 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
        >
          <Download class="w-5 h-5" />
          <span>{{ downloading ? 'Сохранение...' : 'Скачать открытку' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
<script setup>
definePageMeta({ middleware: 'auth' })
import { ref, computed } from 'vue'
import { Download, Shuffle } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import html2canvas from 'html2canvas'
const text = ref('С Днем Рождения!')
const subtext = ref('Желаю всего самого лучшего!')
const bgColor = ref('#dbeafe')
const textColor = ref('#1e40af')
const fontSize = ref(32)
const bgImage = ref('')
const downloading = ref(false)
const templates = [
  { name: 'Голубая', bg: '#dbeafe', text: '#1e40af' },
  { name: 'Розовая', bg: '#fce7f3', text: '#be185d' },
  { name: 'Зеленая', bg: '#dcfce7', text: '#15803d' },
  { name: 'Фиолетовая', bg: '#f3e8ff', text: '#7c3aed' },
]
const cardStyle = computed(() => {
  if (bgImage.value) {
    return {
      backgroundImage: `url(${bgImage.value})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    }
  }
  return { backgroundColor: bgColor.value }
})
const signatureTemplates = [
  'С любовью и теплыми пожеланиями!',
  'Пусть сбудутся все мечты!',
  'Желаю счастья и радости!',
  'Всех благ и процветания!',
  'Пусть каждый день приносит радость!',
  'С наилучшими пожеланиями!',
  'Пусть удача всегда сопутствует!',
  'Желаю исполнения желаний!',
  'Будь счастлив(а) всегда!',
  'Пусть мечты станут реальностью!',
  'Желаю ярких моментов и улыбок!',
  'Пусть жизнь дарит только лучшее!',
]
const randomizeSignature = () => {
  const randomIndex = Math.floor(Math.random() * signatureTemplates.length)
  subtext.value = signatureTemplates[randomIndex]
  toast.success('Подпись обновлена!')
}
const applyTemplate = (template) => {
  bgColor.value = template.bg
  textColor.value = template.text
  bgImage.value = ''
}
const cardRef = ref(null)
const downloadCard = async () => {
  if (!cardRef.value) return
  downloading.value = true
  try {
    const canvas = await html2canvas(cardRef.value, {
      scale: 2,
      backgroundColor: null,
      useCORS: true,
    })
    const link = document.createElement('a')
    link.download = 'wishly-card.png'
    link.href = canvas.toDataURL()
    link.click()
    toast.success('Открытка сохранена!')
  } catch (error) {
    console.error(error)
    toast.error('Ошибка при сохранении открытки')
  } finally {
    downloading.value = false
  }
}
</script>