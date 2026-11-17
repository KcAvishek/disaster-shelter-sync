
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  Database,
  GitCompareArrows,
  RefreshCw,
  TrendingDown,
  Clock,
} from 'lucide-react'

import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'

import { getSyncResults } from '@/services/shelterService'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

function MetricCard({ title, value, description, icon: Icon }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <Icon className="size-8 text-muted-foreground" />
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-2xl font-semibold">{value}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function ResultsPage() {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadResults = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await getSyncResults()

      const allResults = Array.isArray(response)
        ? response
        : response.results || []

      const dashboardResults = allResults.filter(result =>
        result.dataset_key?.startsWith('DASHBOARD_FEMA_368579_')
      )

      setResults(dashboardResults)
    } catch (err) {
      setError(err.message || 'Could not load experiment results')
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

  const summary = useMemo(() => {
    const algorithms = {
      LWW: { runs: 0, dataLoss: 0, latency: 0 },
      FIELD_LEVEL_MERGE: { runs: 0, dataLoss: 0, latency: 0 },
    }

    results.forEach(result => {
      const algorithm = algorithms[result.algorithm]

      if (algorithm) {
        algorithm.runs += 1
        algorithm.dataLoss += Number(result.data_loss_count || 0)
        algorithm.latency += Number(result.sync_latency_ms || 0)
      }
    })

    return algorithms
  }, [results])

  const networkProfiles = useMemo(() => {
    return [...new Set(results.map(result => result.network_profile))]
  }, [results])

  const dataLossChart = useMemo(() => [
    {
      algorithm: 'LWW',
      dataLoss: summary.LWW.dataLoss,
    },
    {
      algorithm: 'Field-Level Merge',
      dataLoss: summary.FIELD_LEVEL_MERGE.dataLoss,
    },
  ], [summary])

  const latencyChart = useMemo(() => [
    {
      algorithm: 'LWW',
      latency: summary.LWW.runs
        ? summary.LWW.latency / summary.LWW.runs
        : 0,
    },
    {
      algorithm: 'Field-Level Merge',
      latency: summary.FIELD_LEVEL_MERGE.runs
        ? summary.FIELD_LEVEL_MERGE.latency / summary.FIELD_LEVEL_MERGE.runs
        : 0,
    },
  ], [summary])

  const networkChart = useMemo(() => {
    return networkProfiles.map(profile => {
      const profileResults = results.filter(
        result => result.network_profile === profile
      )

      return {
        profile: profile.replaceAll('_', ' '),
        LWW: profileResults
          .filter(result => result.algorithm === 'LWW')
          .reduce((total, result) => total + Number(result.data_loss_count || 0), 0),
        FLM: profileResults
          .filter(result => result.algorithm === 'FIELD_LEVEL_MERGE')
          .reduce((total, result) => total + Number(result.data_loss_count || 0), 0),
      }
    })
  }, [results, networkProfiles])

  function formatLatency(value) {
    return `${Number(value || 0).toFixed(4)} ms`
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Results</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Experimental results comparing Last-Write-Wins and Field-Level Merge.
          </p>
        </div>

        <Button onClick={loadResults} disabled={loading} variant="outline">
          <RefreshCw className="mr-2 size-4" />
          {loading ? 'Loading...' : 'Refresh results'}
        </Button>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">
          Loading experiment history...
        </p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              title="Stored results"
              value={results.length}
              description="Algorithm result records"
              icon={Database}
            />
            <MetricCard
              title="Network profiles"
              value={networkProfiles.length}
              description="Different tested conditions"
              icon={Activity}
            />
            <MetricCard
              title="LWW experiments"
              value={summary.LWW.runs}
              description={`Total data loss: ${summary.LWW.dataLoss}`}
              icon={GitCompareArrows}
            />
            <MetricCard
              title="FLM experiments"
              value={summary.FIELD_LEVEL_MERGE.runs}
              description={`Total data loss: ${summary.FIELD_LEVEL_MERGE.dataLoss}`}
              icon={TrendingDown}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Data loss comparison</CardTitle>
                <CardDescription>
                  Total data-loss fields across the stored experiment records.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dataLossChart}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="algorithm" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="dataLoss" name="Data loss" fill="#64748b" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Processing latency comparison</CardTitle>
                <CardDescription>
                  Average algorithm processing latency in milliseconds.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={latencyChart}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="algorithm" />
                      <YAxis />
                      <Tooltip formatter={value => formatLatency(value)} />
                      <Bar dataKey="latency" name="Average latency" fill="#64748b" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Data loss by network profile</CardTitle>
              <CardDescription>
                Comparison of recorded data loss under each simulated network condition.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={networkChart}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="profile" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="LWW" fill="#64748b" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="FLM" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            {Object.entries(summary).map(([algorithm, data]) => (
              <Card key={algorithm}>
                <CardHeader>
                  <CardTitle>
                    {algorithm === 'LWW' ? 'Last-Write-Wins' : 'Field-Level Merge'}
                  </CardTitle>
                  <CardDescription>
                    Average processing latency across stored result records.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3">
                    <Clock className="size-7 text-muted-foreground" />
                    <p className="text-3xl font-semibold">
                      {data.runs
                        ? formatLatency(data.latency / data.runs)
                        : '—'}
                    </p>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {data.runs} result records
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Experiment history</CardTitle>
              <CardDescription>
                Results retrieved from the PostgreSQL database.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {results.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No experiment results have been saved yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left">
                        <th className="p-3">Run ID</th>
                        <th className="p-3">Algorithm</th>
                        <th className="p-3">Network</th>
                        <th className="p-3">Data loss</th>
                        <th className="p-3">Latency</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.map(result => (
                        <tr key={result.id} className="border-b last:border-0">
                          <td className="p-3">{result.run_id}</td>
                          <td className="p-3">
                            {result.algorithm === 'LWW'
                              ? 'LWW'
                              : 'Field-Level Merge'}
                          </td>
                          <td className="p-3">
                            <Badge variant="outline">
                              {result.network_profile}
                            </Badge>
                          </td>
                          <td className="p-3">{result.data_loss_count}</td>
                          <td className="p-3">
                            {formatLatency(result.sync_latency_ms)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

export default ResultsPage
