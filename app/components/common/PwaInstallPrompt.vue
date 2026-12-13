<script setup lang="ts">
const {
  showBanner,
  showIosGuide,
  needRefresh,
  isIos,
  installApp,
  dismissBanner,
  applyUpdate
} = usePwaInstall()
</script>

<template>
  <!-- Subtle Update Available Pill -->
  <div
    v-if="needRefresh"
    class="fixed top-18 right-4 z-50 max-w-xs bg-[#141212] text-white border border-white/15 rounded-2xl px-4 py-3 flex items-center gap-3"
  >
    <UIcon name="i-lucide-sparkles" class="w-4 h-4 text-[#FE6233] shrink-0" />
    <div class="min-w-0 flex-1">
      <p class="text-xs font-semibold">Nueva versión lista</p>
      <p class="text-[11px] text-white/70">Actualiza para ver los últimos cambios.</p>
    </div>
    <button
      type="button"
      class="h-8 px-3 rounded-full bg-[#FE6233] text-white text-xs font-bold cursor-pointer shrink-0"
      @click="applyUpdate"
    >
      Actualizar
    </button>
  </div>

  <!-- Subtle Install App Banner (Android / Desktop / iOS) -->
  <div
    v-if="showBanner"
    class="max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-2"
  >
    <div class="nodus-card px-4 py-2.5 flex items-center justify-between gap-3">
      <div class="flex items-center gap-3 min-w-0">
        <img
          src="/pwa-192x192.png"
          alt="Sonda"
          class="w-9 h-9 rounded-xl shrink-0"
        >
        <div class="min-w-0">
          <p class="text-xs font-semibold text-[#111111] truncate">
            Instala Sonda en tu dispositivo
          </p>
          <p class="text-[11px] text-[#8C8C8C] truncate">
            {{ isIos ? 'Agrégala a tu pantalla de inicio para auditar offline.' : 'Acceso directo, pantalla completa y modo offline en piso.' }}
          </p>
        </div>
      </div>

      <div class="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          class="h-8 px-3.5 rounded-full bg-[#FE6233] hover:bg-[#E55025] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          @click="installApp"
        >
          <UIcon name="i-lucide-download" class="w-3.5 h-3.5" />
          <span>Instalar</span>
        </button>
        <button
          type="button"
          class="w-8 h-8 rounded-full hover:bg-[#F1F0F0] text-[#8C8C8C] flex items-center justify-center cursor-pointer"
          aria-label="Ocultar aviso de instalación"
          @click="dismissBanner"
        >
          <UIcon name="i-lucide-x" class="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  </div>

  <!-- iOS Safari 2-Step Install Modal -->
  <UModal
    v-model:open="showIosGuide"
    title="Instalar Sonda en iPhone / iPad"
    description="Sigue estos 2 pasos desde Safari para usarla como app nativa."
    :dismissible="false"
    :close="false"
    :ui="{ content: 'sm:max-w-sm rounded-3xl', footer: 'justify-end' }"
  >
    <template #body>
      <div class="space-y-3 text-xs">
        <div class="flex items-start gap-3 p-3 rounded-2xl bg-[#F7F5F5]">
          <span class="w-7 h-7 rounded-full bg-[#FE6233] text-white font-bold flex items-center justify-center shrink-0">
            1
          </span>
          <div>
            <p class="font-semibold text-[#111111]">Toca el botón Compartir</p>
            <p class="text-[#8C8C8C] mt-0.5">
              En la barra inferior de Safari, presiona el ícono de compartir (cuadro con flecha hacia arriba).
            </p>
          </div>
        </div>

        <div class="flex items-start gap-3 p-3 rounded-2xl bg-[#F7F5F5]">
          <span class="w-7 h-7 rounded-full bg-[#FE6233] text-white font-bold flex items-center justify-center shrink-0">
            2
          </span>
          <div>
            <p class="font-semibold text-[#111111]">Elige "Agregar a inicio"</p>
            <p class="text-[#8C8C8C] mt-0.5">
              Desliza hacia abajo y toca <strong>Agregar a pantalla de inicio</strong>, luego confirma en <strong>Agregar</strong>.
            </p>
          </div>
        </div>
      </div>
    </template>

    <template #footer>
      <UButton color="primary" class="font-bold !text-white" label="Entendido" @click="showIosGuide = false" />
    </template>
  </UModal>
</template>
