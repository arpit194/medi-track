import { Link } from '@tanstack/react-router'
import { ArrowRight, ChevronDown, Shield, Zap } from 'lucide-react'
import { buttonVariants } from '#/components/ui/button'
import { cn } from '#/lib/utils'
import { FadeInSection } from './FadeInSection'

const HERO_IMG =
  'https://static.prod-images.emergentagent.com/jobs/7e550d0c-1fc0-440d-bb33-fa0acea0ed71/images/57077e5bd3730323bc95dfab356918f297351ea5bd41f0130bf1b2613d285120.png'

export function HeroSection() {
  return (
    <section className="pt-32 pb-20 sm:pt-40 sm:pb-32 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <FadeInSection>
              <span className="inline-block text-xs font-semibold tracking-widest uppercase px-4 py-1.5 rounded-full mb-6 bg-primary/10 text-primary">
                AI-Powered Health Analytics
              </span>
            </FadeInSection>
            <FadeInSection delay={0.1}>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] text-foreground font-primary">
                Your medical reports,{' '}
                <span className="text-primary">decoded</span> and{' '}
                <span className="text-accent">tracked</span>.
              </h1>
            </FadeInSection>
            <FadeInSection delay={0.2}>
              <p className="text-base sm:text-lg leading-relaxed mt-6 max-w-lg text-muted-foreground font-body">
                Upload your lab reports. Our AI instantly extracts every parameter — platelet count,
                hemoglobin, cholesterol, thyroid, and dozens more — then tracks how they change over time.
              </p>
            </FadeInSection>
            <FadeInSection delay={0.3}>
              <div className="flex flex-wrap gap-4 mt-8">
                <Link
                  to="/signup"
                  className={cn(
                    buttonVariants({ size: 'lg' }),
                    'rounded-full px-8 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300',
                  )}
                >
                  Start Tracking Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                <button
                  type="button"
                  onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
                  className={cn(
                    buttonVariants({ variant: 'outline', size: 'lg' }),
                    'rounded-full px-8',
                  )}
                >
                  See How It Works
                  <ChevronDown className="ml-2 h-4 w-4" />
                </button>
              </div>
            </FadeInSection>
            <FadeInSection delay={0.4}>
              <div className="flex items-center gap-6 mt-10 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Shield className="h-4 w-4 text-primary" />
                  Private &amp; Secure
                </span>
                <span className="flex items-center gap-1.5">
                  <Zap className="h-4 w-4 text-accent" />
                  Instant AI Analysis
                </span>
              </div>
            </FadeInSection>
          </div>

          <FadeInSection delay={0.2} className="relative">
            <div className="rounded-2xl overflow-hidden shadow-2xl border border-border">
              <img
                src={HERO_IMG}
                alt="Medical analytics dashboard"
                className="w-full h-auto"
                loading="eager"
              />
            </div>
            <div className="absolute -bottom-4 -left-4 w-24 h-24 rounded-2xl -z-10 bg-primary/20" />
            <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full -z-10 bg-accent/20" />
          </FadeInSection>
        </div>
      </div>
    </section>
  )
}
