<script setup lang="ts">
import type { OrganizationFeatures } from '~~/shared/types/audit'

const store = useAuditStore()
const { isLoading } = useViewReady()
const firebaseSync = useFirebaseSync()
const cloudFeedback = ref<{ type: 'ok' | 'err'; text: string } | null>(null)

async function handlePushToFirestore() {
  cloudFeedback.value = null
  const activeWs = JSON.parse(store.exportCurrentWorkspaceJson())
  const res = await firebaseSync.syncWorkspaceToCloud(activeWs)
  cloudFeedback.value = res.ok
    ? { type: 'ok', text: `Sincronización completada: ${res.count} documentos guardados en Firestore (${firebaseSync.projectId.value}).` }
    : { type: 'err', text: res.error || 'No se pudo sincronizar con Firestore.' }
}

async function handlePullFromFirestore() {
  cloudFeedback.value = null
  const res = await firebaseSync.loadWorkspaceFromCloud(store.organization.id)
  if (res.ok && res.data?.organization) {
    const imported = store.importWorkspaceJson(JSON.stringify({
      id: store.activeWorkspaceId,
      ...res.data
    }))
    cloudFeedback.value = imported.ok
      ? { type: 'ok', text: `Workspace "${res.data.organization.name}" actualizado desde Firestore.` }
      : { type: 'err', text: imported.error || 'Error al aplicar los datos descargados.' }
  } else {
    cloudFeedback.value = { type: 'err', text: res.error || 'No se encontraron datos en Firestore.' }
  }
}

const form = reactive({
  name: store.organization.name,
  slug: store.organization.slug,
  outstanding: store.organization.scoringConfig.healthThresholds.outstanding,
  healthy: store.organization.scoringConfig.healthThresholds.healthy,
  atRisk: store.organization.scoringConfig.healthThresholds.atRisk,
  escalation: store.organization.scoringConfig.criticalEscalationThreshold
})

const savedToast = ref(false)
const importFeedback = ref<{ type: 'ok' | 'err'; text: string } | null>(null)
const jsonFileInput = ref<HTMLInputElement | null>(null)

watch(() => store.activeWorkspaceId, () => {
  form.name = store.organization.name
  form.slug = store.organization.slug
  form.outstanding = store.organization.scoringConfig.healthThresholds.outstanding
  form.healthy = store.organization.scoringConfig.healthThresholds.healthy
  form.atRisk = store.organization.scoringConfig.healthThresholds.atRisk
  form.escalation = store.organization.scoringConfig.criticalEscalationThreshold
})

function handleExportWorkspace() {
  if (!import.meta.client) return
  const json = store.exportCurrentWorkspaceJson()
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `sonda-workspace-${store.organization.slug}.json`
  a.click()
  URL.revokeObjectURL(url)
}

async function handleImportFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const text = await file.text()
  const res = store.importWorkspaceJson(text)
  importFeedback.value = res.ok
    ? { type: 'ok', text: `Workspace "${res.workspaceName}" cargado correctamente.` }
    : { type: 'err', text: res.error || 'No se pudo importar el JSON.' }
  input.value = ''
}

const plusModules: Array<{
  key: keyof OrganizationFeatures
  title: string
  subtitle: string
  badge: string
  icon: string
}> = [
  {
    key: 'offlineMode',
    title: 'Modo Offline en Campo (PWA)',
    subtitle: 'Permite auditar y capturar fotos en cocinas o bodegas sin señal y sincronizar al reconectar.',
    badge: 'Incluido',
    icon: 'i-lucide-wifi-off'
  },
  {
    key: 'photoWatermark',
    title: 'Sello Anti-Fraude en Fotos',
    subtitle: 'Estampa automáticamente fecha, hora, sucursal y etapa (Antes/Después) en cada fotografía para evitar evidencia reciclada.',
    badge: 'Plus',
    icon: 'i-lucide-shield-check'
  },
  {
    key: 'recurrenceRadar',
    title: 'Radar de Reincidencias',
    subtitle: 'Detecta automáticamente el Top de hallazgos que más se repiten en toda la cadena de sucursales.',
    badge: 'Plus',
    icon: 'i-lucide-radar'
  },
  {
    key: 'franchisePortal',
    title: 'Portal para Franquiciatarios',
    subtitle: 'Acceso dedicado con tendencia trimestral y descarga directa del PDF de 75 puntos por sucursal.',
    badge: 'Incluido',
    icon: 'i-lucide-store'
  },
  {
    key: 'autoComplianceNotice',
    title: 'Oficios de Incumplimiento PDF',
    subtitle: 'Genera cartas formales prellenadas en 1 clic cuando una sucursal tiene compromisos vencidos.',
    badge: 'Plus',
    icon: 'i-lucide-file-warning'
  }
]

function applyConfig() {
  store.updateOrganizationConfig({
    name: form.name.trim() || store.organization.name,
    slug: form.slug.trim() || store.organization.slug,
    scoringConfig: {
      healthThresholds: {
        outstanding: Number(form.outstanding),
        healthy: Number(form.healthy),
        atRisk: Number(form.atRisk)
      },
      criticalEscalationThreshold: Number(form.escalation)
    }
  })
  savedToast.value = true
  setTimeout(() => { savedToast.value = false }, 3000)
}

function toggleFeature(key: keyof OrganizationFeatures) {
  store.updateOrganizationConfig({
    features: {
      ...store.organization.features,
      [key]: !store.organization.features[key]
    }
  })
}
</script>

<template>
  <CommonPageSkeleton v-if="isLoading" variant="settings" />
  <div v-else class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div>
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#111111] text-white text-[11px] font-medium mb-2">
          <span class="w-2 h-2 rounded-full bg-[#FE6233]" />
          <span>Sonda SaaS · Workspace dedicado</span>
        </div>
        <h1 class="text-[28px] sm:text-[34px] font-normal tracking-tight text-[#111111] leading-tight">
          Mi Empresa y Reglas de Negocio
        </h1>
        <p class="text-sm text-[#8C8C8C] mt-1">
          Configura la identidad de tu cadena, los umbrales del Índice de Salud y los módulos PLUS activos en Sonda.
        </p>
      </div>

      <button
        type="button"
        class="h-11 px-6 rounded-full bg-[#FE6233] hover:bg-[#E55025] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
        @click="applyConfig"
      >
        <UIcon name="i-lucide-check" class="w-4 h-4" />
        Aplicar reglas en vivo
      </button>
    </div>

    <div v-if="savedToast" class="bg-[#10B981] rounded-full px-5 py-2.5 text-xs font-semibold text-white flex items-center gap-2">
      <UIcon name="i-lucide-sparkles" class="w-4 h-4" />
      Reglas aplicadas. Todas las auditorías y el Tablero Ejecutivo se recalcularon al instante.
    </div>

    <!-- Firebase Cloud Connection Panel -->
    <section class="nodus-card p-6 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-start gap-3">
          <span
            class="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
            :class="firebaseSync.isConfigured.value ? 'bg-[#FE6233] text-white' : 'bg-[#F1F0F0] text-[#8C8C8C]'"
          >
            <UIcon name="i-lucide-cloud" class="w-5 h-5" />
          </span>
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <h2 class="text-base font-medium text-[#111111]">Firebase Cloud (Auth · Firestore · Storage)</h2>
              <span
                class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                :class="store.cloudStatus === 'connected'
                  ? 'bg-[#10B981] text-white'
                  : store.cloudStatus === 'error'
                    ? 'bg-[#E11D48] text-white'
                    : firebaseSync.isConfigured.value
                      ? 'bg-[#F59E0B] text-[#111111]'
                      : 'bg-[#F59E0B] text-[#111111]'"
              >
                {{
                  store.cloudStatus === 'connected'
                    ? `En vivo · ${firebaseSync.projectId.value}`
                    : store.cloudStatus === 'syncing'
                      ? 'Sincronizando...'
                      : store.cloudStatus === 'error'
                        ? `Error · ${store.cloudError || 'Sin permisos'}`
                        : firebaseSync.isConfigured.value
                          ? `Configurado · ${firebaseSync.projectId.value}`
                          : 'Sin credenciales .env'
                }}
              </span>
            </div>
            <p class="text-xs text-[#8C8C8C] mt-0.5">
              Persistencia offline nativa de Firestore activa. Sincroniza el workspace actual hacia tu consola de Firebase o descárgalo desde la nube.
            </p>
          </div>
        </div>

        <div v-if="firebaseSync.isConfigured.value" class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            :disabled="firebaseSync.isSyncing.value"
            class="h-9 px-4 rounded-full bg-[#F5F4F4] hover:bg-[#111111] hover:text-white text-xs font-bold text-[#111111] flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            @click="handlePullFromFirestore"
          >
            <UIcon name="i-lucide-cloud-download" class="w-3.5 h-3.5" />
            <span>Cargar nube</span>
          </button>
          <button
            type="button"
            :disabled="firebaseSync.isSyncing.value"
            class="h-9 px-4 rounded-full bg-[#111111] hover:bg-[#FE6233] text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            @click="handlePushToFirestore"
          >
            <UIcon :name="firebaseSync.isSyncing.value ? 'i-lucide-loader-2' : 'i-lucide-cloud-upload'" class="w-3.5 h-3.5" :class="{ 'animate-spin': firebaseSync.isSyncing.value }" />
            <span>{{ firebaseSync.isSyncing.value ? 'Sincronizando...' : 'Subir a Firestore' }}</span>
          </button>
        </div>
      </div>

      <div
        v-if="cloudFeedback"
        class="rounded-full px-4 py-2 text-xs font-medium flex items-center gap-2"
        :class="cloudFeedback.type === 'ok' ? 'bg-[#10B981] text-white' : 'bg-[#FFEBE5] text-[#FE6233]'"
      >
        <UIcon :name="cloudFeedback.type === 'ok' ? 'i-lucide-check-circle-2' : 'i-lucide-alert-circle'" class="w-4 h-4 shrink-0" />
        <span>{{ cloudFeedback.text }}</span>
      </div>
    </section>

    <!-- Multi-Tenant Workspace Switcher + JSON Import/Export -->
    <section class="nodus-card p-6 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 class="text-base font-medium text-[#111111]">Workspaces Multi-Tenant (Cambiar de Negocio en Vivo)</h2>
          <p class="text-xs text-[#8C8C8C] mt-0.5">
            Alterna entre industrias totalmente distintas en 1 clic o importa el JSON de cualquier nuevo prospecto.
          </p>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            class="h-9 px-4 rounded-full bg-[#F5F4F4] hover:bg-[#111111] hover:text-white text-xs font-bold text-[#111111] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            @click="handleExportWorkspace"
          >
            <UIcon name="i-lucide-download" class="w-3.5 h-3.5" />
            Exportar JSON
          </button>
          <button
            type="button"
            class="h-9 px-4 rounded-full bg-[#111111] hover:bg-[#FE6233] text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            @click="jsonFileInput?.click()"
          >
            <UIcon name="i-lucide-upload" class="w-3.5 h-3.5" />
            Importar Cliente JSON
          </button>
          <input
            ref="jsonFileInput"
            type="file"
            accept="application/json,.json"
            class="hidden"
            @change="handleImportFile"
          >
        </div>
      </div>

      <div
        v-if="importFeedback"
        class="rounded-full px-4 py-2 text-xs font-medium flex items-center gap-2"
        :class="importFeedback.type === 'ok' ? 'bg-[#10B981] text-white' : 'bg-[#FFEBE5] text-[#FE6233]'"
      >
        <UIcon :name="importFeedback.type === 'ok' ? 'i-lucide-check-circle-2' : 'i-lucide-alert-circle'" class="w-4 h-4" />
        {{ importFeedback.text }}
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <button
          v-for="ws in store.availableWorkspaces"
          :key="ws.id"
          type="button"
          class="text-left p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-3"
          :class="ws.id === store.activeWorkspaceId
            ? 'bg-[#111111] border-[#111111] text-white'
            : 'bg-[#F7F5F5] border-transparent hover:border-[#111111]/30 text-[#111111]'"
          @click="store.switchWorkspace(ws.id)"
        >
          <div class="flex items-start justify-between gap-2">
            <span class="text-sm font-medium leading-snug">{{ ws.label }}</span>
            <span
              v-if="ws.id === store.activeWorkspaceId"
              class="px-2 py-0.5 rounded-full bg-[#FE6233] text-white text-[10px] font-semibold shrink-0"
            >
              Activo
            </span>
          </div>
          <div class="flex items-center justify-between text-[11px]" :class="ws.id === store.activeWorkspaceId ? 'text-white/70' : 'text-[#8C8C8C]'">
            <span>{{ ws.industryLabel }}</span>
            <span class="font-mono tabular-nums">{{ ws.branchCount }} unidades</span>
          </div>
        </button>
      </div>
    </section>

    <!-- Top Bento: Brand Identity + Scoring Rules -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <!-- Brand Identity -->
      <section class="lg:col-span-5 nodus-card p-6 space-y-4">
        <div class="flex items-start justify-between">
          <div>
            <h2 class="text-base font-medium text-[#111111]">Identidad del Cliente (White-Label)</h2>
            <p class="text-xs text-[#8C8C8C] mt-0.5">Tu cadena integrada sobre la infraestructura de Sonda.</p>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-[#F1F0F0] text-[11px] font-medium text-[#111111]">
            Activo
          </span>
        </div>

        <div class="space-y-3.5">
          <div>
            <label class="block text-xs font-medium text-[#555555] mb-1">Nombre de la organización</label>
            <input
              v-model="form.name"
              type="text"
              class="w-full h-11 px-4 rounded-full border border-[#E8E6E6] bg-white text-sm font-medium text-[#111111] focus:outline-none focus:border-[#111111]"
            >
          </div>

          <div>
            <label class="block text-xs font-medium text-[#555555] mb-1">Subdominio / Identificador SaaS</label>
            <div class="flex items-center h-11 px-4 rounded-full border border-[#E8E6E6] bg-[#F7F5F5] text-xs">
              <span class="text-[#8C8C8C] font-mono">sonda.fundere.mx/</span>
              <input
                v-model="form.slug"
                type="text"
                class="flex-1 bg-transparent font-mono font-medium text-[#111111] focus:outline-none ml-0.5"
              >
            </div>
          </div>

          <div class="bg-[#F7F5F5] rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p class="text-xs text-[#8C8C8C]">Sucursales contratadas</p>
              <p class="text-2xl font-light text-[#111111] tabular-nums mt-0.5">
                {{ store.branches.length }} <span class="text-xs text-[#8C8C8C]">/ 35 incluidas</span>
              </p>
            </div>
            <NuxtLink
              to="/admin/branches"
              class="h-9 px-4 rounded-full bg-white border border-[#E8E6E6] hover:border-[#111111] text-xs font-medium text-[#111111] inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Gestionar</span>
              <UIcon name="i-lucide-arrow-up-right" class="w-3.5 h-3.5" />
            </NuxtLink>
          </div>
        </div>
      </section>

      <!-- Live Business Rules -->
      <section class="lg:col-span-7 nodus-card p-6 space-y-4">
        <div>
          <h2 class="text-base font-medium text-[#111111]">Reglas de Calificación e Índice de Salud</h2>
          <p class="text-xs text-[#8C8C8C] mt-0.5">
            Ajusta los umbrales de tu metodología operativa; el cambio actualiza semáforos y reportes al momento.
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div class="rounded-2xl bg-[#ECFDF5] border border-[#10B981]/40 p-4 space-y-2">
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-[#10B981]" />
              <span class="text-xs font-medium text-[#111111]">Sobresaliente (≥)</span>
            </div>
            <div class="flex items-baseline gap-1">
              <input
                v-model.number="form.outstanding"
                type="number"
                min="80"
                max="100"
                class="w-20 h-10 px-3 rounded-full bg-white border border-[#E8E6E6] text-lg font-medium text-[#111111] tabular-nums"
              >
              <span class="text-xs text-[#555555]">%</span>
            </div>
          </div>

          <div class="rounded-2xl bg-[#FAF9F9] border border-[#E8E6E6] p-4 space-y-2">
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-[#B9F473]" />
              <span class="text-xs font-medium text-[#111111]">Saludable (≥)</span>
            </div>
            <div class="flex items-baseline gap-1">
              <input
                v-model.number="form.healthy"
                type="number"
                min="60"
                max="95"
                class="w-20 h-10 px-3 rounded-full bg-white border border-[#E8E6E6] text-lg font-medium text-[#111111] tabular-nums"
              >
              <span class="text-xs text-[#555555]">%</span>
            </div>
          </div>

          <div class="rounded-2xl bg-[#FFFDF0] border border-[#FFE11B] p-4 space-y-2">
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 rounded-full bg-[#FFE11B]" />
              <span class="text-xs font-medium text-[#111111]">En riesgo (≥)</span>
            </div>
            <div class="flex items-baseline gap-1">
              <input
                v-model.number="form.atRisk"
                type="number"
                min="40"
                max="85"
                class="w-20 h-10 px-3 rounded-full bg-white border border-[#E8E6E6] text-lg font-medium text-[#111111] tabular-nums"
              >
              <span class="text-xs text-[#555555]">%</span>
            </div>
          </div>
        </div>

        <div class="rounded-2xl bg-[#FFF8F6] border border-[#FE6233]/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p class="text-xs font-semibold text-[#111111]">Umbral de Escalamiento a Dirección (Penalizaciones Críticas)</p>
            <p class="text-[11px] text-[#555555] mt-0.5">Cuando una sucursal acumule estos puntos o menos, Sonda activa alerta de escalamiento.</p>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <input
              v-model.number="form.escalation"
              type="number"
              max="-5"
              min="-60"
              step="5"
              class="w-20 h-10 px-3 rounded-full bg-white border border-[#FE6233]/40 text-sm font-mono font-semibold text-[#FE6233] text-center tabular-nums"
            >
            <span class="text-xs text-[#555555]">pts</span>
          </div>
        </div>
      </section>
    </div>

    <!-- PLUS Modules Catalog -->
    <section class="space-y-4">
      <div>
        <h2 class="text-lg font-medium text-[#111111]">Módulos PLUS de Sonda</h2>
        <p class="text-xs text-[#8C8C8C]">
          Capacidades diferenciadoras incluidas en la plataforma SaaS que van más allá de una hoja de cálculo.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="mod in plusModules"
          :key="mod.key"
          class="nodus-card p-5 flex flex-col justify-between gap-4 transition-all"
          :class="store.organization.features[mod.key] ? '' : 'opacity-65'"
        >
          <div class="flex items-start justify-between gap-3">
            <span
              class="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
              :class="store.organization.features[mod.key] ? 'bg-[#FE6233] text-white' : 'bg-[#F1F0F0] text-[#8C8C8C]'"
            >
              <UIcon :name="mod.icon" class="w-5 h-5" />
            </span>

            <button
              type="button"
              role="switch"
              :aria-checked="store.organization.features[mod.key]"
              class="h-7 w-12 rounded-full p-1 transition-colors cursor-pointer shrink-0 flex items-center"
              :class="store.organization.features[mod.key] ? 'bg-[#111111] justify-end' : 'bg-[#E5E3E3] justify-start'"
              @click="toggleFeature(mod.key)"
            >
              <span
                class="w-5 h-5 rounded-full transition-colors"
                :class="store.organization.features[mod.key] ? 'bg-[#FE6233]' : 'bg-white'"
              />
            </button>
          </div>

          <div>
            <div class="flex items-center gap-2">
              <h3 class="text-sm font-medium text-[#111111]">{{ mod.title }}</h3>
              <span class="px-2 py-0.5 rounded-full bg-[#F1F0F0] text-[10px] font-semibold text-[#555555]">
                {{ mod.badge }}
              </span>
            </div>
            <p class="text-xs text-[#8C8C8C] mt-1.5 leading-relaxed">{{ mod.subtitle }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
