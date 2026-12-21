import { Icon } from './Icon.tsx'

interface KpiCardProps {
  label: string
  value: string | number
  meta: string
  metaTone?: 'primary' | 'warning' | 'error' | 'muted'
  icon: string
}

export function KpiCard({
  label,
  value,
  meta,
  metaTone = 'muted',
  icon,
}: KpiCardProps) {
  const toneClass =
    metaTone === 'primary'
      ? 'text-primary'
      : metaTone === 'error'
        ? 'text-error'
        : 'text-muted'

  return (
    <article className="card kpi-card">
      <header className="kpi-header">
        <h3 className="text-label-md text-muted">{label}</h3>
        <Icon name={icon} size={18} className="text-muted" />
      </header>
      <div className="kpi-value-row">
        <p className="text-headline-lg tabular">{value}</p>
        <span className={`text-body-sm tabular ${toneClass}`}>{meta}</span>
      </div>
    </article>
  )
}
