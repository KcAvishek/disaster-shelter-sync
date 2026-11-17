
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
