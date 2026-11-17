
import { useEffect, useState } from 'react'

import DashboardLayout from '@/components/layout/DashboardLayout'
import OverviewPage from '@/features/overview/OverviewPage'
import SheltersPage from '@/features/shelters/SheltersPage'
import SynchronisationPage from '@/features/synchronisation/SynchronisationPage'
import NetworkPage from '@/features/network/NetworkPage'
import ResultsPage from '@/features/results/ResultsPage'

import { getFemaShelters } from '@/services/shelterService'

function App() {
  const [shelters, setShelters] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activePage, setActivePage] = useState('Overview')

  useEffect(() => {
    async function loadShelters() {
      try {
        const response = await getFemaShelters()
        setShelters(response.shelters || [])
      } catch (err) {
        setError(err.message || 'Failed to load shelter records')
      } finally {
        setLoading(false)
      }
    }

    loadShelters()
  }, [])

  function renderPage() {
    switch (activePage) {
      case 'Overview':
        return (
          <OverviewPage
            shelters={shelters}
            loading={loading}
            error={error}
          />
        )

      case 'Shelters':
        return (
          <SheltersPage
            shelters={shelters}
            loading={loading}
            error={error}
          />
        )

      case 'Synchronisation':
        return <SynchronisationPage />

      case 'Network Simulation':
        return <NetworkPage />

      case 'Results':
        return <ResultsPage />

      default:
        return (
          <div className="rounded-lg border p-6">
            <h2 className="text-xl font-semibold">{activePage}</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              This section is being developed.
            </p>
          </div>
        )
    }
  }

  return (
    <DashboardLayout
      activePage={activePage}
      setActivePage={setActivePage}
    >
      {renderPage()}
    </DashboardLayout>
  )
}

export default App
