// Safe wrapper for Google Analytics 4 events

declare global {
  interface Window {
    gtag: (...args: any[]) => void
  }
}

export const trackEvent = (
  eventName: string,
  parameters?: Record<string, any>
) => {
  if (typeof window === 'undefined') return
  if (!window.gtag) return
  window.gtag('event', eventName, parameters)
}

export const analytics = {
  // Landing page
  ctaClicked: (buttonName: string) =>
    trackEvent('cta_clicked', { button_name: buttonName }),

  // Auth
  signupStarted: (provider: string) =>
    trackEvent('signup_started', { provider }),
  loginCompleted: (provider: string) =>
    trackEvent('login_completed', { provider }),

  // Editor
  editorOpened: (pageId: string) =>
    trackEvent('editor_opened', { page_id: pageId }),
  pagePublished: (pageId: string) =>
    trackEvent('page_published', { page_id: pageId }),
  pageUnpublished: (pageId: string) =>
    trackEvent('page_unpublished', { page_id: pageId }),

  // Public page
  publicPageViewed: (username: string, slug: string) =>
    trackEvent('public_page_viewed', { username, slug }),
  publicPageCTAClicked: (button: string) =>
    trackEvent('public_page_cta_clicked', { button }),
  publicPageShared: (method: string) =>
    trackEvent('public_page_shared', { method }),
}
