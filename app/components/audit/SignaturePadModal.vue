<script setup lang="ts">
import SignaturePad from 'signature_pad'
import type { DigitalSignature } from '~~/shared/types/audit'

const props = defineProps<{
  open: boolean
  defaultName: string
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  save: [signature: DigitalSignature]
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const signerName = ref(props.defaultName)
const signerRole = ref('Gerente de Sucursal')
const errorMsg = ref('')
let pad: SignaturePad | null = null

watch(() => props.open, async (isOpen) => {
  if (isOpen) {
    signerName.value = props.defaultName
    errorMsg.value = ''
    await nextTick()
    initPad()
  } else {
    pad?.off()
    pad = null
  }
})

function initPad() {
  const canvas = canvasRef.value
  if (!canvas) return
  const ratio = Math.max(window.devicePixelRatio || 1, 1)
  const rect = canvas.getBoundingClientRect()
  canvas.width = rect.width * ratio
  canvas.height = rect.height * ratio
  const ctx = canvas.getContext('2d')
  if (ctx) ctx.scale(ratio, ratio)
  pad = new SignaturePad(canvas, {
    backgroundColor: '#ffffff',
    penColor: '#111111',
    minWidth: 1.4,
    maxWidth: 3.2
  })
}

function clearPad() {
  pad?.clear()
  errorMsg.value = ''
}

function confirmSignature() {
  if (!signerName.value.trim()) {
    errorMsg.value = 'Ingresa el nombre completo del gerente que firma.'
    return
  }
  if (!pad || pad.isEmpty()) {
    errorMsg.value = 'Solicita al gerente trazar su firma en el recuadro.'
    return
  }

  emit('save', {
    name: signerName.value.trim(),
    role: signerRole.value.trim() || 'Gerente de Sucursal',
    dataUrl: pad.toDataURL('image/png'),
    signedAt: new Date().toISOString()
  })
  emit('update:open', false)
}
</script>

<template>
  <div
    v-if="open"
    class="fixed inset-0 z-50 bg-[#111111]/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    @click.self="emit('update:open', false)"
  >
    <div class="bg-white w-full sm:max-w-xl rounded-t-3xl sm:rounded-3xl border border-[#ECEAEA] overflow-hidden">
      <div class="px-6 py-5 border-b border-[#F1F0F0] flex items-center justify-between">
        <div>
          <h3 class="text-lg font-medium text-[#111111]">Firma de Conformidad del Gerente</h3>
          <p class="text-xs text-[#8C8C8C] mt-0.5">Formaliza los resultados y compromisos del periodo.</p>
        </div>
        <button
          type="button"
          class="w-9 h-9 rounded-full bg-[#F5F4F4] hover:bg-[#EAE8E8] flex items-center justify-center cursor-pointer"
          aria-label="Cerrar"
          @click="emit('update:open', false)"
        >
          <UIcon name="i-lucide-x" class="w-4 h-4 text-[#111111]" />
        </button>
      </div>

      <div class="p-6 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-[#555555] mb-1">Nombre completo</label>
            <input
              v-model="signerName"
              type="text"
              placeholder="Ej. Carlos Méndez"
              class="w-full h-11 px-4 rounded-full border border-[#E8E6E6] text-sm focus:outline-none focus:border-[#111111]"
            >
          </div>
          <div>
            <label class="block text-xs font-medium text-[#555555] mb-1">Puesto</label>
            <input
              v-model="signerRole"
              type="text"
              placeholder="Gerente de Sucursal"
              class="w-full h-11 px-4 rounded-full border border-[#E8E6E6] text-sm focus:outline-none focus:border-[#111111]"
            >
          </div>
        </div>

        <div>
          <div class="flex items-center justify-between mb-1.5">
            <label class="text-xs font-medium text-[#555555]">Firma táctil (dedo o lápiz)</label>
            <button
              type="button"
              class="text-xs font-medium text-[#8C8C8C] hover:text-[#111111] flex items-center gap-1 cursor-pointer"
              @click="clearPad"
            >
              <UIcon name="i-lucide-eraser" class="w-3.5 h-3.5" />
              Limpiar trazo
            </button>
          </div>
          <div class="border-2 border-dashed border-[#DFDCDC] rounded-2xl bg-white overflow-hidden touch-none">
            <canvas ref="canvasRef" class="w-full h-48 block cursor-crosshair" />
          </div>
        </div>

        <p v-if="errorMsg" class="text-xs font-medium text-[#FE6233] flex items-center gap-1.5">
          <UIcon name="i-lucide-alert-circle" class="w-4 h-4 shrink-0" />
          {{ errorMsg }}
        </p>

        <div class="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            class="h-11 px-5 rounded-full bg-[#F5F4F4] text-xs font-medium text-[#111111] cursor-pointer"
            @click="emit('update:open', false)"
          >
            Cancelar
          </button>
          <button
            type="button"
            class="h-11 px-6 rounded-full bg-[#111111] hover:bg-[#87EC1F] hover:text-[#111111] text-white text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
            @click="confirmSignature"
          >
            <UIcon name="i-lucide-check" class="w-4 h-4" />
            Guardar firma
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
