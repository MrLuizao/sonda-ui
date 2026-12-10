<script setup lang="ts">
import type { UserRole } from '~~/shared/types/audit'
import { ROLE_META, getDefaultHomeForRole } from '~~/shared/utils/permissions'

const store = useAuditStore()
const router = useRouter()
const { isLoading } = useViewReady()
const showModal = ref(false)
const usersList = computed(() => store.users)
const pagination = usePagination(usersList, 5)

const form = reactive({
  name: '',
  email: '',
  role: 'branch_manager' as UserRole,
  branchId: store.branches[0]?.id ?? ''
})

const roleOptions = computed(() => [
  ...(store.isSuperAdmin ? [{ label: 'Super Admin (Fundere)', value: 'super_admin' }] : []),
  { label: 'Corporativo', value: 'org_admin' },
  { label: 'Auditor / Evaluador', value: 'auditor' },
  { label: 'Gerente de Sucursal', value: 'branch_manager' },
  { label: 'Franquiciatario', value: 'franchisee' }
])

const branchOptions = computed(() =>
  store.branches.map(b => ({ label: `${b.name} (${b.city})`, value: b.id }))
)

function simulateUser(userId: string, role: UserRole) {
  store.setCurrentUser(userId)
  router.push(getDefaultHomeForRole(role))
}

function handleCreateUser() {
  if (!form.name.trim() || !form.email.trim()) return
  store.addUser({
    name: form.name.trim(),
    email: form.email.trim(),
    role: form.role,
    branchIds: (form.role === 'super_admin' || form.role === 'org_admin') ? [] : [form.branchId],
    active: true
  })
  form.name = ''
  form.email = ''
  showModal.value = false
}
</script>

<template>
  <CommonPageSkeleton v-if="isLoading" variant="table" />
  <div v-else class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div>
        <h1 class="text-[28px] sm:text-[34px] font-normal tracking-tight text-[#111111] leading-tight">
          Usuarios y Roles
        </h1>
        <p class="text-sm text-[#8C8C8C] mt-1">
          Accesos diferenciados para Corporativo, Auditores, Gerentes de Sucursal y Franquiciatarios.
        </p>
      </div>

      <button
        type="button"
        class="h-11 px-5 rounded-full bg-[#FE6233] hover:bg-[#E55025] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
        @click="showModal = true"
      >
        <UIcon name="i-lucide-plus" class="w-4 h-4" />
        <span>Nuevo usuario</span>
      </button>
    </div>

    <div class="nodus-card overflow-hidden">
      <!-- Mobile Cards View -->
      <div class="md:hidden divide-y divide-[#F3F1F1]">
        <div
          v-for="u in pagination.paginatedItems.value"
          :key="`mob-${u.id}`"
          class="p-4 space-y-2.5"
        >
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <p class="font-medium text-sm text-[#111111] truncate">{{ u.name }}</p>
              <p class="text-xs font-mono text-[#8C8C8C] truncate mt-0.5">{{ u.email }}</p>
            </div>
            <button
              type="button"
              class="h-8 px-3.5 rounded-full text-xs font-medium transition-colors cursor-pointer shrink-0"
              :class="store.currentUser.id === u.id ? 'bg-[#FE6233] text-white font-semibold' : 'bg-[#F5F4F4] text-[#111111]'"
              @click="simulateUser(u.id, u.role)"
            >
              {{ store.currentUser.id === u.id ? 'Activo' : 'Simular' }}
            </button>
          </div>
          <div class="flex items-center justify-between gap-2 text-xs">
            <span
              class="text-[11px] font-medium px-2.5 py-0.5 rounded-full whitespace-nowrap"
              :class="u.role === 'super_admin' ? 'bg-[#FE6233] text-white font-semibold' : 'bg-[#F1F0F0] text-[#111111]'"
            >
              {{ ROLE_META[u.role].label }}
            </span>
            <span class="text-[#8C8C8C] whitespace-nowrap">
              {{ u.branchIds.length === 0 ? `Todas (${store.branches.length})` : `${u.branchIds.length} unidad(es)` }}
            </span>
          </div>
        </div>
      </div>

      <!-- Desktop Table View -->
      <div class="hidden md:block overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="border-b border-[#EFEFEF] text-[11px] font-medium text-[#8C8C8C]">
              <th class="py-3.5 px-5">Nombre</th>
              <th class="py-3.5 px-4">Correo</th>
              <th class="py-3.5 px-4">Rol</th>
              <th class="py-3.5 px-4">Alcance sucursales</th>
              <th class="py-3.5 px-5 text-right">Probar vista</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#F3F1F1] text-[13px]">
            <tr v-for="u in pagination.paginatedItems.value" :key="u.id" class="hover:bg-[#FAF9F9]">
              <td class="py-3.5 px-5 font-medium text-[#111111]">{{ u.name }}</td>
              <td class="py-3.5 px-4 text-xs font-mono text-[#555555]">{{ u.email }}</td>
              <td class="py-3.5 px-4">
                <span
                  class="text-xs font-medium px-3 py-1 rounded-full whitespace-nowrap"
                  :class="u.role === 'super_admin' ? 'bg-[#FE6233] text-white font-semibold' : 'bg-[#F1F0F0] text-[#111111]'"
                >
                  {{ ROLE_META[u.role].label }}
                </span>
              </td>
              <td class="py-3.5 px-4 text-xs text-[#555555] whitespace-nowrap">
                {{ u.branchIds.length === 0 ? `Todas (${store.branches.length} unidades)` : `${u.branchIds.length} unidad(es)` }}
              </td>
              <td class="py-3.5 px-5 text-right">
                <button
                  type="button"
                  class="h-8 px-3.5 rounded-full text-xs font-medium transition-colors cursor-pointer"
                  :class="store.currentUser.id === u.id ? 'bg-[#FE6233] text-white font-semibold' : 'bg-[#F5F4F4] text-[#111111] hover:bg-[#111111] hover:text-white'"
                  @click="simulateUser(u.id, u.role)"
                >
                  {{ store.currentUser.id === u.id ? 'Activo' : 'Simular' }}
                </button>
              </td>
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

    <UModal v-model:open="showModal" title="Invitar Usuario" description="Asigna un rol y alcance de sucursales en tu organización.">
      <template #body>
        <form id="create-user-form" class="space-y-4" @submit.prevent="handleCreateUser">
          <UFormField label="Nombre completo" required>
            <UInput v-model="form.name" required placeholder="Ej. Ana García" size="md" class="w-full" />
          </UFormField>
          <UFormField label="Correo electrónico" required>
            <UInput v-model="form.email" type="email" required placeholder="ana@empresa.mx" size="md" class="w-full" />
          </UFormField>
          <UFormField label="Rol">
            <USelect v-model="form.role" :items="roleOptions" value-key="value" size="md" class="w-full" />
          </UFormField>
          <UFormField v-if="form.role !== 'org_admin' && form.role !== 'super_admin'" label="Sucursal principal">
            <USelect v-model="form.branchId" :items="branchOptions" value-key="value" size="md" class="w-full" />
          </UFormField>
        </form>
      </template>

      <template #footer>
        <div class="flex justify-end gap-2.5 w-full">
          <UButton color="neutral" variant="soft" label="Cancelar" @click="showModal = false" />
          <UButton type="submit" form="create-user-form" color="primary" class="font-bold !text-white" label="Crear cuenta" />
        </div>
      </template>
    </UModal>
  </div>
</template>
