import { FadeInSection } from './FadeInSection'

const STEP_UPLOAD =
  'https://images.unsplash.com/photo-1576091160550-2173dba999ef?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODl8MHwxfHNlYXJjaHwxfHxtZWRpY2FsJTIwcmVwb3J0JTIwdXBsb2FkJTIwbGFwdG9wJTIwaGVhbHRoY2FyZXxlbnwwfHx8fDE3NzU4OTE5Mzh8MA&ixlib=rb-4.1.0&q=85'
const STEP_AI =
  'https://static.prod-images.emergentagent.com/jobs/7e550d0c-1fc0-440d-bb33-fa0acea0ed71/images/cedb3350eb0033a3ab8a1c2dacaa2e171d1cbc2879a1179721a84365a5c186ff.png'
const STEP_TRENDS =
  'https://static.prod-images.emergentagent.com/jobs/7e550d0c-1fc0-440d-bb33-fa0acea0ed71/images/4fb04ee9700b63dbde83dbbac5e251a943b9258b94a169b8577d43c25aafb2a4.png'

interface StepProps {
  number: string
  label: string
  labelColor: string
  stepColor: string
  title: string
  description: string
  image: string
  imageAlt: string
  reverse?: boolean
}

function Step({ number, label, labelColor, stepColor, title, description, image, imageAlt, reverse }: StepProps) {
  return (
    <div className={`grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center mb-24 sm:mb-32`}>
      <FadeInSection className={reverse ? 'order-2 lg:order-1' : ''}>
        {reverse ? (
          <StepContent number={number} label={label} labelColor={labelColor} stepColor={stepColor} title={title} description={description} />
        ) : (
          <StepImage image={image} imageAlt={imageAlt} />
        )}
      </FadeInSection>
      <FadeInSection delay={0.15} className={reverse ? 'order-1 lg:order-2' : ''}>
        {reverse ? (
          <StepImage image={image} imageAlt={imageAlt} />
        ) : (
          <StepContent number={number} label={label} labelColor={labelColor} stepColor={stepColor} title={title} description={description} />
        )}
      </FadeInSection>
    </div>
  )
}

function StepImage({ image, imageAlt }: { image: string; imageAlt: string }) {
  return (
    <div className="rounded-2xl overflow-hidden shadow-lg border border-border">
      <img src={image} alt={imageAlt} className="w-full h-auto object-cover max-h-[400px]" loading="lazy" />
    </div>
  )
}

function StepContent({ number, label, labelColor, stepColor, title, description }: Omit<StepProps, 'image' | 'imageAlt' | 'reverse'>) {
  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white font-primary"
          style={{ backgroundColor: stepColor }}
        >
          {number}
        </div>
        <span className="text-sm font-semibold tracking-wide uppercase" style={{ color: labelColor }}>
          {label}
        </span>
      </div>
      <h3 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4 text-foreground font-primary">
        {title}
      </h3>
      <p className="text-base leading-relaxed text-muted-foreground font-body">{description}</p>
    </div>
  )
}

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-24 sm:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeInSection className="text-center mb-20">
          <span className="inline-block text-xs font-semibold tracking-widest uppercase px-4 py-1.5 rounded-full mb-4 bg-accent/15 text-accent">
            How It Works
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground font-primary">
            Three steps to health clarity
          </h2>
          <p className="text-base sm:text-lg mt-4 max-w-2xl mx-auto text-muted-foreground font-body">
            Go from stacks of paper reports to actionable health insights in minutes.
          </p>
        </FadeInSection>

        <Step
          number="1"
          label="Upload"
          labelColor="var(--color-primary)"
          stepColor="var(--color-primary)"
          title="Upload your lab reports"
          description="Drop in your PDF or snap a photo of your medical report. We support blood work, thyroid panels, lipid profiles, renal function tests, and more. Create separate sessions for different check-ups — annual physicals, post-surgery monitoring, or ongoing treatments."
          image={STEP_UPLOAD}
          imageAlt="Upload medical reports"
        />

        <Step
          number="2"
          label="AI Extraction"
          labelColor="var(--color-accent)"
          stepColor="var(--color-accent)"
          title="AI reads every parameter"
          description="Our AI engine extracts every medical parameter from your report — no matter the format or layout. Values, units, and reference ranges are all captured so you can see at a glance what's normal and what needs attention."
          image={STEP_AI}
          imageAlt="AI extraction process"
          reverse
        />

        <Step
          number="3"
          label="Visualize"
          labelColor="#3B82F6"
          stepColor="#3B82F6"
          title="Track trends over time"
          description="Watch your health parameters evolve with beautiful trend charts. See how your platelet count, hemoglobin, cholesterol, or any parameter changes across consecutive reports within a session."
          image={STEP_TRENDS}
          imageAlt="Visualize health trends"
        />
      </div>
    </section>
  )
}
