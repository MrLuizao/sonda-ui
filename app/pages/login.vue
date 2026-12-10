<script setup lang="ts">
import { ROLE_META, getDefaultHomeForRole } from '~~/shared/utils/permissions'

definePageMeta({
  layout: 'auth'
})

const store = useAuditStore()
const router = useRouter()
const { signInWithFirebaseAuth } = useFirebaseSync()

const email = ref('')
const password = ref('sonda-demo-2026')
const showPassword = ref(false)
const activeTimeframe = ref<'1M' | '3M' | '6M' | 'YTD'>('3M')

const demoHighlights = [
  'Auditorías en piso con modo offline automático (PWA)',
  'Fotos del Antes y Después con sello anti-fraude',
  'Firma digital táctil del gerente en celular o tablet',
  'PDF de compromisos y listado completo para franquiciatarios',
  'Radar de reincidencias y tablero ejecutivo en tiempo real'
]

function enterAsUser(userId: string) {
  const user = store.loginAsUser(userId)
  if (!user) return
  router.push(getDefaultHomeForRole(user.role))
}

async function handleEmailSubmit() {
  const targetEmail = email.value || store.users[0]?.email || ''
  if (email.value && password.value) {
    await signInWithFirebaseAuth(targetEmail, password.value)
  }
  const user = store.loginWithEmail(targetEmail)
  router.push(getDefaultHomeForRole(user.role))
}

const previewMetrics = computed(() => {
  const map = {
    '1M': { score: '92.4', delta: '+2.8% vs mes ant.', path: 'M 8 56 C 48 52, 82 40, 128 34 C 174 28, 210 20, 260 14' },
    '3M': { score: '94.2', delta: '+6.1% último trimestre', path: 'M 8 62 C 56 54, 96 48, 144 30 C 188 18, 224 22, 260 10' },
    '6M': { score: '91.8', delta: '+11.4% semestral', path: 'M 8 66 C 52 60, 102 42, 150 38 C 194 34, 224 18, 260 12' },
    'YTD': { score: '93.5', delta: '+14.2% anual', path: 'M 8 68 C 58 58, 106 46, 154 28 C 196 16, 226 14, 260 8' }
  }
  return map[activeTimeframe.value]
})
</script>

<template>
  <div
    class="w-full max-w-[1160px] bg-white rounded-[28px] border border-[#E8E6E6] overflow-hidden grid grid-cols-1 lg:grid-cols-2 shadow-[0_18px_50px_rgba(17,17,17,0.06)]">
    <!-- Left Panel: Savexa-inspired Vibrant Coral Showcase adapted to Sonda -->
    <section
      class="relative bg-[#FE6233] text-white p-8 sm:p-10 lg:p-12 flex flex-col justify-between gap-8 overflow-hidden">
      <!-- Subtle warm ambient glow behind preview card -->
      <div
        class="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[420px] h-[420px] rounded-full opacity-35"
        style="background: radial-gradient(circle, #FFE11B 0%, rgba(254, 98, 51, 0) 70%);" />

      <!-- Top-Left Brand Mark (White Sonda + Fundere) -->
      <div class="relative z-10 flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect x="4" y="4" width="10.5" height="10.5" rx="4.5" fill="#FFFFFF" />
            <rect x="17.5" y="4" width="10.5" height="10.5" rx="4.5" fill="#FFFFFF" />
            <rect x="4" y="17.5" width="10.5" height="10.5" rx="4.5" fill="#FFFFFF" />
            <rect x="17.5" y="17.5" width="10.5" height="10.5" rx="4.5" fill="#FFFFFF" />
            <circle cx="16" cy="16" r="3.4" fill="#FE6233" />
          </svg>
          <div class="flex items-baseline gap-1.5">
            <span class="text-[22px] font-semibold tracking-tight text-white leading-none">Sonda</span>
            <span class="text-xs font-medium text-white/80">by Fundere</span>
          </div>
        </div>

        <span class="px-3 py-1 rounded-full bg-white/18 text-[11px] font-medium text-white backdrop-blur-xs">
          SaaS Multi-Sucursal
        </span>
      </div>

      <!-- Floating Product Proof Card + Overlapping Tooltip (Savexa signature) -->
      <div class="relative z-10 my-2 pb-6">
        <div class="bg-white text-[#111111] rounded-2xl p-5 shadow-[0_20px_40px_rgba(17,17,17,0.18)] space-y-4">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-semibold tracking-wider uppercase text-[#8C8C8C]">
              Índice de Salud · Red Activa
            </span>
            <UIcon name="i-lucide-more-vertical" class="w-4 h-4 text-[#8C8C8C]" />
          </div>

          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[34px] font-normal tracking-tight text-[#111111] leading-none tabular-nums">
                {{ previewMetrics.score }}<span class="text-lg text-[#8C8C8C] ml-0.5">%</span>
              </p>
              <p class="text-[11px] font-semibold text-[#2E7D12] mt-1.5 flex items-center gap-1">
                <span class="w-2 h-2 rounded-full bg-[#10B981]" />
                {{ previewMetrics.delta }}
              </p>
            </div>
            <span class="w-9 h-9 rounded-xl bg-[#111111] text-white flex items-center justify-center shrink-0">
              <UIcon name="i-lucide-plus" class="w-4 h-4" />
            </span>
          </div>

          <!-- Timeframe Pills -->
          <div class="flex items-center gap-1.5">
            <button v-for="tf in (['1M', '3M', '6M', 'YTD'] as const)" :key="tf" type="button"
              class="px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer"
              :class="activeTimeframe === tf ? 'bg-[#F1F0F0] text-[#111111] font-semibold' : 'text-[#8C8C8C] hover:text-[#111111]'"
              @click="activeTimeframe = tf">
              {{ tf }}
            </button>
          </div>

          <!-- Clean Sparkline -->
          <svg viewBox="0 0 268 74" class="w-full h-16 overflow-visible" aria-hidden="true">
            <defs>
              <linearGradient id="savexaSondaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#FE6233" stop-opacity="0.28" />
                <stop offset="100%" stop-color="#FE6233" stop-opacity="0" />
              </linearGradient>
            </defs>
            <path :d="`${previewMetrics.path} L 260 72 L 8 72 Z`" fill="url(#savexaSondaFill)" />
            <path :d="previewMetrics.path" fill="none" stroke="#111111" stroke-width="2.2" stroke-linecap="round" />
            <circle cx="260" cy="12" r="4" fill="#FE6233" stroke="#111111" stroke-width="2" />
          </svg>
        </div>

        <!-- Overlapping Floating Narrative Tooltip -->
        <div
          class="sm:absolute sm:-bottom-1 sm:right-3 mt-3 sm:mt-0 sm:max-w-[270px] bg-white text-[#111111] rounded-2xl px-4 py-3 shadow-[0_14px_30px_rgba(17,17,17,0.16)] border border-[#F1F0F0]">
          <p class="text-[11px] leading-relaxed text-[#555555]">
            <strong class="text-[#111111]">Sello Anti-Fraude activo.</strong> Cada foto del Antes y Después se certifica
            con fecha, hora y sucursal incluso sin internet.
          </p>
        </div>
      </div>

      <!-- Headline & Feature Checklist -->
      <div class="relative z-10 space-y-4">
        <h2 class="text-[26px] sm:text-[30px] font-medium tracking-tight leading-snug text-white">
          Audita, valida y eleva el estándar de cada sucursal en Sonda.
        </h2>

        <ul class="space-y-2.5">
          <li v-for="feat in demoHighlights" :key="feat" class="flex items-center gap-2.5 text-[13px] text-white/95">
            <span class="w-5 h-5 rounded-md bg-white/20 flex items-center justify-center shrink-0">
              <UIcon name="i-lucide-check" class="w-3.5 h-3.5 text-white" />
            </span>
            <span>{{ feat }}</span>
          </li>
        </ul>
      </div>
    </section>

    <!-- Right Panel: Clean White Form Side (Savexa SSO-first adapted to 5 RBAC Levels) -->
    <section class="bg-white p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-6">
      <div class="max-w-md w-full mx-auto space-y-6 my-auto">
        <div class="text-center space-y-1.5">
          <h1 class="text-[26px] sm:text-[30px] font-medium tracking-tight text-[#111111]">
            Accede a Sonda
          </h1>
          <!-- <p class="text-xs text-[#8C8C8C]">
            Workspace activo: <strong class="text-[#111111] font-medium">{{ store.organization.name }}</strong> · Elige un nivel para entrar
          </p> -->
        </div>

        <!-- Savexa-Style Left-Text / Right-Icon Quick Level Buttons (5 RBAC Levels) -->
        <div class="space-y-2.5">
          <button v-for="u in store.selectableUsers" :key="u.id" type="button"
            class="w-full h-12 px-4 rounded-xl border border-[#E5E3E3] hover:border-[#111111] hover:bg-[#FAF9F9] bg-white flex items-center justify-between gap-3 transition-all cursor-pointer group"
            @click="enterAsUser(u.id)">
            <div class="text-left min-w-0">
              <p class="text-[11px] font-semibold tracking-wider uppercase text-[#111111] truncate">
                {{ ROLE_META[u.role].shortLabel }}
              </p>
              <p class="text-[11px] text-[#8C8C8C] truncate leading-tight">
                {{ u.name }}
              </p>
            </div>

            <span
              class="px-2.5 py-1 rounded-full text-[10px] font-semibold shrink-0 flex items-center gap-1 transition-colors"
              :class="u.role === 'super_admin'
                ? 'bg-[#FE6233] text-white'
                : 'bg-[#F1F0F0] text-[#555555] group-hover:bg-[#111111] group-hover:text-white'">
              <span>Entrar</span>
              <UIcon name="i-lucide-arrow-right" class="w-3 h-3" />
            </span>
          </button>
        </div>

        <!-- Hairline Divider -->
        <div class="relative flex items-center py-1">
          <div class="flex-1 border-t border-[#ECEAEA]" />
          <span class="px-3 text-xs text-[#8C8C8C]">o con correo corporativo</span>
          <div class="flex-1 border-t border-[#ECEAEA]" />
        </div>

        <!-- Email / Password Form -->
        <form class="space-y-3" @submit.prevent="handleEmailSubmit">
          <div>
            <label for="login-email" class="sr-only">Correo electrónico</label>
            <input id="login-email" v-model="email" type="email"
              :placeholder="store.users[1]?.email || 'correo@empresa.mx'"
              class="w-full h-11 px-4 rounded-xl border border-[#DCDCDC] bg-white text-sm text-[#111111] placeholder:text-[#9E9E9E] focus:outline-none focus:border-[#111111]">
          </div>

          <div class="relative">
            <label for="login-password" class="sr-only">Contraseña</label>
            <input id="login-password" v-model="password" :type="showPassword ? 'text' : 'password'"
              placeholder="Contraseña"
              class="w-full h-11 pl-4 pr-11 rounded-xl border border-[#DCDCDC] bg-white text-sm text-[#111111] placeholder:text-[#9E9E9E] focus:outline-none focus:border-[#111111]">
            <button type="button"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C8C8C] hover:text-[#111111] cursor-pointer"
              aria-label="Mostrar u ocultar contraseña" @click="showPassword = !showPassword">
              <UIcon :name="showPassword ? 'i-lucide-eye-off' : 'i-lucide-key-round'" class="w-4 h-4" />
            </button>
          </div>

          <button type="submit"
            class="w-full h-12 rounded-xl bg-[#111111] hover:bg-[#FE6233] text-white text-xs font-bold tracking-widest uppercase transition-colors cursor-pointer">
            Iniciar sesión
          </button>
        </form>
      </div>

      <!-- Footer Disclaimer -->
      <p class="text-[11px] text-center text-[#9E9E9E] max-w-sm mx-auto leading-relaxed">
        Entorno de demostración interactiva de <strong class="text-[#555555]">Sonda</strong> · Producto desarrollado por
        <strong class="text-[#555555]">Fundere</strong>. Autenticación Firebase lista para producción.
      </p>
    </section>
  </div>
</template>
