
import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

function SheltersPage({ shelters, loading, error }) {
  const [search, setSearch] = useState('')

  const filteredShelters = useMemo(() => {
    const query = search.toLowerCase().trim()

    if (!query) return shelters

    return shelters.filter((shelter) =>
      [
        shelter.shelter_name,
        shelter.shelter_id,
        shelter.city,
        shelter.state,
        shelter.county_parish,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(query)
        )
    )
  }, [shelters, search])

  return (
    <>
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight">
          Shelters
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Browse and search the imported FEMA shelter records.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <CardTitle>FEMA Shelter Records</CardTitle>

              <CardDescription className="mt-1">
                {loading
                  ? 'Loading records...'
                  : `${filteredShelters.length} of ${shelters.length} records`}
              </CardDescription>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, ID or location..."
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : error ? (
            <p className="text-sm text-destructive">
              Failed to load shelters: {error}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Shelter</TableHead>
                    <TableHead>FEMA ID</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">
                      Population
                    </TableHead>
                    <TableHead>Facility</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {filteredShelters.map((shelter) => (
                    <TableRow key={shelter.shelter_id}>
                      <TableCell className="font-medium">
                        {shelter.shelter_name || '—'}
                      </TableCell>

                      <TableCell className="text-muted-foreground">
                        {shelter.shelter_id || '—'}
                      </TableCell>

                      <TableCell>
                        <div>
                          {shelter.shelter_id === '368602'
                            ? 'Brevard County, FL'
                            : `${shelter.city || '—'}, ${shelter.state || '—'}`}
                        </div>

                        <div className="text-xs text-muted-foreground">
                          {shelter.shelter_id === '368602'
                            ? 'Address unavailable in source data'
                            : shelter.county_parish || '—'}
                        </div>
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant={
                            shelter.shelter_status_code === 'OPEN'
                              ? 'secondary'
                              : 'outline'
                          }
                        >
                          {shelter.shelter_status_code || 'Unknown'}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-right tabular-nums">
                        {shelter.total_population ?? '—'}
                      </TableCell>

                      <TableCell>
                        {shelter.facility_type || '—'}
                      </TableCell>
                    </TableRow>
                  ))}

                  {filteredShelters.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="h-24 text-center text-muted-foreground"
                      >
                        No matching shelter records found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  )
}

export default SheltersPage
