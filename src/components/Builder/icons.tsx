import type { SVGProps } from 'react'

/** Step icon exported from Figma. Decorative: the step title is next to it. */
export function StepIcon({ src, className }: { src: string; className?: string }) {
  return <img src={src} alt="" className={className} aria-hidden="true" />
}

export function Chevron({ up, ...props }: { up: boolean } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 10 7" fill="currentColor" aria-hidden="true" {...props}>
      <path d={up ? 'M5 0l5 7H0z' : 'M5 7L0 0h10z'} />
    </svg>
  )
}
