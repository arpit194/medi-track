import type { Session } from '@medi-track/types'
import { useDeleteSessionMutation } from '#/hooks/sessions'
import { Button } from '#/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '#/components/ui/alert-dialog'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  session: Session
}

export function DeleteSessionDialog({ open, onOpenChange, session }: Props) {
  const deleteMutation = useDeleteSessionMutation()

  async function handleDelete() {
    await deleteMutation.mutateAsync(session.id)
    onOpenChange(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete session?</AlertDialogTitle>
          <AlertDialogDescription>
            "{session.name}" will be permanently deleted. Reports inside won't be deleted.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel render={<Button variant="outline" />}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            render={<Button variant="destructive" disabled={deleteMutation.isPending} />}
            onClick={(e) => { e.preventDefault(); void handleDelete() }}
          >
            {deleteMutation.isPending ? 'Deleting…' : 'Delete'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
