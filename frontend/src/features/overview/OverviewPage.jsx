
import {
  Activity,
  Database,
  GitCompareArrows,
  MapPin,
} from 'lucide-react'

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card'

import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

function OverviewPage({ shelters, loading, error }) {
  return (
    <>
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight">
          Dashboard
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Monitor shelter records and synchronisation experiments.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              FEMA Shelter Records
            </CardTitle>
            <Database className="size-4 text-muted-foreground" />
          </CardHeader>

          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold">
                {shelters.length}
              </div>
            )}

            <p className="mt-1 text-xs text-muted-foreground">
              Imported FEMA source records
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Data Source
            </CardTitle>
            <MapPin className="size-4 text-muted-foreground" />
          </CardHeader>

          <CardContent>
            <div className="text-2xl font-bold">FEMA</div>

            <p className="mt-1 text-xs text-muted-foreground">
              US emergency shelter dataset
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Algorithms
            </CardTitle>
            <GitCompareArrows className="size-4 text-muted-foreground" />
          </CardHeader>

          <CardContent>
            <div className="text-2xl font-bold">2</div>

            <p className="mt-1 text-xs text-muted-foreground">
              LWW and Field-Level Merge
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              API Connection
            </CardTitle>
            <Activity className="size-4 text-muted-foreground" />
          </CardHeader>

          <CardContent>
            {loading ? (
              <Skeleton className="h-6 w-24" />
            ) : error ? (
              <Badge variant="destructive">Unavailable</Badge>
            ) : (
              <Badge variant="secondary">Connected</Badge>
            )}

            <p className="mt-2 text-xs text-muted-foreground">
              Express and PostgreSQL
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Dataset Overview</CardTitle>

          <CardDescription>
            FEMA source records available to the prototype.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {loading ? (
            <Skeleton className="h-16 w-full" />
          ) : error ? (
            <p className="text-sm text-destructive">
              {error}
            </p>
          ) : (
            <div className="flex items-center justify-between rounded-md border p-4">
              <div>
                <p className="font-medium">
                  FEMA records loaded
                </p>

                <p className="mt-1 text-sm text-muted-foreground">
                  {shelters.length} records retrieved successfully.
                </p>
              </div>

              <Badge variant="secondary">Available</Badge>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  )
}

export default OverviewPage

