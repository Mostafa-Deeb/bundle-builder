import type { SVGProps } from 'react'

/** Step icon exported from Figma. Decorative: the step title is next to it. */
export function StepIcon({ src, className }: { src: string; className?: string }) {
  return <img src={src} alt="" className={className} aria-hidden="true" />
}

/** Up-pointing triangle; the step rotates it 180° when collapsed, so the change can animate. */
export function Chevron(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 10 7" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M5 0l5 7H0z" />
    </svg>
  )
}
