<script setup lang="ts">
import type { Branch } from '~~/shared/types/audit'

const open = defineModel<boolean>('open', { default: false })

const props = withDefaults(defineProps<{
  branch: Branch | null
  showEdit?: boolean
}>(), {
  showEdit: false
})

const emit = defineEmits<{
  edit: [branch: Branch]
  evaluate: [branchId: string]
}>()

const store = useAuditStore()

const branchAudits = computed(() => {
  if (!props.branch) return []
  return store.audits
    .filter(a => a.branchId === props.branch!.id)
    .sort((a, b) => b.auditDate.localeCompare(a.auditDate))
})
</script>

<template>
  <USlideover
    v-model:open="open"
    :title="branch?.name || 'Detalle de sucursal'"
    :description="branch ? `${branch.code} · ${branch.city}` : ''"
  >
    <template #body>
      <div v-if="branch" class="space-y-5">
        <div class="flex flex-wrap items-center gap-2">
          <span class="px-3 py-1 rounded-full bg-[#F1F0F0] text-[#111111] text-xs font-medium">
            {{ branch.type === 'FOOD_COURT' ? 'Food Court' : 'Con Comedor' }}
          </span>
          <span class="px-3 py-1 rounded-full border border-[#E8E6E6] text-[#555555] text-xs font-medium">
            {{ branch.ownership === 'FRANQUICIA' ? 'Franquicia' : 'Propia' }}
          </span>
          <span class="px-3 py-1 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 text-xs font-medium">
            {{ branch.active ? 'Activa' : 'Inactiva' }}
          </span>
        </div>

        <div class="grid grid-cols-1 gap-3 rounded-2xl bg-[#F7F5F5] p-4 text-xs">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[#8C8C8C]">Gerente de sucursal</span>
            <span class="font-semibold text-[#111111]">{{ branch.managerName }}</span>
          </div>
          <div class="flex items-center justify-between gap-2 border-t border-[#ECEAEA] pt-2.5">
            <span class="text-[#8C8C8C]">Franquiciatario / Socio</span>
            <span class="font-semibold text-[#111111]">{{ branch.franchiseeName }}</span>
          </div>
          <div class="flex items-center justify-between gap-2 border-t border-[#ECEAEA] pt-2.5">
            <span class="text-[#8C8C8C]">Supervisor asignado</span>
            <span class="font-semibold text-[#111111]">{{ branch.assignedAuditorName }}</span>
          </div>
          <div class="flex items-center justify-between gap-2 border-t border-[#ECEAEA] pt-2.5">
            <span class="text-[#8C8C8C]">Ciudad / Municipio</span>
            <span class="font-semibold text-[#111111]">{{ branch.city }}</span>
          </div>
        </div>

        <div class="space-y-2.5">
          <h3 class="text-xs font-semibold uppercase tracking-wider text-[#8C8C8C]">
            Auditorías registradas ({{ branchAudits.length }})
          </h3>

          <div v-if="branchAudits.length > 0" class="space-y-2">
            <NuxtLink
              v-for="aud in branchAudits"
              :key="aud.id"
              :to="`/audits/${aud.id}`"
              class="flex items-center justify-between gap-3 p-3 rounded-2xl border border-[#ECEAEA] hover:border-[#111111]/30 bg-white transition-colors"
              @click="open = false"
            >
              <div class="min-w-0">
                <p class="text-xs font-semibold text-[#111111] font-mono">{{ aud.folio }}</p>
                <p class="text-[11px] text-[#8C8C8C] mt-0.5">{{ aud.auditDate }} · {{ aud.auditorName }}</p>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <span class="text-sm font-semibold text-[#111111] tabular-nums">
                  {{ aud.summary.finalPercentage.toFixed(1) }}%
                </span>
                <CommonHealthBadge :health="aud.summary.healthStatus" size="sm" />
              </div>
            </NuxtLink>
          </div>
          <p v-else class="text-xs text-[#8C8C8C] p-4 rounded-2xl bg-[#F7F5F5] text-center">
            Sin auditorías registradas aún para esta sucursal.
          </p>
        </div>
      </div>
    </template>

    <template #footer>
      <div class="flex items-center justify-end gap-2 w-full">
        <UButton color="neutral" variant="soft" label="Cerrar" @click="open = false" />
        <UButton
          v-if="showEdit && branch"
          color="primary"
          icon="i-lucide-pencil"
          class="font-bold !text-white"
          label="Editar sucursal"
          @click="open = false; emit('edit', branch)"
        />
        <UButton
          v-else-if="branch"
          color="primary"
          icon="i-lucide-clipboard-plus"
          class="font-bold !text-white"
          label="Nueva auditoría"
          @click="open = false; emit('evaluate', branch.id)"
        />
      </div>
    </template>
  </USlideover>
</template>
