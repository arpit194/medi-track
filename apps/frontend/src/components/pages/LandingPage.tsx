import { LandingNav } from '#/components/landing/LandingNav'
import { HeroSection } from '#/components/landing/HeroSection'
import { HowItWorksSection } from '#/components/landing/HowItWorksSection'
import { FeaturesSection } from '#/components/landing/FeaturesSection'
import { BottomCta } from '#/components/landing/BottomCta'
import { LandingFooter } from '#/components/landing/LandingFooter'

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <LandingNav />
      <HeroSection />
      <HowItWorksSection />
      <FeaturesSection />
      <BottomCta />
      <LandingFooter />
    </div>
  )
}
