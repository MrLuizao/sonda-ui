<script setup lang="ts">
import type { BranchOwnership, BranchType } from '~~/shared/types/audit'

const store = useAuditStore()
const { isLoading } = useViewReady()
const searchQuery = ref('')
const showCreateModal = ref(false)

const form = reactive({
  name: '',
  code: '',
  city: '',
  type: 'CON_COMEDOR' as BranchType,
  ownership: 'FRANQUICIA' as BranchOwnership,
  franchiseeName: '',
  managerName: '',
  assignedAuditorId: 'usr-aud-erika'
})

const auditors = computed(() => store.users.filter(u => u.role === 'auditor'))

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
        class="h-11 px-5 rounded-full bg-[#111111] hover:bg-[#FE6233] text-white text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer"
        @click="showCreateModal = true"
      >
        <span class="w-2 h-2 rounded-full bg-[#87EC1F]" />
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
      <div class="overflow-x-auto">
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
              <td class="py-3.5 px-5 font-medium text-[#111111]">
                {{ b.name }}
                <span class="font-mono text-[11px] text-[#8C8C8C] ml-1.5">{{ b.code }}</span>
              </td>
              <td class="py-3.5 px-4 text-xs text-[#555555]">{{ b.city }}</td>
              <td class="py-3.5 px-4 text-xs">
                <span class="px-2.5 py-1 rounded-full bg-[#F1F0F0] text-[#111111] font-medium">
                  {{ b.type === 'FOOD_COURT' ? 'Food Court' : 'Con Comedor' }}
                </span>
              </td>
              <td class="py-3.5 px-4 text-xs font-medium text-[#555555]">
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

    <!-- Modal Create Branch -->
    <div
      v-if="showCreateModal"
      class="fixed inset-0 z-50 bg-[#111111]/60 backdrop-blur-xs flex items-center justify-center p-4"
      @click.self="showCreateModal = false"
    >
      <div class="bg-white rounded-3xl border border-[#ECEAEA] max-w-lg w-full overflow-hidden">
        <div class="px-6 py-5 border-b border-[#F1F0F0] flex items-center justify-between">
          <h2 class="text-lg font-medium text-[#111111]">Nueva Sucursal</h2>
          <button type="button" class="w-9 h-9 rounded-full bg-[#F5F4F4] flex items-center justify-center cursor-pointer" @click="showCreateModal = false">
            <UIcon name="i-lucide-x" class="w-4 h-4" />
          </button>
        </div>

        <form class="p-6 space-y-3.5" @submit.prevent="handleCreate">
          <div class="grid grid-cols-3 gap-3">
            <div class="col-span-2">
              <label class="block text-xs font-medium text-[#555555] mb-1">Nombre</label>
              <input v-model="form.name" required placeholder="Ej. Apodaca Centro" class="w-full h-10 px-4 rounded-full border border-[#E8E6E6] text-xs">
            </div>
            <div>
              <label class="block text-xs font-medium text-[#555555] mb-1">Código</label>
              <input v-model="form.code" placeholder="Apoda" class="w-full h-10 px-4 rounded-full border border-[#E8E6E6] text-xs">
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-medium text-[#555555] mb-1">Ciudad</label>
              <input v-model="form.city" placeholder="Apodaca" class="w-full h-10 px-4 rounded-full border border-[#E8E6E6] text-xs">
            </div>
            <div>
              <label class="block text-xs font-medium text-[#555555] mb-1">Tipo</label>
              <select v-model="form.type" class="w-full h-10 px-4 rounded-full border border-[#E8E6E6] text-xs bg-white">
                <option value="CON_COMEDOR">Con Comedor</option>
                <option value="FOOD_COURT">Food Court</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-medium text-[#555555] mb-1">Modelo</label>
              <select v-model="form.ownership" class="w-full h-10 px-4 rounded-full border border-[#E8E6E6] text-xs bg-white">
                <option value="FRANQUICIA">Franquicia</option>
                <option value="PROPIA">Propia</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-medium text-[#555555] mb-1">Auditor asignado</label>
              <select v-model="form.assignedAuditorId" class="w-full h-10 px-4 rounded-full border border-[#E8E6E6] text-xs bg-white">
                <option v-for="a in auditors" :key="a.id" :value="a.id">{{ a.name }}</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-medium text-[#555555] mb-1">Franquiciatario</label>
              <input v-model="form.franchiseeName" placeholder="Nombre del socio" class="w-full h-10 px-4 rounded-full border border-[#E8E6E6] text-xs">
            </div>
            <div>
              <label class="block text-xs font-medium text-[#555555] mb-1">Gerente</label>
              <input v-model="form.managerName" placeholder="Nombre del gerente" class="w-full h-10 px-4 rounded-full border border-[#E8E6E6] text-xs">
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button type="button" class="h-10 px-5 rounded-full bg-[#F5F4F4] text-xs font-medium cursor-pointer" @click="showCreateModal = false">
              Cancelar
            </button>
            <button type="submit" class="h-10 px-6 rounded-full bg-[#111111] hover:bg-[#87EC1F] hover:text-[#111111] text-white text-xs font-medium transition-colors cursor-pointer">
              Guardar sucursal
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
