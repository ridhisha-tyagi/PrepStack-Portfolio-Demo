/* Apply appearance before first paint; no dataset or credentials are read here. */
(() => {
  const key = 'prepstack-theme'
  let preference = 'system'
  try { const stored = localStorage.getItem(key); if (['light','dark','system'].includes(stored)) preference = stored } catch {}
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  function apply() {
    const resolved = preference === 'system' ? (media.matches ? 'dark' : 'light') : preference
    document.documentElement.dataset.theme = resolved
    document.documentElement.style.colorScheme = resolved
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.content = resolved === 'dark' ? '#181818' : '#f5f5f5'
  }
  window.prepstackTheme = { get: () => preference, set(value) {
    if (!['light','dark','system'].includes(value)) return false
    preference = value; apply()
    try { localStorage.setItem(key, value); return true } catch { return false }
  } }
  media.addEventListener('change', apply)
  apply()
})()
