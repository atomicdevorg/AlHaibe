import type { DepartmentSlug } from "@/lib/site"

interface LogoProps {
  className?: string
}

// Furniture: stylized armchair silhouette
export function FurnitureLogo({ className }: LogoProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3" />
      <path d="M3 13a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3H3v-3Z" />
      <path d="M5 16v3" />
      <path d="M19 16v3" />
    </svg>
  )
}

// Wood: stacked logs (end-grain rings)
export function WoodLogo({ className }: LogoProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="7" cy="8" r="3.5" />
      <circle cx="7" cy="8" r="1.2" />
      <circle cx="17" cy="8" r="3.5" />
      <circle cx="17" cy="8" r="1.2" />
      <circle cx="12" cy="16" r="3.5" />
      <circle cx="12" cy="16" r="1.2" />
    </svg>
  )
}

// Live edge: a slab outline with an organic edge
export function LiveEdgeLogo({ className }: LogoProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8c2 0 3-1 5-1s2.5 1.2 4.5 1.2S15 7 17 7s2.5.8 4 .8" />
      <path d="M3 16c2 0 2.8-.8 5-.8s2.6 1 4.5 1S15 15 17 15s2.5 1 4 1" />
      <path d="M3 8v8" />
      <path d="M21 7.8V16" />
    </svg>
  )
}

export const departmentLogos: Record<DepartmentSlug, React.FC<LogoProps>> = {
  furniture: FurnitureLogo,
  wood: WoodLogo,
  "live-edge": LiveEdgeLogo,
}
