const STORAGE_KEY = 'fogon-y-lena-menu-overrides'
const CHANGE_EVENT = 'fogon-menu-changed'

export function getMenuOverrides() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  } catch {
    return {}
  }
}

export function applyMenuOverrides(items, overrides = getMenuOverrides()) {
  return items.map((item) => {
    const override = overrides[item.id]
    if (!override) return { ...item, available: true }
    const hasPrice = Number.isInteger(override.price) && override.price > 0
    return {
      ...item,
      price: hasPrice ? override.price : item.price,
      pricePending: hasPrice ? false : item.pricePending,
      available: override.available !== false,
    }
  })
}

export function saveMenuOverride(id, changes) {
  const current = getMenuOverrides()
  const next = { ...current, [id]: { ...current[id], ...changes } }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: next }))
  return next
}

export function subscribeToMenuOverrides(onChange) {
  const handleLocal = (event) => onChange(event.detail)
  const handleStorage = (event) => {
    if (event.key === STORAGE_KEY) onChange(getMenuOverrides())
  }
  window.addEventListener(CHANGE_EVENT, handleLocal)
  window.addEventListener('storage', handleStorage)
  return () => {
    window.removeEventListener(CHANGE_EVENT, handleLocal)
    window.removeEventListener('storage', handleStorage)
  }
}
