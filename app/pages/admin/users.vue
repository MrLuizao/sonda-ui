<script setup lang="ts">
import type { AppUser, UserRole } from '~~/shared/types/audit'
import { getRoleMeta } from '~~/shared/utils/permissions'

const store = useAuditStore()
const { isLoading } = useViewReady()
const showModal = ref(false)
const editingUserId = ref<string | null>(null)
const userToDelete = ref<AppUser | null>(null)
const showDeleteModal = ref(false)
const detailUser = ref<AppUser | null>(null)
const showDetailDrawer = ref(false)

function openUserDetail(user: AppUser) {
  detailUser.value = user
  showDetailDrawer.value = true
}

const detailUserBranches = computed(() => {
  if (!detailUser.value || detailUser.value.branchIds.length === 0) return []
  return store.branches.filter(b => detailUser.value!.branchIds.includes(b.id))
})

const detailUserAuditsCount = computed(() => {
  if (!detailUser.value) return 0
  return store.audits.filter(a => a.auditorId === detailUser.value!.id).length
})
const usersList = computed(() => store.users)
const pagination = usePagination(usersList, 5)

const form = reactive({
  name: '',
  email: '',
  role: 'branch_manager' as UserRole,
  branchId: store.branches[0]?.id ?? ''
})

const isEditingSelf = computed(() =>
  Boolean(editingUserId.value && editingUserId.value === store.currentUser.id)
)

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

function openCreateUser() {
  editingUserId.value = null
  form.name = ''
  form.email = ''
  form.role = 'branch_manager'
  form.branchId = store.branches[0]?.id ?? ''
  showModal.value = true
}

function openEditUser(user: AppUser) {
  editingUserId.value = user.id
  form.name = user.name
  form.email = user.email
  form.role = user.role
  form.branchId = user.branchIds[0] ?? store.branches[0]?.id ?? ''
  showModal.value = true
}

function handleSaveUser() {
  if (!form.name.trim() || !form.email.trim()) return
  const payload = {
    name: form.name.trim(),
    email: form.email.trim(),
    role: form.role,
    branchIds: (form.role === 'super_admin' || form.role === 'org_admin')
      ? []
      : (form.branchId ? [form.branchId] : [])
  }

  if (editingUserId.value) {
    store.updateUser(editingUserId.value, payload)
  } else {
    store.addUser({ ...payload, active: true })
  }
  editingUserId.value = null
  showModal.value = false
}

function promptDeleteUser(user: AppUser) {
  if (user.id === store.currentUser.id) return
  userToDelete.value = user
  showDeleteModal.value = true
}

function confirmDeleteUser() {
  if (!userToDelete.value) return
  store.deleteUser(userToDelete.value.id)
  userToDelete.value = null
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

      <button type="button"
        class="h-11 px-5 rounded-full bg-[#FE6233] hover:bg-[#E55025] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
        @click="openCreateUser">
        <UIcon name="i-lucide-plus" class="w-4 h-4" />
        <span>Nuevo usuario</span>
      </button>
    </div>

    <div class="nodus-card overflow-hidden">
      <!-- Mobile Cards View -->
      <div class="md:hidden divide-y divide-[#F3F1F1]">
        <div v-for="u in pagination.paginatedItems.value" :key="`mob-${u.id}`" class="p-4 space-y-2.5">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <p class="font-medium text-sm text-[#111111] truncate">{{ u.name }}</p>
              <p class="text-xs font-mono text-[#8C8C8C] truncate mt-0.5">{{ u.email }}</p>
            </div>
            <span v-if="store.currentUser.id === u.id"
              class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 shrink-0 select-none">
              <span class="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
              Activo
            </span>
          </div>
          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="text-[11px] font-medium px-2.5 py-0.5 rounded-full whitespace-nowrap"
              :class="u.role === 'super_admin' ? 'bg-[#FE6233] text-white font-semibold' : 'bg-[#F1F0F0] text-[#111111]'">
              {{ getRoleMeta(u.role).label }}
            </span>
            <span class="text-[#8C8C8C] whitespace-nowrap">
              {{ u.branchIds.length === 0 ? `Todas (${store.branches.length})` : `${u.branchIds.length} unidad(es)` }}
            </span>
          </div>
          <div class="flex items-center justify-end gap-1.5 pt-2 border-t border-[#F3F1F1]">
            <button type="button"
              class="h-8 px-3 rounded-full bg-[#F5F4F4] hover:bg-[#111111] hover:text-white text-[#111111] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              @click="openUserDetail(u)">
              <UIcon name="i-lucide-eye" class="w-3.5 h-3.5" />
              <span>Ver</span>
            </button>
            <button type="button"
              class="h-8 px-3 rounded-full bg-[#F5F4F4] hover:bg-[#111111] hover:text-white text-[#111111] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              @click="openEditUser(u)">
              <UIcon name="i-lucide-pencil" class="w-3.5 h-3.5" />
              <span>Editar</span>
            </button>
            <button v-if="store.currentUser.id !== u.id" type="button"
              class="h-8 px-3 rounded-full bg-[#F5F4F4] hover:bg-[#E11D48] hover:text-white text-[#E11D48] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              @click="promptDeleteUser(u)">
              <UIcon name="i-lucide-trash-2" class="w-3.5 h-3.5" />
              <span>Eliminar</span>
            </button>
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
              <th class="py-3.5 px-5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#F3F1F1] text-[13px]">
            <tr v-for="u in pagination.paginatedItems.value" :key="u.id" class="hover:bg-[#FAF9F9] cursor-pointer" @click="openUserDetail(u)">
              <td class="py-3.5 px-5 font-medium text-[#111111]">
                <div class="flex items-center gap-2">
                  <span>{{ u.name }}</span>
                  <span v-if="store.currentUser.id === u.id"
                    class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 select-none">
                    <span class="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                    Activo
                  </span>
                </div>
              </td>
              <td class="py-3.5 px-4 text-xs font-mono text-[#555555]">{{ u.email }}</td>
              <td class="py-3.5 px-4">
                <span class="text-xs font-medium px-3 py-1 rounded-full whitespace-nowrap"
                  :class="u.role === 'super_admin' ? 'bg-[#FE6233] text-white font-semibold' : 'bg-[#F1F0F0] text-[#111111]'">
                  {{ getRoleMeta(u.role).label }}
                </span>
              </td>
              <td class="py-3.5 px-4 text-xs text-[#555555] whitespace-nowrap">
                {{ u.branchIds.length === 0 ? `Todas (${store.branches.length} unidades)` : `${u.branchIds.length}
                unidad(es)` }}
              </td>
              <td class="py-3.5 px-5 text-right" @click.stop>
                <div class="inline-flex items-center gap-1">
                  <button type="button"
                    class="w-8 h-8 rounded-full hover:bg-[#F1F0F0] text-[#555555] hover:text-[#111111] inline-flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Ver detalles de usuario" title="Ver detalles" @click="openUserDetail(u)">
                    <UIcon name="i-lucide-eye" class="w-4 h-4" />
                  </button>
                  <button type="button"
                    class="w-8 h-8 rounded-full hover:bg-[#F1F0F0] text-[#555555] hover:text-[#111111] inline-flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Editar usuario" title="Editar usuario" @click="openEditUser(u)">
                    <UIcon name="i-lucide-pencil" class="w-4 h-4" />
                  </button>
                  <button v-if="store.currentUser.id !== u.id" type="button"
                    class="w-8 h-8 rounded-full hover:bg-[#FFF1F2] dark:hover:bg-[#E11D48]/15 text-[#8C8C8C] hover:text-[#E11D48] inline-flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Eliminar usuario" title="Eliminar usuario" @click="promptDeleteUser(u)">
                    <UIcon name="i-lucide-trash-2" class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <CommonTablePagination v-model:page="pagination.page.value" v-model:page-size="pagination.pageSize.value"
        :total-items="pagination.totalItems.value" :total-pages="pagination.totalPages.value"
        :range-start="pagination.rangeStart.value" :range-end="pagination.rangeEnd.value" />
    </div>

    <UModal v-model:open="showModal" :title="editingUserId ? 'Editar Usuario' : 'Invitar Usuario'"
      :description="editingUserId ? 'Actualiza el rol o alcance de sucursales de esta cuenta.' : 'Asigna un rol y alcance de sucursales en tu organización.'"
      :dismissible="false" :close="false">
      <template #body>
        <form id="create-user-form" class="space-y-4" @submit.prevent="handleSaveUser">
          <UFormField label="Nombre completo" required>
            <UInput v-model="form.name" required placeholder="Ej. Ana García" size="md" class="w-full" />
          </UFormField>
          <UFormField label="Correo electrónico" required>
            <UInput v-model="form.email" type="email" required placeholder="ana@empresa.mx" size="md" class="w-full" />
          </UFormField>
          <UFormField label="Rol" :hint="isEditingSelf ? '' : undefined"
            :description="isEditingSelf ? 'No puedes cambiar tu propio rol para evitar perder acceso a la administración.' : undefined">
            <USelect v-model="form.role" :items="roleOptions" value-key="value" size="md" :disabled="isEditingSelf"
              class="w-full" />
          </UFormField>
          <UFormField v-if="form.role !== 'org_admin' && form.role !== 'super_admin'" label="Sucursal principal">
            <USelect v-model="form.branchId" :items="branchOptions" value-key="value" size="md" class="w-full" />
          </UFormField>
        </form>
      </template>

      <template #footer>
        <div class="flex justify-end gap-2.5 w-full">
          <UButton color="neutral" variant="soft" label="Cancelar" @click="showModal = false" />
          <UButton type="submit" form="create-user-form" color="primary" class="font-bold !text-white"
            :label="editingUserId ? 'Guardar cambios' : 'Crear cuenta'" />
        </div>
      </template>
    </UModal>

    <CommonConfirmDeleteModal v-model:open="showDeleteModal" title="Eliminar usuario"
      :description="userToDelete ? `Se eliminará la cuenta de ${userToDelete.name} (${userToDelete.email}) del directorio en Firestore.` : ''"
      confirm-label="Eliminar usuario" @confirm="confirmDeleteUser" />

    <!-- User Detail Slideover (Nuxt UI) -->
    <USlideover
      v-model:open="showDetailDrawer"
      :title="detailUser?.name || 'Detalle de usuario'"
      :description="detailUser?.email || ''"
    >
      <template #body>
        <div v-if="detailUser" class="space-y-5">
          <div class="flex flex-wrap items-center gap-2">
            <span
              class="px-3 py-1 rounded-full text-xs font-medium"
              :class="detailUser.role === 'super_admin' ? 'bg-[#FE6233] text-white font-semibold' : 'bg-[#F1F0F0] text-[#111111]'"
            >
              {{ getRoleMeta(detailUser.role).label }}
            </span>
            <span
              v-if="store.currentUser.id === detailUser.id"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25"
            >
              <span class="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
              Sesión activa
            </span>
          </div>

          <div class="rounded-2xl bg-[#F7F5F5] p-4 space-y-2.5 text-xs">
            <p class="font-semibold text-[#111111]">Alcance y permisos del rol</p>
            <p class="text-[#555555] leading-relaxed">{{ getRoleMeta(detailUser.role).description }}</p>
            <div class="flex items-center justify-between pt-2 border-t border-[#ECEAEA]">
              <span class="text-[#8C8C8C]">Auditorías ejecutadas</span>
              <span class="font-semibold text-[#111111] tabular-nums">{{ detailUserAuditsCount }}</span>
            </div>
          </div>

          <div class="space-y-2.5">
            <h3 class="text-xs font-semibold uppercase tracking-wider text-[#8C8C8C]">
              Sucursales asignadas
            </h3>
            <p
              v-if="detailUser.branchIds.length === 0"
              class="text-xs text-[#555555] p-4 rounded-2xl bg-[#F7F5F5]"
            >
              Acceso completo a las <strong class="text-[#111111]">{{ store.branches.length }} sucursales</strong> de {{ store.organization.name }}.
            </p>
            <div v-else class="flex flex-wrap gap-2">
              <span
                v-for="b in detailUserBranches"
                :key="b.id"
                class="px-3 py-1.5 rounded-full bg-[#F7F5F5] border border-[#ECEAEA] text-xs font-medium text-[#111111]"
              >
                {{ b.name }} <span class="text-[#8C8C8C]">· {{ b.city }}</span>
              </span>
            </div>
          </div>
        </div>
      </template>

      <template #footer>
        <div class="flex items-center justify-end gap-2 w-full">
          <UButton color="neutral" variant="soft" label="Cerrar" @click="showDetailDrawer = false" />
          <UButton
            v-if="detailUser"
            color="primary"
            icon="i-lucide-pencil"
            class="font-bold !text-white"
            label="Editar usuario"
            @click="showDetailDrawer = false; openEditUser(detailUser)"
          />
        </div>
      </template>
    </USlideover>
  </div>
</template>
