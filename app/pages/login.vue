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

const previewSteps = [
  {
    icon: 'i-lucide-camera',
    title: 'Fotos Antes y Después',
    subtitle: 'Certificadas con fecha y sucursal',
    badge: 'Anti-fraude'
  },
  {
    icon: 'i-lucide-pen-tool',
    title: 'Firma táctil del gerente',
    subtitle: 'Validada en piso sin papel',
    badge: 'Firmada'
  },
  {
    icon: 'i-lucide-file-text',
    title: 'PDFs y envío inmediato',
    subtitle: 'Compromisos y puntos en 1 clic',
    badge: 'Listo'
  }
]

const demoHighlights = [
  { bold: 'Sin Excel ni papel:', text: 'evalúa en piso incluso sin señal (PWA offline).' },
  { bold: 'Seguimiento real:', text: 'subsanación con foto del Después y validación.' },
  { bold: 'Reportes en segundos:', text: 'PDF de compromisos y envío directo por WhatsApp.' },
  { bold: 'Visibilidad total:', text: 'ranking, reincidencias y salud de toda tu cadena.' }
]

async function enterAsUser(userId: string) {
  const user = store.loginAsUser(userId)
  if (!user) return
  void store.initCloudSync()
  router.push(getDefaultHomeForRole(user.role))
}

async function handleEmailSubmit() {
  const targetEmail = email.value || store.users[0]?.email || ''
  if (email.value && password.value) {
    await signInWithFirebaseAuth(targetEmail, password.value)
  }
  const user = store.loginWithEmail(targetEmail)
  void store.initCloudSync()
  router.push(getDefaultHomeForRole(user.role))
}
</script>

<template>
  <div
    class="w-full max-w-[1160px] bg-white rounded-[28px] border border-[#E8E6E6] overflow-hidden grid grid-cols-1 lg:grid-cols-2 shadow-[0_18px_50px_rgba(17,17,17,0.06)]">
    <!-- Left Panel: Vibrant Coral in Light Mode · Deep Obsidian with subtle Coral Aura in Dark Mode -->
    <section
      class="relative bg-[#FE6233] dark:bg-[#131212] text-white p-8 sm:p-10 lg:p-12 flex flex-col justify-between gap-8 overflow-hidden dark:border-b lg:dark:border-b-0 lg:dark:border-r dark:border-[#262323]">
      <!-- Subtle warm ambient glow (Light Mode) -->
      <div
        class="pointer-events-none dark:hidden absolute -top-24 left-1/2 -translate-x-1/2 w-[420px] h-[420px] rounded-full opacity-30"
        style="background: radial-gradient(circle, #FFE11B 0%, rgba(254, 98, 51, 0) 70%);" />
      <!-- Subtle calm coral aura (Dark Mode) -->
      <div
        class="pointer-events-none hidden dark:block absolute -top-28 left-1/2 -translate-x-1/2 w-[440px] h-[440px] rounded-full"
        style="background: radial-gradient(circle, rgba(254, 98, 51, 0.2) 0%, rgba(19, 18, 18, 0) 68%);" />

      <!-- Top-Left Brand Mark -->
      <div class="relative z-10 flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect x="4" y="4" width="10.5" height="10.5" rx="4.5" class="fill-white dark:fill-[#FE6233]" />
            <rect x="17.5" y="4" width="10.5" height="10.5" rx="4.5" class="fill-white dark:fill-[#FE6233]" />
            <rect x="4" y="17.5" width="10.5" height="10.5" rx="4.5" class="fill-white dark:fill-[#FE6233]" />
            <rect x="17.5" y="17.5" width="10.5" height="10.5" rx="4.5" class="fill-white dark:fill-[#FE6233]" />
            <circle cx="16" cy="16" r="3.4" class="fill-[#FE6233] dark:fill-[#131212]" />
          </svg>
          <div class="flex items-baseline gap-1.5">
            <span class="text-[22px] font-semibold tracking-tight text-white leading-none">Sonda</span>
            <span class="text-xs font-medium text-white/80 dark:text-neutral-400">by Fundere</span>
          </div>
        </div>

        <span class="px-3 py-1 rounded-full bg-white/18 dark:bg-[#FE6233]/15 text-[11px] font-medium text-white dark:text-[#FF8A65] backdrop-blur-xs">
          Auditorías Operativas
        </span>
      </div>

      <!-- Concise Operational Audit Snapshot Card (Light & Dark harmonized) -->
      <div class="relative z-10 my-1">
        <div class="bg-[#FFFFFF] dark:bg-[#1B1919] text-neutral-950 dark:text-neutral-100 rounded-2xl p-5 border border-black/5 dark:border-white/10 space-y-4">
          <div class="flex items-center justify-between gap-2 pb-3 border-b border-neutral-200/70 dark:border-white/10">
            <div>
              <p class="text-[10px] font-semibold tracking-wider uppercase text-neutral-500 dark:text-neutral-400">
                Evaluación en piso · Sucursales
              </p>
              <p class="text-sm font-semibold text-neutral-950 dark:text-white mt-0.5">
                Flujo completo de auditoría
              </p>
            </div>
            <span class="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-[11px] font-bold tabular-nums shrink-0">
              94.2% Saludable
            </span>
          </div>

          <div class="space-y-3">
            <div
              v-for="step in previewSteps"
              :key="step.title"
              class="flex items-center justify-between gap-2.5"
            >
              <div class="flex items-center gap-3 min-w-0">
                <span class="w-9 h-9 rounded-xl bg-orange-50 dark:bg-[#FE6233]/15 text-[#FE6233] dark:text-[#FF8A65] flex items-center justify-center shrink-0">
                  <UIcon :name="step.icon" class="w-4 h-4" />
                </span>
                <div class="min-w-0">
                  <p class="text-xs font-semibold text-neutral-950 dark:text-white leading-snug">
                    {{ step.title }}
                  </p>
                  <p class="text-[11px] text-neutral-500 dark:text-neutral-400 leading-snug">
                    {{ step.subtitle }}
                  </p>
                </div>
              </div>
              <span class="px-2.5 py-0.5 rounded-full bg-neutral-100 dark:bg-white/10 text-neutral-800 dark:text-neutral-200 text-[10px] font-semibold shrink-0">
                {{ step.badge }}
              </span>
            </div>
          </div>

          <div class="pt-3 border-t border-neutral-200/70 dark:border-white/10 flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
            <span class="flex items-center gap-1.5 font-semibold text-neutral-900 dark:text-neutral-100">
              <UIcon name="i-lucide-wifi-off" class="w-3.5 h-3.5 text-[#FE6233] dark:text-[#FF8A65]" />
              Modo Offline automático
            </span>
            <span class="tabular-nums font-medium">30+ sucursales</span>
          </div>
        </div>
      </div>

      <!-- Headline & Concise Value Points -->
      <div class="relative z-10 space-y-4">
        <h2 class="text-[25px] sm:text-[28px] font-semibold tracking-tight leading-snug text-white">
          Deja atrás el Excel. Controla cada sucursal en tiempo real.
        </h2>

        <ul class="space-y-2.5">
          <li v-for="feat in demoHighlights" :key="feat.bold" class="flex items-start gap-2.5 text-[13px] leading-snug text-white/95 dark:text-neutral-300">
            <span class="w-5 h-5 rounded-md bg-white/20 dark:bg-[#FE6233]/20 text-white dark:text-[#FF8A65] flex items-center justify-center shrink-0 mt-0.5">
              <UIcon name="i-lucide-check" class="w-3.5 h-3.5" />
            </span>
            <span><strong class="font-semibold text-white">{{ feat.bold }}</strong> {{ feat.text }}</span>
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
        Entorno de demostración interactiva de <strong class="text-[#555555]">Sonda</strong> · Producto desarrollado
        por<strong class="text-[#555555]">Fundere</strong>.
      </p>
    </section>
  </div>
</template>
