import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { FolderOpen, MoreHorizontal, PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import type { Session } from '@medi-track/types'
import { useSessions } from '#/hooks/sessions'
import { Button } from '#/components/ui/button'
import { Card, CardHeader } from '#/components/ui/card'
import { Skeleton } from '#/components/ui/skeleton'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '#/components/ui/tooltip'
import { SessionFormDialog } from '#/components/app/sessions/SessionFormDialog'
import { DeleteSessionDialog } from '#/components/app/sessions/DeleteSessionDialog'

function SessionCardSkeleton() {
  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-3">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-full mt-1" />
        <Skeleton className="h-4 w-3/4" />
      </CardHeader>
      <div className="mt-auto px-4 pb-4">
        <Skeleton className="h-4 w-1/2" />
      </div>
    </Card>
  )
}

function SessionCard({ session, onEdit, onDelete }: { session: Session; onEdit: () => void; onDelete: () => void }) {
  return (
    <Card className="group relative flex flex-col hover:ring-1 hover:ring-primary/30 transition-all">
      <Link
        to="/sessions/$id"
        params={{ id: session.id }}
        className="absolute inset-0 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={session.name}
      />
      <CardHeader className="pb-2 pr-10">
        <h3 className="font-semibold text-foreground leading-snug line-clamp-1">
          {session.name}
        </h3>
        {session.description && (
          <Tooltip>
            <TooltipTrigger className="block w-full text-left">
              <p className="text-sm text-muted-foreground line-clamp-2 mt-0.5">{session.description}</p>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="max-w-60">{session.description}</TooltipContent>
          </Tooltip>
        )}
      </CardHeader>
      <div className="mt-auto flex items-center gap-1.5 px-4 text-xs text-muted-foreground">
        <FolderOpen className="size-3.5 shrink-0" />
        <span>{session.reportCount} {session.reportCount === 1 ? 'report' : 'reports'}</span>
        <span>·</span>
        <span>{formatDistanceToNow(new Date(session.updatedAt), { addSuffix: true })}</span>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Session options"
          className="absolute top-3 right-3 z-10 inline-flex size-7 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity hover:bg-accent hover:text-accent-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring group-hover:opacity-100"
        >
          <MoreHorizontal className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={onEdit}>
            <PencilIcon className="size-4" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onDelete} variant="destructive">
            <Trash2Icon className="size-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </Card>
  )
}

export function SessionsPage() {
  const { data: sessions, isLoading } = useSessions()
  const [createOpen, setCreateOpen] = useState(false)
  const [editSession, setEditSession] = useState<Session | null>(null)
  const [deleteSession, setDeleteSession] = useState<Session | null>(null)

  return (
    <div className="flex flex-1 flex-col w-full max-w-4xl mx-auto p-4 md:p-6 gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground font-primary">Sessions</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Group your reports by visit or health topic</p>
        </div>
        <Button onClick={() => setCreateOpen(true)} size="sm">
          <PlusIcon className="size-4" />
          New session
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <SessionCardSkeleton key={i} />)}
        </div>
      ) : sessions && sessions.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sessions.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              onEdit={() => setEditSession(session)}
              onDelete={() => setDeleteSession(session)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center text-center gap-4 py-16">
          <div className="rounded-full bg-muted p-5">
            <FolderOpen className="size-8 text-muted-foreground" />
          </div>
          <div>
            <p className="font-semibold text-foreground">No sessions yet</p>
            <p className="text-sm text-muted-foreground mt-1">Create a session to start organising your reports</p>
          </div>
          <Button onClick={() => setCreateOpen(true)}>
            <PlusIcon className="size-4" />
            Create your first session
          </Button>
        </div>
      )}

      <SessionFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
      />

      {editSession && (
        <SessionFormDialog
          open={!!editSession}
          onOpenChange={(open) => { if (!open) setEditSession(null) }}
          session={editSession}
        />
      )}

      {deleteSession && (
        <DeleteSessionDialog
          open={!!deleteSession}
          onOpenChange={(open) => { if (!open) setDeleteSession(null) }}
          session={deleteSession}
        />
      )}
    </div>
  )
}
