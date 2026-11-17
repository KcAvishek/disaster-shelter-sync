
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  Wifi,
  WifiOff,
  RefreshCw,
  Clock,
  RotateCcw,
  Database,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react'

import { getSyncResults } from '@/services/shelterService'

const NETWORK_PROFILES = [
  {
    id: 'STABLE',
    name: 'Stable',
    description: 'Normal network connection with reliable update delivery.',
    icon: Wifi,
  },
  {
    id: 'INTERMITTENT',
    name: 'Intermittent',
    description: 'Simulated interruptions with retry attempts.',
    icon: Activity,
  },
  {
    id: 'OFFLINE_RECONNECT',
    name: 'Offline / Reconnect',
    description: 'Updates are queued until the connection is restored.',
    icon: RotateCcw,
  },
  {
    id: 'PACKET_LOSS',
    name: 'Packet Loss',
    description: 'Selected update transmissions are deliberately dropped.',
    icon: WifiOff,
  },
]

function Metric({ label, value, suffix = '' }) {
  return (
    <div className="rounded-lg border border-border bg-background p-3">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums">
        {value ?? '—'}{suffix}
      </p>
    </div>
  )
}

function NetworkPage() {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadResults = useCallback(async () => {
    try {
      setError('')
      const response = await getSyncResults()

      const allResults = Array.isArray(response)
        ? response
        : response.results || []

      const dashboardResults = allResults.filter((result) =>
        result.dataset_key?.startsWith('DASHBOARD_FEMA_368579_')
      )

      setResults(dashboardResults)
    } catch (err) {
      setError(err.message || 'Unable to retrieve network simulation results.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
  const fetchResults = async () => {
    await loadResults()
  }

  fetchResults()
}, [loadResults])

  const latestProfiles = useMemo(() => {
    return NETWORK_PROFILES.map((profile) => {
      const matchingResults = results
        .filter((result) => result.network_profile === profile.id)
        .sort(
          (a, b) =>
            new Date(b.started_at).getTime() -
            new Date(a.started_at).getTime()
        )

      return {
        ...profile,
        result: matchingResults[0] || null,
      }
    })
  }, [results])

  const totalProfiles = latestProfiles.filter(
    (profile) => profile.result
  ).length

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Network Simulation
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Examine simulated network conditions and their recorded delivery metrics.
          </p>
        </div>

        <button
          onClick={loadResults}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh results
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-muted p-2">
              <Activity size={20} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">
                Network profiles
              </p>
              <p className="text-2xl font-semibold">
                {NETWORK_PROFILES.length}
              </p>
            </div>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Four simulated network conditions available in the prototype.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-muted p-2">
              <Database size={20} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">
                Profiles with saved results
              </p>
              <p className="text-2xl font-semibold">
                {loading ? '—' : `${totalProfiles} / 4`}
              </p>
            </div>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Based on recorded FEMA 368579 experiments in PostgreSQL.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          <div className="flex items-center gap-2">
            <AlertTriangle size={17} />
            {error}
          </div>
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">
          Loading network simulation results...
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {latestProfiles.map((profile) => {
            const Icon = profile.icon
            const metrics = profile.result?.network_metrics

            return (
              <section
                key={profile.id}
                className="rounded-xl border border-border bg-card p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-muted p-2">
                      <Icon size={21} />
                    </div>
                    <div>
                      <h2 className="font-semibold">{profile.name}</h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {profile.description}
                      </p>
                    </div>
                  </div>

                  {profile.result ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 size={13} />
                      Recorded
                    </span>
                  ) : (
                    <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                      No results
                    </span>
                  )}
                </div>

                {metrics ? (
                  <>
                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <Metric
                        label="Updates sent"
                        value={metrics.updatesSent}
                      />
                      <Metric
                        label="Updates delivered"
                        value={metrics.updatesDelivered}
                      />
                      <Metric
                        label="Queued updates"
                        value={metrics.queuedUpdates}
                      />
                      <Metric
                        label="Interrupted updates"
                        value={metrics.interruptedUpdates}
                      />
                      <Metric
                        label="Retry attempts"
                        value={metrics.retryAttempts}
                      />
                      <Metric
                        label="Reconnect delay"
                        value={metrics.reconnectDelayMs}
                        suffix=" ms"
                      />
                    </div>

                    <div className="mt-3 rounded-lg border border-border bg-muted/30 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock size={16} />
                          Simulated network latency
                        </span>
                        <span className="text-lg font-semibold tabular-nums">
                          {metrics.simulatedNetworkLatencyMs} ms
                        </span>
                      </div>
                    </div>

                    <p className="mt-3 text-xs text-muted-foreground">
                      Latest saved run: {profile.result.run_id}
                    </p>
                  </>
                ) : (
                  <div className="mt-5 rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                    No saved experiment is available for this profile yet.
                  </div>
                )}
              </section>
            )
          })}
        </div>
      )}

      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-semibold">Simulation methodology</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Network conditions are simulated by the backend to examine how
          synchronisation algorithms behave when update delivery is delayed,
          interrupted, queued or dropped. These are controlled software
          simulations, not measurements of a real-world network connection.
        </p>
      </div>
    </div>
  )
}

export default NetworkPage
