
const API_BASE_URL = ''

export async function getFemaShelters() {
  const response = await fetch(`${API_BASE_URL}/fema-shelters`)

  if (!response.ok) {
    throw new Error('Failed to retrieve FEMA shelter records')
  }

  return response.json()
}

export async function getShelterReports() {
  const response = await fetch(`${API_BASE_URL}/shelters`)

  if (!response.ok) {
    throw new Error('Failed to retrieve shelter reports')
  }

  return response.json()
}

export async function runSyncComparison(payload) {
  const response = await fetch(`${API_BASE_URL}/api/sync/compare`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || 'Synchronisation comparison failed')
  }

  return result
}

export async function getSyncResults() {
  const response = await fetch(`${API_BASE_URL}/api/sync/results`)

  if (!response.ok) {
    throw new Error('Failed to retrieve synchronisation results')
  }

  return response.json()
}
