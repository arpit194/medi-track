import { BarChart3, FolderOpen, FileText, LineChart, Shield } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { FadeInSection } from './FadeInSection'

interface FeatureCardProps {
  icon: LucideIcon
  iconColor: string
  title: string
  description: string
  className?: string
  delay?: number
}

function FeatureCard({ icon: Icon, iconColor, title, description, className, delay }: FeatureCardProps) {
  return (
    <FadeInSection delay={delay} className={className}>
      <div className="rounded-2xl p-8 sm:p-10 h-full border border-border bg-background transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
        <Icon className="h-10 w-10 mb-4" style={{ color: iconColor }} />
        <h3 className="text-xl font-semibold mb-2 text-foreground font-primary">{title}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground font-body">{description}</p>
      </div>
    </FadeInSection>
  )
}

export function FeaturesSection() {
  return (
    <section className="py-24 sm:py-32 bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeInSection className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground font-primary">
            Everything you need
          </h2>
          <p className="text-base sm:text-lg mt-4 max-w-xl mx-auto text-muted-foreground font-body">
            Built for people who take their health seriously.
          </p>
        </FadeInSection>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <FeatureCard
            icon={BarChart3}
            iconColor="var(--color-primary)"
            title="Parameter Extraction"
            description="Every value, unit, and reference range is pulled directly from your report — no matter the format or layout. Nothing is missed."
            className="md:col-span-7"
          />
          <FeatureCard
            icon={FolderOpen}
            iconColor="var(--color-accent)"
            title="Session-Based Organisation"
            description="Group reports into sessions — annual checkups, post-surgery, ongoing treatment. Keep each analysis separate and organised."
            className="md:col-span-5"
            delay={0.1}
          />
          <FeatureCard
            icon={FileText}
            iconColor="#3B82F6"
            title="PDF & Image Support"
            description="Upload PDFs or snap photos. Our AI handles any format from any lab."
            className="md:col-span-4"
            delay={0.15}
          />
          <FeatureCard
            icon={LineChart}
            iconColor="var(--color-primary)"
            title="Visual Trend Analysis"
            description="Beautiful charts show how each parameter changes across reports within a session."
            className="md:col-span-4"
            delay={0.2}
          />
          <FeatureCard
            icon={Shield}
            iconColor="var(--color-destructive)"
            title="Secure & Private"
            description="Your data is isolated to your account. JWT authentication and encrypted storage keep your health info safe."
            className="md:col-span-4"
            delay={0.25}
          />
        </div>
      </div>
    </section>
  )
}
