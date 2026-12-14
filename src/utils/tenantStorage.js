const TENANT_STORAGE_KEY = 'coop.tenant'
const PLATFORM_STORAGE_KEY = 'coop.platform'
const PRICING_STORAGE_KEY = 'coop.pricing-requests'

export function loadTenant() {
  try {
    const savedTenant = window.localStorage.getItem(TENANT_STORAGE_KEY)
    return savedTenant ? JSON.parse(savedTenant) : null
  } catch (error) {
    console.error('Could not load the saved Coop workspace.', error)
    return null
  }
}

export function saveTenant(tenant) {
  try {
    window.localStorage.setItem(TENANT_STORAGE_KEY, JSON.stringify(tenant))
    return true
  } catch (error) {
    console.error('Could not save the Coop workspace.', error)
    return false
  }
}

export function loadPlatformData() {
  try {
    return JSON.parse(window.localStorage.getItem(PLATFORM_STORAGE_KEY) || '{}')
  } catch (error) {
    console.error('Could not load platform demo data.', error)
    return {}
  }
}

export function savePlatformData(data) {
  try {
    window.localStorage.setItem(PLATFORM_STORAGE_KEY, JSON.stringify(data))
    return true
  } catch (error) {
    console.error('Could not save platform demo data.', error)
    return false
  }
}

export function savePricingRequest(request) {
  try {
    const requests = JSON.parse(window.localStorage.getItem(PRICING_STORAGE_KEY) || '[]')
    if (!Array.isArray(requests)) throw new Error('Saved pricing requests are not a list.')
    window.localStorage.setItem(PRICING_STORAGE_KEY, JSON.stringify([request, ...requests]))
    return true
  } catch (error) {
    console.error('Could not save pricing request.', error)
    return false
  }
}

export function loadPricingRequests() {
  try {
    const requests = JSON.parse(window.localStorage.getItem(PRICING_STORAGE_KEY) || '[]')
    if (!Array.isArray(requests)) throw new Error('Saved pricing requests are not a list.')
    return requests
  } catch (error) {
    console.error('Could not load pricing requests.', error)
    return []
  }
}
