import type { Condition } from '../../content/site'

const descriptions: Record<Condition, string> = {
  heat: 'Automotive masking tape along a painted panel under paint-booth infrared heating lamps',
  cold: 'Frosted vehicle window trim and bodywork under freezing winter conditions',
  vibration: 'Cloth automotive wire harness tape wrapped securely around a door wiring bundle',
  moisture: 'Water droplets beading along an automotive door weather seal and body seam',
  chemicals: 'Technician cleaning a taped automotive panel with a microfiber cloth and surface cleaner',
  uv: 'Exterior automotive trim bonded to a metallic body panel in direct sunlight',
}

export function ConditionArt({ id, tint, label }: { id: Condition; tint: string; label: string }) {
  return (
    <img
      src={`/assets/conditions/${id}.webp`}
      alt={`${label}: ${descriptions[id]}`}
      className="mb-condart"
      style={{ backgroundColor: tint }}
      loading="eager"
      decoding="async"
      draggable={false}
    />
  )
}
