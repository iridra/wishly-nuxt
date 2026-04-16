<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
<script setup>
const auth = useAuthStore()
await auth.fetchUser()
</script>