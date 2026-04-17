import { SunIcon, MoonIcon } from 'lucide-react'
import { useTheme } from '#/hooks/use-theme'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '#/components/ui/card'
import { Separator } from '#/components/ui/separator'
import { cn } from '#/lib/utils'

function ThemeOption({ value, label, icon: Icon, current, onSelect }: {
  value: 'light' | 'dark'
  label: string
  icon: React.ElementType
  current: 'light' | 'dark'
  onSelect: (v: 'light' | 'dark') => void
}) {
  const selected = current === value
  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      className={cn(
        'flex flex-col items-center gap-2 rounded-lg border-2 p-4 text-sm font-medium transition-colors min-w-[120px]',
        selected
          ? 'border-primary bg-primary/5 text-primary'
          : 'border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground',
      )}
      aria-pressed={selected}
    >
      <Icon className="size-5" />
      {label}
    </button>
  )
}

export function SettingsPage() {
  const { theme, setTheme } = useTheme()

  return (
    <div className="flex flex-1 flex-col w-full max-w-2xl mx-auto p-4 md:p-6 gap-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground font-primary">Settings</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Manage your app preferences.</p>
      </div>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Choose how MediTrack looks on your device.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <ThemeOption value="light" label="Light" icon={SunIcon} current={theme} onSelect={setTheme} />
            <ThemeOption value="dark" label="Dark" icon={MoonIcon} current={theme} onSelect={setTheme} />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
