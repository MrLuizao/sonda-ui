<script setup lang="ts">
import type { UserRole } from '~~/shared/types/audit'
import { getRoleMeta, getDefaultHomeForRole } from '~~/shared/utils/permissions'

const store = useAuditStore()
const route = useRoute()
const router = useRouter()
const colorMode = useColorMode()
const { canInstall, installApp } = usePwaInstall()

const isDark = computed(() => colorMode.value === 'dark')
function toggleColorMode() {
  colorMode.preference = isDark.value ? 'light' : 'dark'
}

const isBrowserOffline = ref(false)
const showRoleMenu = ref(false)
const showMobileMore = ref(false)

onMounted(() => {
  isBrowserOffline.value = !navigator.onLine
  const onOnline = () => { isBrowserOffline.value = false }
  const onOffline = () => { isBrowserOffline.value = true }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      showRoleMenu.value = false
      showMobileMore.value = false
    }
  }
  window.addEventListener('online', onOnline)
  window.addEventListener('offline', onOffline)
  window.addEventListener('keydown', onKeyDown)
  onUnmounted(() => {
    window.removeEventListener('online', onOnline)
    window.removeEventListener('offline', onOffline)
    window.removeEventListener('keydown', onKeyDown)
  })
})

const isOffline = computed(() => isBrowserOffline.value || store.isOfflineSimulated)

interface NavItem {
  label: string
  shortLabel: string
  to: string
  icon: string
  roles: UserRole[]
  badge?: number
}

const openCommitmentsCount = computed(() =>
  store.visibleActionItems.filter(i => i.status === 'OPEN' || i.status === 'REJECTED' || i.status === 'SUBMITTED').length
)

const navItems = computed<NavItem[]>(() => {
  const role = store.currentUser.role
  const all: NavItem[] = [
    { label: 'Resumen', shortLabel: 'Resumen', to: '/', icon: 'i-lucide-layout-grid', roles: ['super_admin', 'org_admin', 'auditor'] },
    { label: 'Auditorías', shortLabel: 'Auditorías', to: '/audits', icon: 'i-lucide-clipboard-check', roles: ['super_admin', 'org_admin', 'auditor', 'branch_manager'] },
    { label: 'Compromisos', shortLabel: 'Compromisos', to: '/commitments', icon: 'i-lucide-camera', roles: ['super_admin', 'org_admin', 'auditor', 'branch_manager', 'franchisee'], badge: openCommitmentsCount.value },
    { label: 'Franquicias', shortLabel: 'Franquicia', to: '/franchise', icon: 'i-lucide-store', roles: ['super_admin', 'org_admin', 'franchisee'] },
    { label: 'Sucursales', shortLabel: 'Sucursales', to: '/admin/branches', icon: 'i-lucide-map-pin', roles: ['super_admin', 'org_admin'] },
    { label: 'Plantillas', shortLabel: 'Plantillas', to: '/admin/templates', icon: 'i-lucide-sliders-horizontal', roles: ['super_admin', 'org_admin'] },
    { label: 'Usuarios', shortLabel: 'Usuarios', to: '/admin/users', icon: 'i-lucide-users', roles: ['super_admin', 'org_admin'] },
    { label: 'Plataforma', shortLabel: 'Plataforma', to: '/admin/settings', icon: 'i-lucide-sparkles', roles: ['super_admin'] }
  ]
  return all.filter(item => item.roles.includes(role))
})

const mobileDockItems = computed(() => navItems.value.slice(0, 4))
const mobileOverflowItems = computed(() => navItems.value.slice(4))
const isOverflowActive = computed(() =>
  mobileOverflowItems.value.some(item => isActive(item.to))
)

const userDisplayName = computed(() =>
  store.currentUser.name.replace(/\s*\([^)]*\)\s*/g, '').trim() || store.currentUser.name
)

function isActive(to: string) {
  if (to === '/') return route.path === '/'
  return route.path.startsWith(to)
}

function handleSwitchWorkspace(workspaceId: string) {
  store.switchWorkspace(workspaceId)
  showRoleMenu.value = false
  router.push('/')
}

function handleLogout() {
  showRoleMenu.value = false
  store.logout()
  router.push('/login')
}

function handleSwitchUser(userId: string) {
  store.setCurrentUser(userId)
  showRoleMenu.value = false
  router.push(getDefaultHomeForRole(store.currentUser.role))
}
</script>

<template>
  <div class="min-h-screen flex flex-col text-[#111111]">
    <!-- Nodus Top Navigation Header -->
    <header class="sticky top-0 z-30 backdrop-blur-md bg-[#F7F5F5]/85 border-b border-transparent">
      <div class="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        <!-- Left: Coral geometric Sonda brand mark + Wordmark -->
        <NuxtLink to="/" class="flex items-center gap-2.5 shrink-0 cursor-pointer group">
          <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect x="4" y="4" width="10.5" height="10.5" rx="4.5" fill="#FE6233" />
            <rect x="17.5" y="4" width="10.5" height="10.5" rx="4.5" fill="#FE6233" />
            <rect x="4" y="17.5" width="10.5" height="10.5" rx="4.5" fill="#FE6233" />
            <rect x="17.5" y="17.5" width="10.5" height="10.5" rx="4.5" fill="#FE6233" />
            <circle cx="16" cy="16" r="3.4" fill="#F7F5F5" />
          </svg>
          <div class="flex items-baseline gap-1.5">
            <span class="text-[21px] font-semibold tracking-tight text-[#111111] leading-none">Sonda</span>
            <span class="hidden xl:inline text-[11px] font-medium text-[#8C8C8C]">by Fundere</span>
          </div>
        </NuxtLink>

        <!-- Center: Nodus Floating Pill Nav (Desktop) -->
        <nav class="hidden lg:flex items-center nodus-pill-bar" aria-label="Navegación principal">
          <NuxtLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="relative px-4 py-2 rounded-full text-[13px] font-medium transition-all flex items-center gap-1.5 cursor-pointer"
            :class="isActive(item.to)
              ? 'bg-white text-[#111111] shadow-[0_1px_4px_rgba(0,0,0,0.06)]'
              : 'text-[#666666] hover:text-[#111111]'"
          >
            <span>{{ item.label }}</span>
            <span
              v-if="item.badge && item.badge > 0"
              class="min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-semibold flex items-center justify-center tabular-nums"
              :class="isActive(item.to) ? 'bg-[#111111] text-white' : 'bg-[#FE6233] text-white'"
            >
              {{ item.badge }}
            </span>
            <span
              v-if="isActive(item.to)"
              class="absolute bottom-1 left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full bg-[#111111]"
            />
          </NuxtLink>
        </nav>

        <!-- Right: Compact Profile Trigger -->
        <div class="relative flex items-center">
          <div class="bg-white border border-[#E8E6E6] rounded-full p-1 flex items-center shadow-[0_1px_4px_rgba(17,17,17,0.03)]">
            <button
              type="button"
              class="h-8 pl-1.5 pr-2.5 rounded-full hover:bg-[#F7F5F5] flex items-center gap-2 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]/20"
              :title="store.currentUser.name"
              @click="showRoleMenu = !showRoleMenu"
            >
              <span
                class="relative w-7 h-7 rounded-full bg-[#FFF1EC] dark:bg-[#FE6233]/15 text-[#FE6233] flex items-center justify-center shrink-0"
              >
                <UIcon
                  :name="store.isSuperAdmin ? 'i-lucide-shield-check' : 'i-lucide-user-round'"
                  class="w-3.5 h-3.5"
                />
                <span
                  v-if="isOffline"
                  class="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#F59E0B] ring-2 ring-white dark:ring-[#191818]"
                  title="Modo Offline activo"
                />
              </span>
              <div class="hidden sm:block text-left leading-tight max-w-[150px]">
                <p class="text-[12px] font-medium text-[#111111] truncate">{{ store.organization.name }}</p>
                <p class="text-[10px] text-[#8C8C8C] truncate">{{ getRoleMeta(store.currentUser.role).shortLabel }}</p>
              </div>
              <UIcon name="i-lucide-chevron-down" class="w-3.5 h-3.5 text-[#8C8C8C] shrink-0" />
            </button>
          </div>

          <!-- Click-outside backdrop for Account Popover -->
          <div
            v-if="showRoleMenu"
            class="fixed inset-0 z-40"
            @click="showRoleMenu = false"
          />

          <!-- Clean Production Account & Session Popover -->
          <div
            v-if="showRoleMenu"
            class="absolute right-0 top-12 w-68 bg-white border border-[#E8E6E6] rounded-3xl p-3.5 shadow-xl z-50 space-y-3"
          >
            <div class="px-2 py-1 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <p class="text-sm font-semibold text-[#111111] truncate">{{ store.currentUser.name }}</p>
                <span
                  class="text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0"
                  :class="store.currentUser.role === 'super_admin' ? 'bg-[#FE6233] text-white' : 'bg-[#F1F0F0] text-[#111111]'"
                >
                  {{ getRoleMeta(store.currentUser.role).shortLabel }}
                </span>
              </div>
              <p class="text-[11px] font-mono text-[#8C8C8C] truncate">{{ store.currentUser.email }}</p>
            </div>

            <!-- Theme & Network Controls inside Popover -->
            <div class="border-t border-[#F1F0F0] pt-2.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                class="h-9 px-3 rounded-2xl bg-[#F7F5F5] hover:bg-[#EFEFEF] text-xs font-medium text-[#111111] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                @click="toggleColorMode"
              >
                <UIcon :name="isDark ? 'i-lucide-sun' : 'i-lucide-moon'" class="w-3.5 h-3.5 shrink-0" />
                <span>{{ isDark ? 'Claro' : 'Oscuro' }}</span>
              </button>

              <button
                type="button"
                class="h-9 px-3 rounded-2xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                :class="isOffline ? 'bg-[#FFE11B] text-[#111111] font-semibold' : 'bg-[#F7F5F5] hover:bg-[#EFEFEF] text-[#111111]'"
                @click="store.toggleOfflineSimulation()"
              >
                <UIcon :name="isOffline ? 'i-lucide-wifi-off' : 'i-lucide-wifi'" class="w-3.5 h-3.5 shrink-0" />
                <span>{{ isOffline ? 'Offline' : 'En línea' }}</span>
              </button>
            </div>

            <div v-if="canInstall" class="border-t border-[#F1F0F0] pt-2">
              <button
                type="button"
                class="w-full flex items-center justify-center gap-1.5 h-9 rounded-2xl bg-[#FFF4EF] text-[#FE6233] hover:bg-[#FE6233] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                @click="showRoleMenu = false; installApp()"
              >
                <UIcon name="i-lucide-download" class="w-3.5 h-3.5" />
                <span>Instalar app Sonda</span>
              </button>
            </div>

            <div class="border-t border-[#F1F0F0] pt-2">
              <button
                type="button"
                class="w-full flex items-center justify-center gap-1.5 h-9 rounded-2xl text-xs font-semibold text-[#FE6233] hover:bg-[#FFEBE5] transition-colors cursor-pointer"
                @click="handleLogout"
              >
                <UIcon name="i-lucide-log-out" class="w-3.5 h-3.5" />
                <span>Cerrar sesión</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- PWA Install Banner & iOS Guide -->
    <CommonPwaInstallPrompt />

    <!-- Offline Sync Banner -->
    <div
      v-if="isOffline"
      class="max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-2"
    >
      <div class="bg-[#FFE11B] text-[#111111] rounded-full px-4 py-2 text-xs font-medium flex items-center justify-between gap-2">
        <span class="flex items-center gap-2">
          <UIcon name="i-lucide-cloud-off" class="w-4 h-4 shrink-0" />
          Modo Offline activo · Los cambios y fotos se guardan localmente y se sincronizan al reconectar.
        </span>
        <span v-if="store.pendingSyncCount > 0" class="px-2 py-0.5 rounded-full bg-[#111111] text-white text-[11px] font-semibold tabular-nums">
          {{ store.pendingSyncCount }} pendientes
        </span>
      </div>
    </div>

    <!-- Main Single-Canvas Content -->
    <main class="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-12">
      <slot />
    </main>

    <!-- Mobile Overflow Sheet (Sucursales, Plantillas, Usuarios, Plataforma) -->
    <div
      v-if="showMobileMore && mobileOverflowItems.length > 0"
      class="lg:hidden fixed inset-0 z-30 bg-[#111111]/40 backdrop-blur-[1px]"
      @click="showMobileMore = false"
    >
      <div
        class="fixed bottom-20 inset-x-4 bg-white border border-[#E8E6E6] rounded-3xl p-3 shadow-2xl space-y-1"
        @click.stop
      >
        <p class="px-3 pt-1 pb-1.5 text-[11px] font-semibold text-[#8C8C8C]">Administración</p>
        <NuxtLink
          v-for="item in mobileOverflowItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-3 h-11 px-3.5 rounded-2xl text-sm font-medium transition-colors cursor-pointer"
          :class="isActive(item.to) ? 'bg-[#111111] text-white' : 'text-[#111111] hover:bg-[#F7F5F5]'"
          @click="showMobileMore = false"
        >
          <UIcon :name="item.icon" class="w-4 h-4 shrink-0" />
          <span>{{ item.label }}</span>
        </NuxtLink>
      </div>
    </div>

    <!-- Mobile Bottom Pill Dock -->
    <nav
      class="lg:hidden fixed bottom-3 inset-x-4 bg-white/95 dark:bg-[#191818]/95 backdrop-blur-md border border-[#E6E2E0] dark:border-[#2D2A2A] rounded-full h-15 px-2 flex items-center justify-around z-40 shadow-sm"
      aria-label="Navegación móvil"
    >
      <NuxtLink
        v-for="item in mobileDockItems"
        :key="item.to"
        :to="item.to"
        class="relative flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer min-h-[42px]"
        :class="isActive(item.to)
          ? 'bg-[#FE6233] text-[#111111] font-semibold'
          : 'text-neutral-600 hover:text-neutral-950 dark:text-white/75 dark:hover:text-white'"
        @click="showMobileMore = false"
      >
        <UIcon v-if="!isActive(item.to)" :name="item.icon" class="w-4 h-4 shrink-0" />
        <span v-else class="text-[#111111] px-1">{{ item.shortLabel }}</span>
        <span
          v-if="item.badge && item.badge > 0 && !isActive(item.to)"
          class="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#FE6233]"
        />
      </NuxtLink>

      <button
        v-if="mobileOverflowItems.length > 0"
        type="button"
        class="relative flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer min-h-[42px]"
        :class="isOverflowActive
          ? 'bg-[#FE6233] text-[#111111] font-semibold'
          : showMobileMore
            ? 'bg-[#F1F0F0] text-[#111111] dark:bg-white/15 dark:text-white'
            : 'text-neutral-600 hover:text-neutral-950 dark:text-white/75 dark:hover:text-white'"
        aria-label="Más opciones de administración"
        @click="showMobileMore = !showMobileMore"
      >
        <UIcon
          v-if="!isOverflowActive"
          :name="showMobileMore ? 'i-lucide-x' : 'i-lucide-ellipsis-vertical'"
          class="w-4 h-4 shrink-0"
        />
        <span v-else class="text-[#111111] px-1">Admin</span>
      </button>
    </nav>
  </div>
</template>
