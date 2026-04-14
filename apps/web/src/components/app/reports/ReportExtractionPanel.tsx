import { FlaskConicalIcon, OctagonXIcon, RefreshCwIcon } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '#/components/ui/card'
import { Skeleton } from '#/components/ui/skeleton'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import { useReportExtraction, useTriggerExtractionMutation } from '#/hooks/reports'
import type { ExtractedRow } from '@medi-track/types'

function FlagBadge({ flag }: { flag: ExtractedRow['flag'] }) {
  if (!flag || flag === 'normal') return null
  return (
    <Badge variant={flag === 'high' ? 'destructive' : 'outline'} className="text-xs">
      {flag === 'high' ? 'High' : 'Low'}
    </Badge>
  )
}

function ExtractionSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="grid grid-cols-4 gap-3">
          <Skeleton className="h-4 col-span-2" />
          <Skeleton className="h-4" />
          <Skeleton className="h-4" />
        </div>
      ))}
    </div>
  )
}

export function ReportExtractionPanel({ reportId }: { reportId: string }) {
  const { data: extraction, isError } = useReportExtraction(reportId)
  const triggerMutation = useTriggerExtractionMutation(reportId)

  const isActive = extraction?.status === 'pending' || extraction?.status === 'processing'

  if (isError || (!extraction && !isActive)) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-medium">
            <FlaskConicalIcon className="size-4 text-muted-foreground" />
            Extracted Data
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-base text-muted-foreground leading-relaxed">
            Extract structured data from this report automatically using AI.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="w-fit"
            onClick={() => triggerMutation.mutate()}
            disabled={triggerMutation.isPending}
          >
            <FlaskConicalIcon className="size-4" />
            Extract data
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-medium">
          <FlaskConicalIcon className="size-4 text-muted-foreground" />
          Extracted Data
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {isActive && (
          <>
            <p className="text-base text-muted-foreground leading-relaxed">
              Analysing your report… this usually takes under 15 seconds.
            </p>
            <ExtractionSkeleton />
          </>
        )}

        {extraction?.status === 'failed' && (
          <>
            <Alert variant="destructive">
              <OctagonXIcon className="size-4" />
              <AlertTitle>Extraction failed</AlertTitle>
              <AlertDescription>
                We couldn't read the data from this report. You can try again below.
              </AlertDescription>
            </Alert>
            <Button
              variant="outline"
              size="sm"
              className="w-fit"
              onClick={() => triggerMutation.mutate()}
              disabled={triggerMutation.isPending}
            >
              <RefreshCwIcon className="size-4" />
              Try again
            </Button>
          </>
        )}

        {extraction?.status === 'done' && extraction.extractedData && (
          <>
            {extraction.extractedData.summary && (
              <p className="text-base leading-relaxed text-muted-foreground">
                {extraction.extractedData.summary}
              </p>
            )}

            {extraction.extractedData.rows.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-base">
                  <thead>
                    <tr className="border-b border-border text-left text-sm text-muted-foreground">
                      <th className="pb-2 pr-4 font-medium">Parameter</th>
                      <th className="pb-2 pr-4 font-medium">Value</th>
                      <th className="pb-2 pr-4 font-medium">Unit</th>
                      <th className="pb-2 font-medium">Reference Range</th>
                    </tr>
                  </thead>
                  <tbody>
                    {extraction.extractedData.rows.map((row, i) => (
                      <tr key={i} className="border-b border-border last:border-0">
                        <td className="py-3 pr-4 font-medium">{row.parameter}</td>
                        <td className="py-3 pr-4">
                          <span className="flex items-center gap-2">
                            {row.value}
                            <FlagBadge flag={row.flag} />
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-muted-foreground">{row.unit ?? '—'}</td>
                        <td className="py-3 text-muted-foreground">{row.referenceRange ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {extraction.extractedData.rows.length === 0 && !extraction.extractedData.summary && (
              <p className="text-base text-muted-foreground leading-relaxed">
                No structured data could be extracted from this report.
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
