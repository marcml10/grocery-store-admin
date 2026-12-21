interface IconProps {
  name: string
  size?: number
  className?: string
}

export function Icon({ name, size = 18, className }: IconProps) {
  return (
    <span
      className={
        className
          ? `material-symbols-outlined ${className}`
          : 'material-symbols-outlined'
      }
      style={{ fontSize: `${size}px` }}
      aria-hidden="true"
    >
      {name}
    </span>
  )
}
