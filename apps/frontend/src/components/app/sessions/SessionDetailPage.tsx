import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowLeftIcon,
  CalendarIcon,
  FileTextIcon,
  StethoscopeIcon,
  ClockIcon,
  CheckCircle2Icon,
  XCircleIcon,
  LoaderIcon,
  PlusIcon,
} from 'lucide-react'
import { format } from 'date-fns'
import type { Report } from '@medi-track/types'
import { useSession } from '#/hooks/sessions'
import { useSessionReports } from '#/hooks/reports'
import { Button } from '#/components/ui/button'
import { UploadReportDialog } from '#/components/app/reports/UploadReportDialog'
import { Card, CardContent } from '#/components/ui/card'
import { Skeleton } from '#/components/ui/skeleton'
import { cn } from '#/lib/utils'

type ExtractionStatus = NonNullable<Report['extractionStatus']>

const STATUS_CONFIG: Record<ExtractionStatus, { label: string; icon: React.ElementType; className: string }> = {
  done: { label: 'Extracted', icon: CheckCircle2Icon, className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  pending: { label: 'Pending', icon: ClockIcon, className: 'bg-muted text-muted-foreground border-border' },
  processing: { label: 'Processing', icon: LoaderIcon, className: 'bg-blue-50 text-blue-700 border-blue-200' },
  failed: { label: 'Failed', icon: XCircleIcon, className: 'bg-red-50 text-red-700 border-red-200' },
}

function ExtractionBadge({ status }: { status: Report['extractionStatus'] }) {
  if (!status) return null
  const config = STATUS_CONFIG[status]
  const Icon = config.icon
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium', config.className)}>
      <Icon className={cn('size-3', status === 'processing' && 'animate-spin')} />
      {config.label}
    </span>
  )
}

function ReportCardSkeleton() {
  return (
    <Card>
      <CardContent className="flex flex-col gap-3 p-4">
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-1.5 flex-1">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
          </div>
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
        <Skeleton className="h-4 w-2/3" />
      </CardContent>
    </Card>
  )
}

function ReportCard({ report, sessionId }: { report: Report; sessionId: string }) {
  return (
    <Card className="group relative hover:ring-1 hover:ring-primary/30 transition-all">
      <Link
        to="/reports/$id"
        params={{ id: report.id }}
        search={{ from: sessionId }}
        className="absolute inset-0 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={report.title}
      />
      <CardContent className="flex flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-0.5 min-w-0">
            <h3 className="font-semibold text-foreground leading-snug line-clamp-1">{report.title}</h3>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <FileTextIcon className="size-3 shrink-0" />
              <span>{report.type}</span>
            </div>
          </div>
          <ExtractionBadge status={report.extractionStatus} />
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <CalendarIcon className="size-3 shrink-0" />
            <span>{format(new Date(report.date), 'd MMM yyyy')}</span>
          </div>
          <div className="flex items-center gap-1">
            <StethoscopeIcon className="size-3 shrink-0" />
            <span>{report.doctorName}</span>
          </div>
        </div>
        {report.notes && (
          <p className="text-xs text-muted-foreground line-clamp-1">{report.notes}</p>
        )}
      </CardContent>
    </Card>
  )
}

type Props = { sessionId: string }

export function SessionDetailPage({ sessionId }: Props) {
  const { data: session, isLoading: sessionLoading } = useSession(sessionId)
  const { data: reportsData, isLoading: reportsLoading } = useSessionReports(sessionId)
  const [uploadOpen, setUploadOpen] = useState(false)

  const reports = reportsData?.data ?? []
  const isLoading = sessionLoading || reportsLoading

  return (
    <div className="flex flex-1 flex-col w-full max-w-4xl mx-auto p-4 md:p-6 gap-6">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <Link
          to="/sessions"
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors w-fit"
        >
          <ArrowLeftIcon className="size-3.5" />
          All sessions
        </Link>
        <div className="flex items-start justify-between gap-4 mt-1">
          <div className="flex flex-col gap-0.5">
            {sessionLoading ? (
              <>
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-4 w-96 mt-1" />
              </>
            ) : session ? (
              <>
                <h2 className="text-2xl font-bold text-foreground font-primary">{session.name}</h2>
                {session.description && (
                  <p className="text-sm text-muted-foreground">{session.description}</p>
                )}
              </>
            ) : null}
          </div>
          <Button size="sm" onClick={() => setUploadOpen(true)} className="shrink-0">
            <PlusIcon className="size-4" />
            Upload report
          </Button>
        </div>
      </div>

      {/* Reports */}
      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium text-foreground">
          {!isLoading && `${reports.length} ${reports.length === 1 ? 'report' : 'reports'}`}
        </p>

        {isLoading ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 3 }).map((_, i) => <ReportCardSkeleton key={i} />)}
          </div>
        ) : reports.length > 0 ? (
          <div className="flex flex-col gap-3">
            {reports.map((report) => (
              <ReportCard key={report.id} report={report} sessionId={sessionId} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <div className="rounded-full bg-muted p-5">
              <FileTextIcon className="size-8 text-muted-foreground" />
            </div>
            <div>
              <p className="font-semibold text-foreground">No reports yet</p>
              <p className="text-sm text-muted-foreground mt-1">Upload your first report to get started</p>
            </div>
            <Button onClick={() => setUploadOpen(true)}>
              <PlusIcon className="size-4" />
              Upload report
            </Button>
          </div>
        )}
      </div>

      <UploadReportDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        sessionId={sessionId}
      />
    </div>
  )
}
