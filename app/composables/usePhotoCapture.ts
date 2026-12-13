import imageCompression from 'browser-image-compression'
import type { PhotoEvidence } from '~~/shared/types/audit'

export interface PhotoWatermarkOptions {
  enabled: boolean
  branchName?: string
  stage?: string
}

export function usePhotoCapture() {
  const isCompressing = ref(false)
  const store = useAuditStore()
  const { isStorageEnabled, uploadPhotoToStorage } = useFirebaseSync()

  async function processFiles(
    files: FileList | File[],
    isOffline = false,
    watermark?: PhotoWatermarkOptions
  ): Promise<PhotoEvidence[]> {
    isCompressing.value = true
    const results: PhotoEvidence[] = []

    try {
      for (const file of Array.from(files)) {
        let targetFile: Blob = file
        try {
          targetFile = await imageCompression(file, {
            maxSizeMB: 0.08,
            maxWidthOrHeight: 960,
            useWebWorker: true
          })
        } catch {
          targetFile = file
        }

        const rawDataUrl = await blobToDataUrl(targetFile)
        const now = new Date()
        const finalDataUrl = watermark?.enabled
          ? await applyVerificationWatermark(rawDataUrl, {
              branchName: watermark.branchName || 'Sucursal',
              stage: watermark.stage || 'EVIDENCIA',
              timestamp: `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`
            })
          : rawDataUrl

        const photoId = `ph-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
        let resolvedUrl = finalDataUrl
        let pendingSync = isOffline

        // Upload to Firebase Storage when Storage is enabled (Blaze); on Spark free plan keep compressed dataUrl inside Firestore
        if (!isOffline && isStorageEnabled.value) {
          const uploadedUrl = await uploadPhotoToStorage(
            store.organization.id,
            watermark?.branchName?.toLowerCase().replace(/\s+/g, '-') || 'general',
            photoId,
            finalDataUrl
          )
          if (uploadedUrl) {
            resolvedUrl = uploadedUrl
            pendingSync = false
          }
        }

        results.push({
          id: photoId,
          dataUrl: resolvedUrl,
          caption: file.name.replace(/\.[^.]+$/, ''),
          takenAt: now.toISOString(),
          pendingSync
        })
      }
    } finally {
      isCompressing.value = false
    }

    return results
  }

  return {
    isCompressing,
    processFiles
  }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'))
    reader.readAsDataURL(blob)
  })
}

async function applyVerificationWatermark(
  dataUrl: string,
  meta: { branchName: string; stage: string; timestamp: string }
): Promise<string> {
  return await new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      const width = img.naturalWidth || 960
      const height = img.naturalHeight || 640
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(dataUrl)
        return
      }

      ctx.drawImage(img, 0, 0, width, height)

      // Discreet bottom verification strip
      const barHeight = Math.max(36, Math.round(height * 0.068))
      ctx.fillStyle = 'rgba(17, 17, 17, 0.78)'
      ctx.fillRect(0, height - barHeight, width, barHeight)

      // Lime verification dot
      const dotRadius = Math.max(4, Math.round(barHeight * 0.14))
      const padX = Math.max(14, Math.round(width * 0.02))
      ctx.fillStyle = '#FE6233'
      ctx.beginPath()
      ctx.arc(padX + dotRadius, height - barHeight / 2, dotRadius, 0, Math.PI * 2)
      ctx.fill()

      const fontSize = Math.max(12, Math.round(barHeight * 0.42))
      ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`
      ctx.fillStyle = '#FFFFFF'
      ctx.textBaseline = 'middle'

      const text = `SONDA VERIFIED · ${meta.stage} · ${meta.branchName} · ${meta.timestamp}`
      ctx.fillText(text, padX + dotRadius * 2 + 10, height - barHeight / 2)

      resolve(canvas.toDataURL('image/jpeg', 0.86))
    }
    img.onerror = () => resolve(dataUrl)
    img.src = dataUrl
  })
}
