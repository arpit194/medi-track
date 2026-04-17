import { Link } from '@tanstack/react-router'
import { CheckCircle, FolderOpen } from 'lucide-react'
import { buttonVariants } from '#/components/ui/button'
import { Card, CardContent } from '#/components/ui/card'
import { cn } from '#/lib/utils'

export function OnboardingDone() {
  return (
    <Card className="bg-card border border-border shadow-lg">
      <CardContent className="p-10 flex flex-col items-center gap-6 text-center">
        <div className="flex items-center justify-center w-20 h-20 rounded-full bg-primary/10">
          <CheckCircle className="w-10 h-10 text-primary" />
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold text-foreground font-primary">You&apos;re all set!</h1>
          <p className="text-base text-muted-foreground leading-relaxed">
            Your profile is ready. Create a session to start organising and uploading your medical reports.
          </p>
        </div>

        <div className="w-full flex flex-col gap-3">
          <Link
            to="/sessions"
            className={cn(buttonVariants(), 'w-full gap-2')}
          >
            <FolderOpen className="h-4 w-4" />
            Go to Dashboard
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
