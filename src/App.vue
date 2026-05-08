<script setup>
import AppNav from './components/AppNav.vue'
</script>

<template>
  <div class="app-shell">
    <AppNav />
    <main class="page-container">
      <RouterView />
    </main>
  </div>
</template>
