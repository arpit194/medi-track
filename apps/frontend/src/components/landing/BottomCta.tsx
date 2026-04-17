import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { buttonVariants } from '#/components/ui/button'
import { cn } from '#/lib/utils'
import { FadeInSection } from './FadeInSection'

export function BottomCta() {
  return (
    <section className="py-24 sm:py-32 bg-foreground">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <FadeInSection>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-6 text-background font-primary">
            Stop guessing. Start tracking.
          </h2>
          <p className="text-base sm:text-lg leading-relaxed mb-10 text-background/70 font-body">
            Upload your first medical report today and see your health data come to life. It only takes a minute.
          </p>
          <Link
            to="/signup"
            className={cn(
              buttonVariants({ size: 'lg' }),
              'rounded-full px-10 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 bg-accent text-foreground hover:bg-accent/90',
            )}
          >
            Get Started — It&apos;s Free
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </FadeInSection>
      </div>
    </section>
  )
}
