
import { useEffect, useState } from 'react'

import { getFemaShelters } from '@/services/shelterService'

import DashboardLayout from '@/components/layout/DashboardLayout'

import OverviewPage from '@/features/overview/OverviewPage'
import SheltersPage from '@/features/shelters/SheltersPage'

function App() {
  const [shelters, setShelters] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activePage, setActivePage] = useState('Overview')

  useEffect(() => {
    async function loadShelters() {
      try {
        const data = await getFemaShelters()
        setShelters(data.shelters)
      } catch (err) {
        setError(err.message)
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

      default:
        return (
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              {activePage}
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              This section will be implemented next.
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
