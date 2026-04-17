import { Activity } from 'lucide-react'

export function LandingFooter() {
  return (
    <footer className="py-8 border-t border-border bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" />
          <span className="text-sm font-medium text-foreground font-primary">MediTrack</span>
        </div>
        <p className="text-xs text-muted-foreground font-body">
          Your health data, your insights, your control.
        </p>
      </div>
    </footer>
  )
}
