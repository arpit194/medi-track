import { useSearch, Link } from '@tanstack/react-router'
import { ArrowLeftIcon, TrendingUpIcon, TrendingDownIcon, MinusIcon, HelpCircleIcon, OctagonXIcon, RefreshCwIcon } from 'lucide-react'
import { cn } from '#/lib/utils'
import { buttonVariants } from '#/components/ui/button'
import { Button } from '#/components/ui/button'
import { Badge } from '#/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '#/components/ui/card'
import { Skeleton } from '#/components/ui/skeleton'
import { Alert, AlertTitle, AlertDescription } from '#/components/ui/alert'
import { useReport, useComparison, useTriggerComparisonMutation } from '#/hooks/reports'
import type { ComparisonRow } from '@medi-track/types'

function DirectionBadge({ direction }: { direction: ComparisonRow['changeDirection'] }) {
  if (direction === 'improved') {
    return (
      <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 gap-1">
        <TrendingUpIcon className="size-3" />
        Improved
      </Badge>
    )
  }
  if (direction === 'worsened') {
    return (
      <Badge variant="destructive" className="gap-1">
        <TrendingDownIcon className="size-3" />
        Worsened
      </Badge>
    )
  }
  if (direction === 'stable') {
    return (
      <Badge variant="outline" className="bg-muted text-muted-foreground border-muted-foreground/20 gap-1">
        <MinusIcon className="size-3" />
        Stable
      </Badge>
    )
  }
  return (
    <Badge variant="outline" className="bg-muted text-muted-foreground border-muted-foreground/20 gap-1">
      <HelpCircleIcon className="size-3" />
      Inconclusive
    </Badge>
  )
}

function TableSkeleton({ labelA, labelB }: { labelA: string; labelB: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Analysing reports…</CardTitle>
        <CardDescription>This usually takes 30–60 seconds.</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        {/* Mobile skeleton */}
        <div className="flex flex-col divide-y divide-border md:hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-2 px-4 py-4">
              <div className="flex items-start justify-between gap-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
          ))}
        </div>
        {/* Desktop skeleton */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Parameter</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">{labelA}</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">{labelB}</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Reference</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Change</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="border-b border-border">
                  <td className="px-4 py-3"><Skeleton className="h-4 w-32" /></td>
                  <td className="px-4 py-3"><Skeleton className="h-4 w-16" /></td>
                  <td className="px-4 py-3"><Skeleton className="h-4 w-16" /></td>
                  <td className="px-4 py-3"><Skeleton className="h-4 w-24" /></td>
                  <td className="px-4 py-3"><Skeleton className="h-5 w-20 rounded-full" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

export function ReportComparisonPage() {
  const { a: reportAId, b: reportBId } = useSearch({ from: '/_app/reports/compare' })

  const { data: reportA, isLoading: loadingA } = useReport(reportAId)
  const { data: reportB, isLoading: loadingB } = useReport(reportBId)
  const { data: comparison, isLoading: loadingComparison } = useComparison(reportAId, reportBId)
  const triggerMutation = useTriggerComparisonMutation(reportAId, reportBId)

  const labelA = reportA ? `${reportA.title} (${reportA.date})` : 'Report A'
  const labelB = reportB ? `${reportB.title} (${reportB.date})` : 'Report B'

  const isLoadingReports = loadingA || loadingB
  const isProcessing = comparison?.status === 'processing' || triggerMutation.isPending
  const isDone = comparison?.status === 'done' && comparison.result
  const isFailed = comparison?.status === 'failed'
  const noComparison = !loadingComparison && !comparison && !triggerMutation.isPending

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-6 w-full max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <Link to="/reports" className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'min-h-11 min-w-11 shrink-0')}>
          <ArrowLeftIcon className="size-4" />
          <span className="sr-only">Back to reports</span>
        </Link>
        <h1 className="text-2xl font-medium">Compare reports</h1>
      </div>

      {!isLoadingReports && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Comparing</CardTitle>
            <CardDescription>
              <span className="font-medium text-foreground">{labelA}</span>
              {' '}vs{' '}
              <span className="font-medium text-foreground">{labelB}</span>
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {isFailed && (
        <Alert variant="destructive">
          <OctagonXIcon className="size-4" />
          <AlertTitle>Comparison failed</AlertTitle>
          <AlertDescription>
            {comparison.error ?? 'Something went wrong.'} Please try again.
            <Button
              variant="outline"
              size="sm"
              onClick={() => triggerMutation.mutate()}
              className="mt-3 block"
            >
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {noComparison && !isFailed && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">No comparison yet</CardTitle>
            <CardDescription>
              Run a comparison to see how these reports differ based on extracted values and reference ranges.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => triggerMutation.mutate()} className="gap-2">
              <RefreshCwIcon className="size-4" />
              Run comparison
            </Button>
          </CardContent>
        </Card>
      )}

      {isProcessing && <TableSkeleton labelA={labelA} labelB={labelB} />}

      {isDone && (
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Summary</CardTitle>
              <CardDescription className="text-base leading-relaxed">
                {comparison.result!.summary}
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base">Parameter-by-parameter</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => triggerMutation.mutate()}
                disabled={triggerMutation.isPending}
                className="gap-1.5"
              >
                <RefreshCwIcon className={cn('size-3.5', triggerMutation.isPending && 'animate-spin')} />
                Re-run
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {/* Mobile: card per row */}
              <div className="flex flex-col divide-y divide-border md:hidden">
                {comparison.result!.rows.map((row, i) => (
                  <div key={i} className="flex flex-col gap-2 px-4 py-4">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-medium text-base">{row.parameter}</span>
                      <DirectionBadge direction={row.changeDirection} />
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                      <span className="text-muted-foreground">{comparison.result!.reportALabel}</span>
                      <span className="text-muted-foreground">{comparison.result!.reportBLabel}</span>
                      <span>{row.valueA ?? '—'}{row.unit ? ` ${row.unit}` : ''}</span>
                      <span>{row.valueB ?? '—'}{row.unit ? ` ${row.unit}` : ''}</span>
                    </div>
                    {row.referenceRange && (
                      <span className="text-xs text-muted-foreground">Ref: {row.referenceRange}{row.unit ? ` ${row.unit}` : ''}</span>
                    )}
                    {row.changeNote && row.changeNote !== 'No change' && (
                      <span className="text-xs text-muted-foreground">{row.changeNote}</span>
                    )}
                  </div>
                ))}
              </div>
              {/* Desktop: table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Parameter</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground truncate max-w-30" title={comparison.result!.reportALabel}>
                        {comparison.result!.reportALabel}
                      </th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground truncate max-w-30" title={comparison.result!.reportBLabel}>
                        {comparison.result!.reportBLabel}
                      </th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Reference</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Change</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparison.result!.rows.map((row, i) => (
                      <tr key={i} className="border-b border-border last:border-0">
                        <td className="px-4 py-3 font-medium">{row.parameter}</td>
                        <td className="px-4 py-3 text-muted-foreground">{row.valueA ?? '—'}{row.unit ? ` ${row.unit}` : ''}</td>
                        <td className="px-4 py-3 text-muted-foreground">{row.valueB ?? '—'}{row.unit ? ` ${row.unit}` : ''}</td>
                        <td className="px-4 py-3 text-muted-foreground">{row.referenceRange ?? '—'}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-col gap-1">
                            <DirectionBadge direction={row.changeDirection} />
                            {row.changeNote && row.changeNote !== 'No change' && (
                              <span className="text-xs text-muted-foreground">{row.changeNote}</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
