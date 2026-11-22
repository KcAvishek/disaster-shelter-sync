
// import { useState } from 'react'
// import {
//   Activity,
//   GitCompareArrows,
//   Play,
//   ShieldCheck,
//   Wifi,
// } from 'lucide-react'

// import { runSyncComparison } from '@/services/shelterService'

// import { Button } from '@/components/ui/button'
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from '@/components/ui/card'
// import { Badge } from '@/components/ui/badge'

// const initialReport = {
//   shelter_id: 368579,
//   occupied_population: 28,
//   available_food: 200,
//   available_water: 300,
// }

// const expectedFinalState = {
//   shelter_id: 368579,
//   occupied_population: 65,
//   available_food: 150,
//   available_water: 300,
// }

// const updates = [
//   {
//     clientId: 'ClientA',
//     clientUpdatedAt: '2026-11-13T10:05:00Z',
//     report: {
//       ...initialReport,
//       occupied_population: 65,
//     },
//     changedFields: {
//       occupied_population: 65,
//     },
//   },
//   {
//     clientId: 'ClientB',
//     clientUpdatedAt: '2026-11-13T10:07:00Z',
//     report: {
//       ...initialReport,
//       available_food: 150,
//     },
//     changedFields: {
//       available_food: 150,
//     },
//   },
// ]

// const networkProfiles = [
//   {
//     value: 'STABLE',
//     label: 'Stable',
//     description: 'Normal network connection',
//   },
//   {
//     value: 'INTERMITTENT',
//     label: 'Intermittent',
//     description: 'Simulated interrupted connection with retry',
//   },
//   {
//     value: 'OFFLINE_RECONNECT',
//     label: 'Offline / Reconnect',
//     description: 'Updates queued until reconnection',
//   },
//   {
//     value: 'PACKET_LOSS',
//     label: 'Packet Loss',
//     description: 'Selected update transmissions fail',
//   },
// ]

// function Metric({ label, value, suffix = '' }) {
//   return (
//     <div className="rounded-lg border p-4">
//       <p className="text-sm text-muted-foreground">{label}</p>
//       <p className="mt-2 text-2xl font-semibold">
//         {value ?? '—'}{suffix}
//       </p>
//     </div>
//   )
// }

// function ResultCard({ result }) {
//   return (
//     <Card>
//       <CardHeader>
//         <div className="flex items-center justify-between gap-3">
//           <CardTitle className="text-base">
//             {result.algorithm === 'LWW'
//               ? 'Last-Write-Wins'
//               : 'Field-Level Merge'}
//           </CardTitle>
//           <Badge variant="outline">{result.algorithm}</Badge>
//         </div>
//         <CardDescription>
//           Run ID: {result.runId}
//         </CardDescription>
//       </CardHeader>

//       <CardContent className="space-y-4">
//         <div className="grid grid-cols-2 gap-3">
//           <Metric
//             label="Data loss"
//             value={result.dataLossCount}
//           />
//           <Metric
//             label="Processing latency"
//             value={Number(result.latency).toFixed(4)}
//             suffix=" ms"
//           />
//         </div>

//         <div>
//           <p className="mb-2 text-sm font-medium">Final report state</p>
//           <pre className="overflow-x-auto rounded-lg bg-muted p-3 text-xs">
//             {JSON.stringify(result.actualState, null, 2)}
//           </pre>
//         </div>
//       </CardContent>
//     </Card>
//   )
// }

// function SynchronisationPage() {
//   const [networkProfile, setNetworkProfile] = useState('STABLE')
//   const [result, setResult] = useState(null)
//   const [loading, setLoading] = useState(false)
//   const [error, setError] = useState('')

//   const selectedProfile = networkProfiles.find(
//     profile => profile.value === networkProfile
//   )

//   async function handleRunComparison() {
//     setLoading(true)
//     setError('')
//     setResult(null)

//     try {
//       const datasetKey =
//         `DASHBOARD_FEMA_368579_${networkProfile}_${Date.now()}`

//       const response = await runSyncComparison({
//         shelterId: 6,
//         datasetKey,
//         networkProfile,
//         initialReport,
//         updates,
//         expectedFinalState,
//         failedUpdateIndexes:
//           networkProfile === 'PACKET_LOSS' ? [1] : [],
//       })

//       setResult(response)
//     } catch (err) {
//       setError(err.message || 'Comparison failed')
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <div className="space-y-6">
//       <div>
//         <h2 className="text-2xl font-semibold tracking-tight">
//           Synchronisation
//         </h2>
//         <p className="mt-1 text-sm text-muted-foreground">
//           Compare Last-Write-Wins and Field-Level Merge algorithms
//           under simulated network conditions.
//         </p>
//       </div>

//       <div className="grid gap-4 md:grid-cols-3">
//         <Card>
//           <CardContent className="flex items-center gap-3 p-5">
//             <GitCompareArrows className="size-8 text-muted-foreground" />
//             <div>
//               <p className="text-sm text-muted-foreground">Algorithms</p>
//               <p className="font-semibold">2 comparison methods</p>
//             </div>
//           </CardContent>
//         </Card>

//         <Card>
//           <CardContent className="flex items-center gap-3 p-5">
//             <Wifi className="size-8 text-muted-foreground" />
//             <div>
//               <p className="text-sm text-muted-foreground">Network profiles</p>
//               <p className="font-semibold">4 simulated conditions</p>
//             </div>
//           </CardContent>
//         </Card>

//         <Card>
//           <CardContent className="flex items-center gap-3 p-5">
//             <ShieldCheck className="size-8 text-muted-foreground" />
//             <div>
//               <p className="text-sm text-muted-foreground">Test shelter</p>
//               <p className="font-semibold">FEMA 368579</p>
//             </div>
//           </CardContent>
//         </Card>
//       </div>

//       <Card>
//         <CardHeader>
//           <CardTitle>Run comparison</CardTitle>
//           <CardDescription>
//             Select a network profile and execute one comparison
//             using two client updates.
//           </CardDescription>
//         </CardHeader>

//         <CardContent className="space-y-5">
//           <div>
//             <label
//               htmlFor="network-profile"
//               className="mb-2 block text-sm font-medium"
//             >
//               Network profile
//             </label>

//             <select
//               id="network-profile"
//               value={networkProfile}
//               onChange={event => {
//                 setNetworkProfile(event.target.value)
//                 setResult(null)
//                 setError('')
//               }}
//               disabled={loading}
//               className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
//             >
//               {networkProfiles.map(profile => (
//                 <option key={profile.value} value={profile.value}>
//                   {profile.label}
//                 </option>
//               ))}
//             </select>

//             <p className="mt-2 text-sm text-muted-foreground">
//               {selectedProfile.description}
//             </p>
//           </div>

//           <div className="rounded-lg border p-4">
//             <div className="flex items-center gap-2">
//               <Activity className="size-4 text-muted-foreground" />
//               <p className="text-sm font-medium">Experiment configuration</p>
//             </div>

//             <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
//               <p>Client updates: <strong>2</strong></p>
//               <p>Starting population: <strong>28</strong></p>
//               <p>Expected population: <strong>65</strong></p>
//               <p>Expected food: <strong>150</strong></p>
//             </div>

//             <p className="mt-3 text-xs text-muted-foreground">
//               Packet Loss mode deliberately fails the second update.
//               Other profiles attempt to deliver both updates.
//             </p>
//           </div>

//           <Button
//             onClick={handleRunComparison}
//             disabled={loading}
//             className="w-full sm:w-auto"
//           >
//             <Play className="mr-2 size-4" />
//             {loading ? 'Running comparison...' : 'Run comparison'}
//           </Button>

//           {error && (
//             <div className="rounded-lg border border-destructive p-3 text-sm text-destructive">
//               {error}
//             </div>
//           )}
//         </CardContent>
//       </Card>

//       {result && (
//         <div className="space-y-5">
//           <div>
//             <h3 className="text-lg font-semibold">Comparison results</h3>
//             <p className="text-sm text-muted-foreground">
//               {result.message}
//             </p>
//           </div>

//           <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
//             <Metric
//               label="Updates received"
//               value={result.updatesReceived}
//             />
//             <Metric
//               label="Updates processed"
//               value={result.updatesProcessed}
//             />
//             <Metric
//               label="Conflicting fields"
//               value={result.conflictCount}
//             />
//             <Metric
//               label="Simulated network latency"
//               value={result.networkMetrics.simulatedNetworkLatencyMs}
//               suffix=" ms"
//             />
//           </div>

//           <div className="grid gap-4 lg:grid-cols-2">
//             {result.results.map(item => (
//               <ResultCard key={item.algorithm} result={item} />
//             ))}
//           </div>

//           <Card>
//             <CardHeader>
//               <CardTitle className="text-base">
//                 Network simulation metrics
//               </CardTitle>
//             </CardHeader>
//             <CardContent>
//               <pre className="overflow-x-auto rounded-lg bg-muted p-4 text-xs">
//                 {JSON.stringify(result.networkMetrics, null, 2)}
//               </pre>
//             </CardContent>
//           </Card>
//         </div>
//       )}
//     </div>
//   )
// }

// export default SynchronisationPage






import { useEffect, useState } from 'react'
import {
  Activity,
  GitCompareArrows,
  Play,
  ShieldCheck,
  Wifi,
} from 'lucide-react'

import {
  getShelterReports,
  runSyncComparison,
} from '@/services/shelterService'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const networkProfiles = [
  {
    value: 'STABLE',
    label: 'Stable',
    description: 'Normal network connection',
  },
  {
    value: 'INTERMITTENT',
    label: 'Intermittent',
    description: 'Simulated interrupted connection with retry',
  },
  {
    value: 'OFFLINE_RECONNECT',
    label: 'Offline / Reconnect',
    description: 'Updates queued until reconnection',
  },
  {
    value: 'PACKET_LOSS',
    label: 'Packet Loss',
    description: 'Selected update transmissions fail',
  },
]

function Metric({ label, value, suffix = '' }) {
  return (
    <div className="rounded-lg border p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold">
        {value ?? '—'}{suffix}
      </p>
    </div>
  )
}

function ResultCard({ result }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-base">
            {result.algorithm === 'LWW'
              ? 'Last-Write-Wins'
              : 'Field-Level Merge'}
          </CardTitle>
          <Badge variant="outline">{result.algorithm}</Badge>
        </div>
        <CardDescription>
          Run ID: {result.runId}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Metric
            label="Data loss"
            value={result.dataLossCount}
          />
          <Metric
            label="Processing latency"
            value={Number(result.latency).toFixed(4)}
            suffix=" ms"
          />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium">
            Final report state
          </p>
          <pre className="overflow-x-auto rounded-lg bg-muted p-3 text-xs">
            {JSON.stringify(result.actualState, null, 2)}
          </pre>
        </div>
      </CardContent>
    </Card>
  )
}

function SynchronisationPage() {
  const [shelters, setShelters] = useState([])
  const [selectedShelterId, setSelectedShelterId] = useState('')
  const [sheltersLoading, setSheltersLoading] = useState(true)
  const [shelterError, setShelterError] = useState('')

  const [networkProfile, setNetworkProfile] = useState('STABLE')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Load operational shelter records from PostgreSQL API.
  useEffect(() => {
    let active = true

    async function loadShelters() {
      try {
        const response = await getShelterReports()
        const records = response.shelters || []

        if (!active) return

        setShelters(records)

        // Keep the original Cibecue test shelter as the default.
        const originalShelter = records.find(
          shelter => shelter.id === 6
        )

        const defaultShelter = originalShelter || records[0]

        if (defaultShelter) {
          setSelectedShelterId(String(defaultShelter.id))
        }
      } catch (err) {
        if (active) {
          setShelterError(
            err.message || 'Failed to load operational shelters'
          )
        }
      } finally {
        if (active) {
          setSheltersLoading(false)
        }
      }
    }

    loadShelters()

    return () => {
      active = false
    }
  }, [])

  const selectedShelter = shelters.find(
    shelter => shelter.id === Number(selectedShelterId)
  )

  const selectedProfile = networkProfiles.find(
    profile => profile.value === networkProfile
  )

  // Generate the same controlled scenario using the selected
  // shelter's actual operational baseline.
  const initialReport = selectedShelter
    ? {
        shelter_id: selectedShelter.id,
        occupied_population:
          Number(selectedShelter.occupied_capacity ?? 0),
        available_food:
          Number(selectedShelter.available_food ?? 0),
        available_water:
          Number(selectedShelter.available_water ?? 0),
      }
    : null

  // Preserve the original experimental changes:
  // population increases by 37 and food decreases by 50.
  const expectedFinalState = initialReport
    ? {
        ...initialReport,
        occupied_population:
          initialReport.occupied_population + 37,
        available_food: Math.max(
          0,
          initialReport.available_food - 50
        ),
      }
    : null

  const updates = initialReport && expectedFinalState
    ? [
        {
          clientId: 'ClientA',
          clientUpdatedAt: '2026-11-13T10:05:00Z',
          report: {
            ...initialReport,
            occupied_population:
              expectedFinalState.occupied_population,
          },
          changedFields: {
            occupied_population:
              expectedFinalState.occupied_population,
          },
        },
        {
          clientId: 'ClientB',
          clientUpdatedAt: '2026-11-13T10:07:00Z',
          report: {
            ...initialReport,
            available_food:
              expectedFinalState.available_food,
          },
          changedFields: {
            available_food:
              expectedFinalState.available_food,
          },
        },
      ]
    : []

  function handleShelterChange(event) {
    setSelectedShelterId(event.target.value)
    setResult(null)
    setError('')
  }

  async function handleRunComparison() {
    if (!selectedShelter || !initialReport || !expectedFinalState) {
      setError('Please select an operational shelter first.')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const datasetKey =
        `DASHBOARD_SHELTER_${selectedShelter.id}_${networkProfile}_${Date.now()}`

      const response = await runSyncComparison({
        shelterId: selectedShelter.id,
        datasetKey,
        networkProfile,
        initialReport,
        updates,
        expectedFinalState,
        failedUpdateIndexes:
          networkProfile === 'PACKET_LOSS' ? [1] : [],
      })

      setResult(response)
    } catch (err) {
      setError(err.message || 'Comparison failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          Synchronisation
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Compare Last-Write-Wins and Field-Level Merge algorithms
          under simulated network conditions.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-3 p-5">
            <GitCompareArrows className="size-8 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">
                Algorithms
              </p>
              <p className="font-semibold">2 comparison methods</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-3 p-5">
            <Wifi className="size-8 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">
                Network profiles
              </p>
              <p className="font-semibold">4 simulated conditions</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-3 p-5">
            <ShieldCheck className="size-8 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">
                Operational shelters
              </p>
              <p className="font-semibold">{shelters.length} available</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Run comparison</CardTitle>
          <CardDescription>
            Select an operational shelter and network profile.
            Both algorithms receive the same two client updates.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          <div>
            <label
              htmlFor="test-shelter"
              className="mb-2 block text-sm font-medium"
            >
              Select test shelter
            </label>

            <select
              id="test-shelter"
              value={selectedShelterId}
              onChange={handleShelterChange}
              disabled={sheltersLoading || loading}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">
                {sheltersLoading
                  ? 'Loading shelters...'
                  : 'Select a shelter'}
              </option>

              {shelters.map(shelter => (
                <option key={shelter.id} value={shelter.id}>
                  {shelter.shelter_name} — {shelter.location}
                  {shelter.id === 6
                    ? ' (FEMA 368579)'
                    : ' (Operational test record)'}
                </option>
              ))}
            </select>

            {selectedShelter && (
              <p className="mt-2 text-sm text-muted-foreground">
                Database ID: {selectedShelter.id}
                {' · '}
                {selectedShelter.id === 6
                  ? 'Matched to FEMA shelter 368579'
                  : 'Separate operational test record'}
              </p>
            )}

            {shelterError && (
              <p className="mt-2 text-sm text-destructive">
                {shelterError}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="network-profile"
              className="mb-2 block text-sm font-medium"
            >
              Network profile
            </label>

            <select
              id="network-profile"
              value={networkProfile}
              onChange={event => {
                setNetworkProfile(event.target.value)
                setResult(null)
                setError('')
              }}
              disabled={loading}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              {networkProfiles.map(profile => (
                <option key={profile.value} value={profile.value}>
                  {profile.label}
                </option>
              ))}
            </select>

            <p className="mt-2 text-sm text-muted-foreground">
              {selectedProfile.description}
            </p>
          </div>

          {selectedShelter && initialReport && expectedFinalState && (
            <div className="rounded-lg border p-4">
              <div className="flex items-center gap-2">
                <Activity className="size-4 text-muted-foreground" />
                <p className="text-sm font-medium">
                  Experiment configuration
                </p>
              </div>

              <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <p>Client updates: <strong>2</strong></p>
                <p>
                  Starting population:{' '}
                  <strong>{initialReport.occupied_population}</strong>
                </p>
                <p>
                  Expected population:{' '}
                  <strong>{expectedFinalState.occupied_population}</strong>
                </p>
                <p>
                  Expected food:{' '}
                  <strong>{expectedFinalState.available_food}</strong>
                </p>
                <p>
                  Starting water:{' '}
                  <strong>{initialReport.available_water}</strong>
                </p>
              </div>

              <p className="mt-3 text-xs text-muted-foreground">
                ClientA increases population by 37.
                ClientB reduces available food by 50.
                Packet Loss mode deliberately fails the second update.
              </p>
            </div>
          )}

          <Button
            onClick={handleRunComparison}
            disabled={
              loading ||
              sheltersLoading ||
              !selectedShelter ||
              Boolean(shelterError)
            }
            className="w-full sm:w-auto"
          >
            <Play className="mr-2 size-4" />
            {loading ? 'Running comparison...' : 'Run comparison'}
          </Button>

          {error && (
            <div className="rounded-lg border border-destructive p-3 text-sm text-destructive">
              {error}
            </div>
          )}
        </CardContent>
      </Card>

      {result && (
        <div className="space-y-5">
          <div>
            <h3 className="text-lg font-semibold">
              Comparison results
            </h3>
            <p className="text-sm text-muted-foreground">
              {result.message}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Metric
              label="Updates received"
              value={result.updatesReceived}
            />
            <Metric
              label="Updates processed"
              value={result.updatesProcessed}
            />
            <Metric
              label="Conflicting fields"
              value={result.conflictCount}
            />
            <Metric
              label="Simulated network latency"
              value={result.networkMetrics.simulatedNetworkLatencyMs}
              suffix=" ms"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {result.results.map(item => (
              <ResultCard key={item.algorithm} result={item} />
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Network simulation metrics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="overflow-x-auto rounded-lg bg-muted p-4 text-xs">
                {JSON.stringify(result.networkMetrics, null, 2)}
              </pre>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

export default SynchronisationPage

