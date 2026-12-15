const EVENT_NAME = 'restaurant-demo-update'

export function subscribeToUpdates(callback) {
  const handleUpdate = (event) => callback(event.detail)
  const handleStorage = (event) => {
    if (event.key === 'restaurant-demo-update' && event.newValue) {
      callback(JSON.parse(event.newValue))
    }
  }
  window.addEventListener(EVENT_NAME, handleUpdate)
  window.addEventListener('storage', handleStorage)
  return () => {
    window.removeEventListener(EVENT_NAME, handleUpdate)
    window.removeEventListener('storage', handleStorage)
  }
}

export function publishUpdate(type, data) {
  const update = { type, data, at: Date.now() }
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: update }))
  localStorage.setItem('restaurant-demo-update', JSON.stringify(update))
}
