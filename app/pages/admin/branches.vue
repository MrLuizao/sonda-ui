<script setup lang="ts">
import type { BranchOwnership, BranchType } from '~~/shared/types/audit'

const store = useAuditStore()
const { isLoading } = useViewReady()
const searchQuery = ref('')
const showCreateModal = ref(false)

const auditors = computed(() => store.users.filter(u => u.role === 'auditor'))

const form = reactive({
  name: '',
  code: '',
  city: '',
  type: 'CON_COMEDOR' as BranchType,
  ownership: 'FRANQUICIA' as BranchOwnership,
  franchiseeName: '',
  managerName: '',
  assignedAuditorId: auditors.value[0]?.id ?? ''
})

watch(auditors, (list) => {
  if (!list.some(a => a.id === form.assignedAuditorId)) {
    form.assignedAuditorId = list[0]?.id ?? ''
  }
}, { immediate: true })

const branchTypeOptions = [
  { label: 'Con Comedor', value: 'CON_COMEDOR' },
  { label: 'Food Court', value: 'FOOD_COURT' }
]

const ownershipOptions = [
  { label: 'Franquicia', value: 'FRANQUICIA' },
  { label: 'Propia', value: 'PROPIA' }
]

const auditorOptions = computed(() =>
  auditors.value.map(a => ({ label: a.name, value: a.id }))
)

const filtered = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return store.branches
  return store.branches.filter(b =>
    b.name.toLowerCase().includes(q)
    || b.city.toLowerCase().includes(q)
    || b.franchiseeName.toLowerCase().includes(q)
  )
})

const pagination = usePagination(filtered, 5)
watch(searchQuery, () => pagination.resetPage())

function handleCreate() {
  if (!form.name.trim()) return
  const auditor = auditors.value.find(a => a.id === form.assignedAuditorId)
  store.addBranch({
    name: form.name.trim(),
    code: form.code.trim() || form.name.trim().slice(0, 6),
    city: form.city.trim() || 'Monterrey',
    type: form.type,
    ownership: form.ownership,
    franchiseeName: form.franchiseeName.trim() || 'Corporativo Mutcha',
    managerName: form.managerName.trim() || 'Por asignar',
    assignedAuditorId: auditor?.id ?? 'usr-aud-erika',
    assignedAuditorName: auditor?.name ?? 'Erika Morales',
    active: true
  })
  form.name = ''
  form.code = ''
  form.city = ''
  form.franchiseeName = ''
  form.managerName = ''
  showCreateModal.value = false
}
</script>

<template>
  <CommonPageSkeleton v-if="isLoading" variant="table" />
  <div v-else class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div>
        <h1 class="text-[28px] sm:text-[34px] font-normal tracking-tight text-[#111111] leading-tight">
          Catálogo de Sucursales
        </h1>
        <p class="text-sm text-[#8C8C8C] mt-1">
          {{ store.branches.length }} sucursales registradas en {{ store.organization.name }}.
        </p>
      </div>
      <button
        type="button"
        class="h-11 px-5 rounded-full bg-[#FE6233] hover:bg-[#E55025] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
        @click="showCreateModal = true"
      >
        <UIcon name="i-lucide-plus" class="w-4 h-4" />
        <span>Agregar sucursal</span>
      </button>
    </div>

    <div class="relative max-w-md">
      <UIcon name="i-lucide-search" class="w-4 h-4 text-[#8C8C8C] absolute left-4 top-1/2 -translate-y-1/2" />
      <input
        v-model="searchQuery"
        type="search"
        placeholder="Buscar por nombre, ciudad o franquiciatario..."
        class="w-full h-10 pl-10 pr-4 rounded-full bg-white border border-[#E8E6E6] text-xs text-[#111111] focus:outline-none focus:border-[#111111]"
      >
    </div>

    <div class="nodus-card overflow-hidden">
      <!-- Mobile Cards View -->
      <div class="md:hidden divide-y divide-[#F3F1F1]">
        <div
          v-for="b in pagination.paginatedItems.value"
          :key="`mob-${b.id}`"
          class="p-4 space-y-2.5"
        >
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <p class="font-medium text-sm text-[#111111] leading-snug">
                {{ b.name }}
                <span class="font-mono text-[11px] text-[#8C8C8C] ml-1">{{ b.code }}</span>
              </p>
              <p class="text-xs text-[#8C8C8C] mt-0.5">{{ b.city }}</p>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <span class="px-2.5 py-0.5 rounded-full bg-[#F1F0F0] text-[#111111] text-[11px] font-medium whitespace-nowrap">
                {{ b.type === 'FOOD_COURT' ? 'Food Court' : 'Con Comedor' }}
              </span>
              <span class="px-2.5 py-0.5 rounded-full border border-[#E8E6E6] text-[#555555] text-[11px] font-medium whitespace-nowrap">
                {{ b.ownership === 'FRANQUICIA' ? 'Franquicia' : 'Propia' }}
              </span>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2 pt-1 text-xs">
            <div class="min-w-0">
              <span class="text-[11px] text-[#8C8C8C] block">Gerente / Socio</span>
              <p class="text-[#111111] font-medium truncate">{{ b.managerName }}</p>
              <p class="text-[11px] text-[#8C8C8C] truncate">{{ b.franchiseeName }}</p>
            </div>
            <div class="min-w-0">
              <span class="text-[11px] text-[#8C8C8C] block">Auditor asignado</span>
              <p class="text-[#555555] truncate">{{ b.assignedAuditorName }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Desktop Table View -->
      <div class="hidden md:block overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="border-b border-[#EFEFEF] text-[11px] font-medium text-[#8C8C8C]">
              <th class="py-3.5 px-5">Sucursal</th>
              <th class="py-3.5 px-4">Ciudad</th>
              <th class="py-3.5 px-4">Tipo</th>
              <th class="py-3.5 px-4">Modelo</th>
              <th class="py-3.5 px-4">Franquiciatario / Gerente</th>
              <th class="py-3.5 px-5">Auditor asignado</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#F3F1F1] text-[13px]">
            <tr v-for="b in pagination.paginatedItems.value" :key="b.id" class="hover:bg-[#FAF9F9]">
              <td class="py-3.5 px-5 font-medium text-[#111111] whitespace-nowrap">
                {{ b.name }}
                <span class="font-mono text-[11px] text-[#8C8C8C] ml-1.5">{{ b.code }}</span>
              </td>
              <td class="py-3.5 px-4 text-xs text-[#555555] whitespace-nowrap">{{ b.city }}</td>
              <td class="py-3.5 px-4 text-xs">
                <span class="px-2.5 py-1 rounded-full bg-[#F1F0F0] text-[#111111] font-medium whitespace-nowrap">
                  {{ b.type === 'FOOD_COURT' ? 'Food Court' : 'Con Comedor' }}
                </span>
              </td>
              <td class="py-3.5 px-4 text-xs font-medium text-[#555555] whitespace-nowrap">
                {{ b.ownership === 'FRANQUICIA' ? 'Franquicia' : 'Propia' }}
              </td>
              <td class="py-3.5 px-4 text-xs">
                <p class="font-medium text-[#111111]">{{ b.franchiseeName }}</p>
                <p class="text-[#8C8C8C]">{{ b.managerName }}</p>
              </td>
              <td class="py-3.5 px-5 text-xs text-[#555555]">{{ b.assignedAuditorName }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <CommonTablePagination
        v-model:page="pagination.page.value"
        v-model:page-size="pagination.pageSize.value"
        :total-items="pagination.totalItems.value"
        :total-pages="pagination.totalPages.value"
        :range-start="pagination.rangeStart.value"
        :range-end="pagination.rangeEnd.value"
      />
    </div>

    <!-- Modal Create Branch (Nuxt UI) -->
    <UModal v-model:open="showCreateModal" title="Nueva Sucursal" description="Registra una nueva unidad operativa en tu workspace.">
      <template #body>
        <form id="create-branch-form" class="space-y-4" @submit.prevent="handleCreate">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <UFormField label="Nombre" required class="sm:col-span-2">
              <UInput v-model="form.name" required placeholder="Ej. Apodaca Centro" size="md" class="w-full" />
            </UFormField>
            <UFormField label="Código">
              <UInput v-model="form.code" placeholder="Apoda" size="md" class="w-full" />
            </UFormField>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <UFormField label="Ciudad">
              <UInput v-model="form.city" placeholder="Monterrey" size="md" class="w-full" />
            </UFormField>
            <UFormField label="Tipo de unidad">
              <USelect v-model="form.type" :items="branchTypeOptions" value-key="value" size="md" class="w-full" />
            </UFormField>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <UFormField label="Modelo">
              <USelect v-model="form.ownership" :items="ownershipOptions" value-key="value" size="md" class="w-full" />
            </UFormField>
            <UFormField label="Auditor asignado">
              <USelect v-model="form.assignedAuditorId" :items="auditorOptions" value-key="value" size="md" class="w-full" />
            </UFormField>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <UFormField label="Franquiciatario">
              <UInput v-model="form.franchiseeName" placeholder="Nombre del socio" size="md" class="w-full" />
            </UFormField>
            <UFormField label="Gerente">
              <UInput v-model="form.managerName" placeholder="Nombre del gerente" size="md" class="w-full" />
            </UFormField>
          </div>
        </form>
      </template>

      <template #footer>
        <div class="flex justify-end gap-2.5 w-full">
          <UButton color="neutral" variant="soft" label="Cancelar" @click="showCreateModal = false" />
          <UButton type="submit" form="create-branch-form" color="primary" class="font-bold !text-white" label="Guardar sucursal" />
        </div>
      </template>
    </UModal>
  </div>
</template>
