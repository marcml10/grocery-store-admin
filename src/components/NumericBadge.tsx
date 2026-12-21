interface NumericBadgeProps {
  value: number
}

export function NumericBadge({ value }: NumericBadgeProps) {
  return (
    <span className="badge-numeric" role="status">
      {value}
    </span>
  )
}
