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
        return { label: 'Sobresaliente', dotBg: 'bg-[#87EC1F]', icon: 'i-lucide-check', iconColor: 'text-[#111111]' }
      case 'SALUDABLE':
        return { label: 'Saludable', dotBg: 'bg-[#B9F473]', icon: 'i-lucide-check', iconColor: 'text-[#111111]' }
      case 'EN_RIESGO':
        return { label: 'En riesgo', dotBg: 'bg-[#FFE11B]', icon: 'i-lucide-clock', iconColor: 'text-[#111111]' }
      case 'CRITICA':
        return { label: 'Crítica', dotBg: 'bg-[#FE6233]', icon: 'i-lucide-alert-triangle', iconColor: 'text-white' }
    }
  }
  if (props.remediation) {
    switch (props.remediation) {
      case 'COMPLETADO':
        return { label: 'Subsanado', dotBg: 'bg-[#87EC1F]', icon: 'i-lucide-check', iconColor: 'text-[#111111]' }
      case 'PENDIENTE':
        return { label: 'En proceso', dotBg: 'bg-[#FFE11B]', icon: 'i-lucide-clock', iconColor: 'text-[#111111]' }
      case 'NADA':
        return { label: 'Sin evidencia', dotBg: 'bg-[#E5E3E3]', icon: 'i-lucide-minus', iconColor: 'text-[#555555]' }
    }
  }
  if (props.actionStatus) {
    switch (props.actionStatus) {
      case 'OPEN':
        return { label: 'Pendiente', dotBg: 'bg-[#FFE11B]', icon: 'i-lucide-clock', iconColor: 'text-[#111111]' }
      case 'SUBMITTED':
        return { label: 'Por validar', dotBg: 'bg-[#111111]', icon: 'i-lucide-eye', iconColor: 'text-white' }
      case 'APPROVED':
        return { label: 'Aprobado', dotBg: 'bg-[#87EC1F]', icon: 'i-lucide-check', iconColor: 'text-[#111111]' }
      case 'REJECTED':
        return { label: 'Rechazado', dotBg: 'bg-[#FE6233]', icon: 'i-lucide-x', iconColor: 'text-white' }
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
