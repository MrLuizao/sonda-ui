<script setup lang="ts">
import type { HealthStatus, RemediationStatus, ActionItemStatus } from '~~/shared/types/audit'

const props = defineProps<{
  health?: HealthStatus
  remediation?: RemediationStatus
  actionStatus?: ActionItemStatus
  size?: 'sm' | 'md'
}>()

const badge = computed(() => {
  if (props.health) {
    switch (props.health) {
      case 'SOBRESALIENTE':
        return { label: 'Sobresaliente', dotBg: 'bg-emerald-500/15 border border-emerald-500/35', icon: 'i-lucide-check', iconColor: 'text-emerald-700 dark:text-emerald-400' }
      case 'SALUDABLE':
        return { label: 'Saludable', dotBg: 'bg-teal-500/15 border border-teal-500/35', icon: 'i-lucide-check', iconColor: 'text-teal-700 dark:text-teal-400' }
      case 'EN_RIESGO':
        return { label: 'En riesgo', dotBg: 'bg-amber-500/15 border border-amber-500/35', icon: 'i-lucide-clock', iconColor: 'text-amber-700 dark:text-amber-400' }
      case 'CRITICA':
        return { label: 'Crítica', dotBg: 'bg-rose-500/15 border border-rose-500/35', icon: 'i-lucide-alert-triangle', iconColor: 'text-rose-700 dark:text-rose-400' }
    }
  }
  if (props.remediation) {
    switch (props.remediation) {
      case 'COMPLETADO':
        return { label: 'Subsanado', dotBg: 'bg-emerald-500/15 border border-emerald-500/35', icon: 'i-lucide-check', iconColor: 'text-emerald-700 dark:text-emerald-400' }
      case 'PENDIENTE':
        return { label: 'En proceso', dotBg: 'bg-amber-500/15 border border-amber-500/35', icon: 'i-lucide-clock', iconColor: 'text-amber-700 dark:text-amber-400' }
      case 'NADA':
        return { label: 'Sin evidencia', dotBg: 'bg-[#EFEFEF] dark:bg-[#2A2727]', icon: 'i-lucide-minus', iconColor: 'text-[#666666] dark:text-[#A8A29E]' }
    }
  }
  if (props.actionStatus) {
    switch (props.actionStatus) {
      case 'OPEN':
        return { label: 'Pendiente', dotBg: 'bg-amber-500/15 border border-amber-500/35', icon: 'i-lucide-clock', iconColor: 'text-amber-700 dark:text-amber-400' }
      case 'SUBMITTED':
        return { label: 'Por validar', dotBg: 'bg-[#FE6233]/15 border border-[#FE6233]/35', icon: 'i-lucide-eye', iconColor: 'text-[#C23B15] dark:text-[#FF8A65]' }
      case 'APPROVED':
        return { label: 'Aprobado', dotBg: 'bg-emerald-500/15 border border-emerald-500/35', icon: 'i-lucide-check', iconColor: 'text-emerald-700 dark:text-emerald-400' }
      case 'REJECTED':
        return { label: 'Rechazado', dotBg: 'bg-rose-500/15 border border-rose-500/35', icon: 'i-lucide-x', iconColor: 'text-rose-700 dark:text-rose-400' }
    }
  }
  return { label: '', dotBg: 'bg-[#EFEFEF]', icon: 'i-lucide-circle', iconColor: 'text-[#555555]' }
})
</script>

<template>
  <span class="inline-flex items-center gap-2 whitespace-nowrap text-[#111111]" :class="size === 'sm' ? 'text-xs' : 'text-[13px]'">
    <span
      class="inline-flex items-center justify-center rounded-full shrink-0"
      :class="[badge.dotBg, size === 'sm' ? 'w-5 h-5' : 'w-6 h-6']"
    >
      <UIcon :name="badge.icon" :class="[badge.iconColor, size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5']" />
    </span>
    <span class="font-medium">{{ badge.label }}</span>
  </span>
</template>
