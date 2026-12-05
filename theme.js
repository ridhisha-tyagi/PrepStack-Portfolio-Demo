/* Apply appearance before first paint; no dataset or credentials are read here. */
(() => {
  const key = 'prepstack-theme'
  let preference = 'system'
  try { const stored = localStorage.getItem(key); if (['light','dark','system'].includes(stored)) preference = stored } catch {}
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  function syncToggle(resolved) {
    const button = document.querySelector('#toggleTheme')
    if (!button) return
    const next = resolved === 'dark' ? 'light' : 'dark'
    button.setAttribute('aria-label', 'Switch to ' + next + ' mode')
    button.title = (preference === 'system' ? 'System appearance (' + resolved + ')' : resolved === 'dark' ? 'Dark appearance' : 'Light appearance') + ' · Switch to ' + next + ' mode'
  }
  function apply() {
    const resolved = preference === 'system' ? (media.matches ? 'dark' : 'light') : preference
    document.documentElement.dataset.theme = resolved
    document.documentElement.style.colorScheme = resolved
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.content = resolved === 'dark' ? '#101425' : '#eef2ff'
    syncToggle(resolved)
  }
  window.prepstackTheme = { get: () => preference, set(value) {
    if (!['light','dark','system'].includes(value)) return false
    preference = value; apply()
    try { localStorage.setItem(key, value); return true } catch { return false }
  } }
  media.addEventListener('change', apply)
  document.addEventListener('DOMContentLoaded', () => {
    apply()
    document.querySelector('#toggleTheme')?.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
      const saved = window.prepstackTheme.set(next)
      const status = document.querySelector('#themeStatus')
      if (status) status.textContent = saved ? (next === 'dark' ? 'Dark' : 'Light') + ' appearance saved.' : 'Appearance changed for this session, but could not be saved. Try again or use Application settings.'
    })
  })
  apply()
})()
