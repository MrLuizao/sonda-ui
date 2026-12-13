interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
  prompt(): Promise<void>
}

const DISMISS_KEY = 'sonda_pwa_install_dismissed_v1'

const deferredPrompt = ref<BeforeInstallPromptEvent | null>(null)
const isInstalled = ref(false)
const isIos = ref(false)
const bannerDismissed = ref(false)
const showIosGuide = ref(false)
let initialized = false

export function usePwaInstall() {
  const nuxtApp = useNuxtApp()

  function initListeners() {
    if (initialized || !import.meta.client) return
    initialized = true

    const nav = window.navigator as Navigator & { standalone?: boolean }
    const standaloneMatch = window.matchMedia?.('(display-mode: standalone)').matches
    isInstalled.value = Boolean(standaloneMatch || nav.standalone === true)

    const ua = nav.userAgent || ''
    isIos.value = /iPhone|iPad|iPod/i.test(ua) && !('MSStream' in window)

    try {
      bannerDismissed.value = localStorage.getItem(DISMISS_KEY) === '1'
    } catch {
      bannerDismissed.value = false
    }

    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault()
      deferredPrompt.value = event as BeforeInstallPromptEvent
    })

    window.addEventListener('appinstalled', () => {
      isInstalled.value = true
      deferredPrompt.value = null
      showIosGuide.value = false
    })
  }

  onMounted(() => {
    initListeners()
  })

  const canInstallNative = computed(() => {
    const pwa = nuxtApp.$pwa
    return Boolean(!isInstalled.value && (deferredPrompt.value || pwa?.showInstallPrompt))
  })

  const canInstall = computed(() => {
    if (isInstalled.value) return false
    return canInstallNative.value || isIos.value
  })

  const showBanner = computed(() => canInstall.value && !bannerDismissed.value)

  const needRefresh = computed(() => Boolean(nuxtApp.$pwa?.needRefresh))

  async function installApp() {
    if (isInstalled.value) return
    const pwa = nuxtApp.$pwa

    if (deferredPrompt.value) {
      await deferredPrompt.value.prompt()
      const choice = await deferredPrompt.value.userChoice
      if (choice.outcome === 'accepted') {
        isInstalled.value = true
      }
      deferredPrompt.value = null
      return
    }

    if (pwa?.install) {
      await pwa.install()
      return
    }

    if (isIos.value) {
      showIosGuide.value = true
    }
  }

  function dismissBanner() {
    bannerDismissed.value = true
    if (import.meta.client) {
      try {
        localStorage.setItem(DISMISS_KEY, '1')
      } catch {
        // Ignore storage errors
      }
    }
  }

  async function applyUpdate() {
    await nuxtApp.$pwa?.updateServiceWorker(true)
  }

  return {
    isInstalled,
    isIos,
    canInstall,
    canInstallNative,
    showBanner,
    showIosGuide,
    needRefresh,
    installApp,
    dismissBanner,
    applyUpdate
  }
}
