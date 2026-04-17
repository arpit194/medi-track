import { Link } from '@tanstack/react-router'
import {
  ArrowLeftIcon,
  CalendarIcon,
  StethoscopeIcon,
  FileTextIcon,
  CheckCircle2Icon,
  XCircleIcon,
  LoaderIcon,
  DownloadIcon,
  AlertCircleIcon,
} from 'lucide-react'
import { format } from 'date-fns'
import type { ExtractedRow, ExtractedSection, ReportExtraction } from '@medi-track/types'
import { EXTRACTION_RETRY_LIMIT } from '@medi-track/types'
import { useReport, useExtraction, useRetryExtractionMutation } from '#/hooks/reports'
import { Card, CardContent, CardHeader, CardTitle } from '#/components/ui/card'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '#/components/ui/alert-dialog'
import { Button } from '#/components/ui/button'
import { Skeleton } from '#/components/ui/skeleton'
import { cn } from '#/lib/utils'

// ---- Extraction status banner ----

function ExtractionBanner({ extraction, reportId }: { extraction: ReportExtraction; reportId: string }) {
  const retryMutation = useRetryExtractionMutation(reportId)
  const retriesUsed = extraction.retryCount
  const retriesLeft = EXTRACTION_RETRY_LIMIT - retriesUsed
  const canRetry = retriesLeft > 0

  if (extraction.status === 'done') return null

  if (extraction.status === 'pending' || extraction.status === 'processing') {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
        <LoaderIcon className="size-4 shrink-0 animate-spin" />
        <span>Extracting data from your report — results will appear shortly.</span>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      <div className="flex items-center gap-2">
        <XCircleIcon className="size-4 shrink-0" />
        <span>{extraction.error ?? 'Extraction failed.'}</span>
      </div>

      {canRetry ? (
        <AlertDialog>
          <AlertDialogTrigger render={<Button size="sm" variant="outline" className="shrink-0 border-red-300 text-red-700 hover:bg-red-50 hover:text-red-700" />}>
            Retry
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Retry extraction?</AlertDialogTitle>
              <AlertDialogDescription>
                This will attempt to re-extract data from the report file.
                You have {retriesLeft} {retriesLeft === 1 ? 'retry' : 'retries'} remaining after this.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                disabled={retryMutation.isPending}
                onClick={() => retryMutation.mutate()}
              >
                {retryMutation.isPending ? 'Starting…' : 'Yes, retry'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : (
        <span className="shrink-0 text-xs text-red-600">No retries remaining</span>
      )}
    </div>
  )
}

// ---- Flag badge ----

const FLAG_STYLES: Record<string, string> = {
  high: 'bg-amber-50 text-amber-700 border-amber-200',
  low: 'bg-blue-50 text-blue-700 border-blue-200',
  normal: 'bg-emerald-50 text-emerald-700 border-emerald-200',
}

function FlagBadge({ flag }: { flag?: ExtractedRow['flag'] }) {
  if (!flag) return <span className="text-muted-foreground">—</span>
  return (
    <span className={cn('inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium capitalize', FLAG_STYLES[flag])}>
      {flag}
    </span>
  )
}

// ---- Extracted rows table ----

function ExtractedTable({ rows }: { rows: ExtractedRow[] }) {
  if (rows.length === 0) return null
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Parameter</th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Value</th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Unit</th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Reference Range</th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Flag</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={cn('border-b border-border last:border-0', row.flag === 'high' || row.flag === 'low' ? 'bg-amber-50/30' : '')}>
              <td className="px-4 py-3 font-medium text-foreground">{row.parameter}</td>
              <td className="px-4 py-3 text-foreground">{row.value}</td>
              <td className="px-4 py-3 text-muted-foreground">{row.unit ?? '—'}</td>
              <td className="px-4 py-3 text-muted-foreground">{row.referenceRange ?? '—'}</td>
              <td className="px-4 py-3"><FlagBadge flag={row.flag} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ---- Sections ----

function ExtractedSections({ sections }: { sections: ExtractedSection[] }) {
  const nonEmpty = sections.filter((s) => s.rows.length > 0)
  if (nonEmpty.length === 0) return null
  return (
    <div className="flex flex-col gap-5">
      {nonEmpty.map((section, i) => (
        <div key={i} className="flex flex-col gap-1.5">
          <p className="text-sm font-semibold text-foreground">{section.heading}</p>
          {section.description && (
            <p className="text-xs text-muted-foreground">{section.description}</p>
          )}
          <ExtractedTable rows={section.rows} />
        </div>
      ))}
    </div>
  )
}

// ---- Extraction section ----

function ExtractionSection({ reportId }: { reportId: string }) {
  const { data: extraction, isLoading } = useExtraction(reportId)

  if (isLoading) {
    return (
      <Card>
        <CardHeader><Skeleton className="h-5 w-32" /></CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
        </CardContent>
      </Card>
    )
  }

  if (!extraction) return null

  const sections = extraction.extractedData?.sections ?? []
  const summary = extraction.extractedData?.summary
  const hasParams = sections.some((s) => s.rows.length > 0)

  return (
    <div className="flex flex-col gap-4">
      <ExtractionBanner extraction={extraction} reportId={reportId} />

      {extraction.status === 'done' && (
        <>
          {summary && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <CheckCircle2Icon className="size-4 text-emerald-600" />
                  Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground leading-relaxed">{summary}</p>
              </CardContent>
            </Card>
          )}

          {hasParams ? (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium text-foreground">Extracted parameters</p>
              <ExtractedSections sections={sections} />
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-border px-4 py-3 text-sm text-muted-foreground">
              <AlertCircleIcon className="size-4 shrink-0" />
              No structured parameters found — see summary above for findings.
            </div>
          )}
        </>
      )}
    </div>
  )
}

// ---- Page ----

type Props = { reportId: string; sessionId?: string }

export function ReportDetailPage({ reportId, sessionId }: Props) {
  const { data: report, isLoading } = useReport(reportId)

  return (
    <div className="flex flex-1 flex-col w-full max-w-4xl mx-auto p-4 md:p-6 gap-6">
      {/* Back link */}
      {sessionId ? (
        <Link
          to="/sessions/$id"
          params={{ id: sessionId }}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors w-fit"
        >
          <ArrowLeftIcon className="size-3.5" />
          Back to session
        </Link>
      ) : (
        <Link
          to="/sessions"
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors w-fit"
        >
          <ArrowLeftIcon className="size-3.5" />
          Back to sessions
        </Link>
      )}

      {/* Report metadata */}
      {isLoading ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-72" />
          <Skeleton className="h-4 w-48" />
        </div>
      ) : report ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-2xl font-bold text-foreground font-primary">{report.title}</h2>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <FileTextIcon className="size-3.5" />
                  {report.type}
                </span>
                <span className="flex items-center gap-1">
                  <CalendarIcon className="size-3.5" />
                  {format(new Date(report.date), 'd MMMM yyyy')}
                </span>
                <span className="flex items-center gap-1">
                  <StethoscopeIcon className="size-3.5" />
                  {report.doctorName}
                </span>
              </div>
            </div>

            {report.files[0] && (
              <a
                href={report.files[0].url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex shrink-0 items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm text-foreground hover:bg-accent transition-colors"
              >
                <DownloadIcon className="size-4" />
                View file
              </a>
            )}
          </div>

          {report.notes && (
            <p className="text-sm text-muted-foreground leading-relaxed border-l-2 border-border pl-3">
              {report.notes}
            </p>
          )}
        </div>
      ) : null}

      {/* Extraction */}
      <ExtractionSection reportId={reportId} />
    </div>
  )
}
