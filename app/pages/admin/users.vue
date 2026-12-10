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
        class="h-11 px-5 rounded-full bg-[#111111] hover:bg-[#FE6233] text-white text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer"
        @click="showModal = true"
      >
        <span class="w-2 h-2 rounded-full bg-[#87EC1F]" />
        <span>Nuevo usuario</span>
      </button>
    </div>

    <div class="nodus-card overflow-hidden">
      <div class="overflow-x-auto">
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
                  class="text-xs font-medium px-3 py-1 rounded-full"
                  :class="u.role === 'super_admin' ? 'bg-[#87EC1F] text-[#111111] font-semibold' : 'bg-[#F1F0F0] text-[#111111]'"
                >
                  {{ ROLE_META[u.role].label }}
                </span>
              </td>
              <td class="py-3.5 px-4 text-xs text-[#555555]">
                {{ u.branchIds.length === 0 ? `Todas (${store.branches.length} unidades)` : `${u.branchIds.length} unidad(es)` }}
              </td>
              <td class="py-3.5 px-5 text-right">
                <button
                  type="button"
                  class="h-8 px-3.5 rounded-full text-xs font-medium transition-colors cursor-pointer"
                  :class="store.currentUser.id === u.id ? 'bg-[#87EC1F] text-[#111111] font-semibold' : 'bg-[#F5F4F4] text-[#111111] hover:bg-[#111111] hover:text-white'"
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

    <div
      v-if="showModal"
      class="fixed inset-0 z-50 bg-[#111111]/60 backdrop-blur-xs flex items-center justify-center p-4"
      @click.self="showModal = false"
    >
      <div class="bg-white rounded-3xl border border-[#ECEAEA] max-w-md w-full overflow-hidden">
        <div class="px-6 py-5 border-b border-[#F1F0F0] flex items-center justify-between">
          <h2 class="text-lg font-medium text-[#111111]">Invitar Usuario</h2>
          <button type="button" class="w-9 h-9 rounded-full bg-[#F5F4F4] flex items-center justify-center cursor-pointer" @click="showModal = false">
            <UIcon name="i-lucide-x" class="w-4 h-4" />
          </button>
        </div>

        <form class="p-6 space-y-3.5" @submit.prevent="handleCreateUser">
          <div>
            <label class="block text-xs font-medium text-[#555555] mb-1">Nombre completo</label>
            <input v-model="form.name" required class="w-full h-10 px-4 rounded-full border border-[#E8E6E6] text-xs">
          </div>
          <div>
            <label class="block text-xs font-medium text-[#555555] mb-1">Correo electrónico</label>
            <input v-model="form.email" type="email" required class="w-full h-10 px-4 rounded-full border border-[#E8E6E6] text-xs">
          </div>
          <div>
            <label class="block text-xs font-medium text-[#555555] mb-1">Rol</label>
            <select v-model="form.role" class="w-full h-10 px-4 rounded-full border border-[#E8E6E6] text-xs bg-white">
              <option v-if="store.isSuperAdmin" value="super_admin">Super Admin (Fundere)</option>
              <option value="org_admin">Corporativo</option>
              <option value="auditor">Auditor / Evaluador</option>
              <option value="branch_manager">Gerente de Sucursal</option>
              <option value="franchisee">Franquiciatario</option>
            </select>
          </div>
          <div v-if="form.role !== 'org_admin' && form.role !== 'super_admin'">
            <label class="block text-xs font-medium text-[#555555] mb-1">Sucursal principal</label>
            <select v-model="form.branchId" class="w-full h-10 px-4 rounded-full border border-[#E8E6E6] text-xs bg-white">
              <option v-for="b in store.branches" :key="b.id" :value="b.id">{{ b.name }} ({{ b.city }})</option>
            </select>
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button type="button" class="h-10 px-5 rounded-full bg-[#F5F4F4] text-xs font-medium cursor-pointer" @click="showModal = false">
              Cancelar
            </button>
            <button type="submit" class="h-10 px-6 rounded-full bg-[#111111] hover:bg-[#87EC1F] hover:text-[#111111] text-white text-xs font-medium transition-colors cursor-pointer">
              Crear cuenta
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
