<template>
  <ToastComponent
    :toasts="toasts"
    @remove-toast="removeToast"
    @pause-timer="pauseTimer"
    @resume-timer="resumeTimer"
  />

  <RouterView />
</template>

<script setup>
import { watch } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from '@/composables/useToast'
import { useTurnoNotificaciones } from '@/composables/turnero/useTurnoNotificaciones'
import { useEfectoNavidad } from '@/composables/useEfectoNavidad'
import { useAuthStore } from '@/stores/auth'
import ToastComponent from '@/components/ToastComponent.vue'

const router = useRouter()

const {
  toasts,
  removeToast,
  pauseTimer,
  resumeTimer
} = useToast()

const authStore = useAuthStore()
useEfectoNavidad()
const {
  iniciarPolling,
  detenerPolling
} = useTurnoNotificaciones()

watch(
  () => authStore.token,
  (token) => {
    if (token) {
      iniciarPolling()
    } else {
      detenerPolling()
    }
  },
  { immediate: true }
)
</script>
