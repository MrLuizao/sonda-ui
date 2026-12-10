<script setup lang="ts">
import type { PhotoEvidence } from '~~/shared/types/audit'

const props = withDefaults(defineProps<{
  photos: PhotoEvidence[]
  label?: string
  readonly?: boolean
  badgeText?: string
  branchName?: string
}>(), {
  label: 'Agregar foto',
  readonly: false,
  badgeText: '',
  branchName: ''
})

const emit = defineEmits<{
  'update:photos': [photos: PhotoEvidence[]]
}>()

const store = useAuditStore()
const { isCompressing, processFiles } = usePhotoCapture()
const fileInput = ref<HTMLInputElement | null>(null)
const previewPhoto = ref<PhotoEvidence | null>(null)

async function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  if (!input.files || input.files.length === 0) return
  const added = await processFiles(input.files, store.isOfflineSimulated, {
    enabled: store.organization.features.photoWatermark,
    branchName: props.branchName || store.organization.name,
    stage: props.badgeText || 'EVIDENCIA'
  })
  emit('update:photos', [...props.photos, ...added])
  input.value = ''
}

function removePhoto(photoId: string) {
  emit('update:photos', props.photos.filter(p => p.id !== photoId))
}
</script>

<template>
  <div class="space-y-2">
    <div class="flex flex-wrap items-center gap-2.5">
      <div
        v-for="photo in photos"
        :key="photo.id"
        class="relative group w-20 h-20 rounded-2xl overflow-hidden border border-[#E8E6E6] bg-[#F1F0F0] shrink-0"
      >
        <button
          type="button"
          class="w-full h-full block cursor-pointer"
          :aria-label="`Ver evidencia ${photo.caption || ''}`"
          @click="previewPhoto = photo"
        >
          <img
            :src="photo.dataUrl"
            :alt="photo.caption || 'Evidencia fotográfica'"
            class="w-full h-full object-cover"
          >
        </button>

        <span
          v-if="badgeText"
          class="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-[#111111]/85 text-white"
        >
          {{ badgeText }}
        </span>

        <span
          v-if="photo.pendingSync"
          class="absolute top-1 left-1 w-4 h-4 rounded-full bg-[#FFE11B] text-[#111111] flex items-center justify-center"
          title="Pendiente de sincronizar"
        >
          <UIcon name="i-lucide-cloud-off" class="w-2.5 h-2.5" />
        </span>

        <button
          v-if="!readonly"
          type="button"
          class="absolute top-1 right-1 w-6 h-6 rounded-full bg-[#111111]/80 text-white flex items-center justify-center hover:bg-[#FE6233] transition-colors cursor-pointer"
          aria-label="Eliminar foto"
          @click="removePhoto(photo.id)"
        >
          <UIcon name="i-lucide-x" class="w-3.5 h-3.5" />
        </button>
      </div>

      <button
        v-if="!readonly"
        type="button"
        :disabled="isCompressing"
        class="h-20 px-4 rounded-2xl border-2 border-dashed border-[#D8D5D5] hover:border-[#111111] hover:bg-white text-[#555555] hover:text-[#111111] flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors cursor-pointer min-w-[96px]"
        @click="fileInput?.click()"
      >
        <UIcon
          :name="isCompressing ? 'i-lucide-loader-2' : 'i-lucide-camera'"
          class="w-5 h-5"
          :class="{ 'animate-spin': isCompressing }"
        />
        <span>{{ isCompressing ? 'Procesando...' : label }}</span>
      </button>

      <input
        ref="fileInput"
        type="file"
        accept="image/*"
        capture="environment"
        multiple
        class="hidden"
        @change="onFileChange"
      >
    </div>

    <!-- Lightbox Modal -->
    <div
      v-if="previewPhoto"
      class="fixed inset-0 z-50 bg-[#111111]/75 backdrop-blur-xs flex items-center justify-center p-4"
      @click.self="previewPhoto = null"
    >
      <div class="bg-white rounded-3xl max-w-2xl w-full overflow-hidden border border-[#ECEAEA]">
        <div class="px-5 py-4 border-b border-[#F1F0F0] flex items-center justify-between">
          <p class="text-sm font-medium text-[#111111] truncate">
            {{ previewPhoto.caption || 'Evidencia fotográfica' }}
          </p>
          <button
            type="button"
            class="w-9 h-9 rounded-full bg-[#F5F4F4] hover:bg-[#EAE8E8] flex items-center justify-center cursor-pointer"
            aria-label="Cerrar vista previa"
            @click="previewPhoto = null"
          >
            <UIcon name="i-lucide-x" class="w-4 h-4 text-[#111111]" />
          </button>
        </div>
        <div class="bg-[#F7F5F5] p-5 flex items-center justify-center max-h-[75vh] overflow-auto">
          <img
            :src="previewPhoto.dataUrl"
            :alt="previewPhoto.caption || 'Evidencia'"
            class="max-h-[65vh] rounded-2xl object-contain"
          >
        </div>
      </div>
    </div>
  </div>
</template>
