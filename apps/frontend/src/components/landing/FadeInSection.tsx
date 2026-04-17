import { useEffect, useRef } from 'react'
import { cn } from '#/lib/utils'

interface FadeInSectionProps {
  children: React.ReactNode
  className?: string
  delay?: number
}

export function FadeInSection({ children, className, delay = 0 }: FadeInSectionProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.style.opacity = '1'
          el.style.transform = 'translateY(0)'
        }
      },
      { threshold: 0.15 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={cn('transition-[opacity,transform]', className)}
      style={{
        opacity: 0,
        transform: 'translateY(32px)',
        transitionDuration: '0.7s',
        transitionDelay: `${delay}s`,
        transitionTimingFunction: 'ease',
      }}
    >
      {children}
    </div>
  )
}
