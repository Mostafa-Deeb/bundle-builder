import type { ReactNode, SVGProps } from 'react'

/** Placeholder outlines of the Figma step icons. Swap for the exported SVGs. */
const paths: Record<string, ReactNode> = {
  camera: (
    <>
      <rect x="4" y="3" width="16" height="13" rx="2" />
      <circle cx="12" cy="9.5" r="3" />
      <path d="M8 21h8M12 16v5" />
    </>
  ),
  shield: <path d="M12 3l7 3v5c0 5-3.2 8.6-7 10-3.8-1.4-7-5-7-10V6l7-3z" />,
  sensor: (
    <>
      <rect x="8" y="3" width="8" height="6" rx="1.5" />
      <path d="M6 13c3.5 2.5 8.5 2.5 12 0M4 16.5c4.7 3.4 11.3 3.4 16 0M2.5 20c5.6 3.6 13.4 3.6 19 0" />
    </>
  ),
  grid: (
    <>
      {[6, 12, 18].flatMap((y) =>
        [6, 12, 18].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" />),
      )}
    </>
  ),
}

export function StepIcon({ name, ...props }: { name: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name] ?? paths.grid}
    </svg>
  )
}

export function Chevron({ up, ...props }: { up: boolean } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 10 6" fill="currentColor" aria-hidden="true" {...props}>
      <path d={up ? 'M5 0l5 6H0z' : 'M5 6L0 0h10z'} />
    </svg>
  )
}
