import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/share/')({
  component: SharePage,
})

function SharePage() {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h2 className="text-2xl font-bold text-foreground font-primary">Share</h2>
      <p className="text-muted-foreground mt-1">Coming soon</p>
    </main>
  )
}
