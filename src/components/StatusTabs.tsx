export interface TabOption<T extends string> {
  value: T
  label: string
  count?: number
}

interface StatusTabsProps<T extends string> {
  ariaLabel: string
  options: readonly TabOption<T>[]
  activeValue: T
  onChange: (value: T) => void
}

export function StatusTabs<T extends string>({
  ariaLabel,
  options,
  activeValue,
  onChange,
}: StatusTabsProps<T>) {
  return (
    <div role="tablist" aria-label={ariaLabel} className="tabs-track">
      {options.map((opt) => {
        const selected = opt.value === activeValue
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            className="tab-btn"
            onClick={() => onChange(opt.value)}
          >
            <span>{opt.label}</span>
            {opt.count !== undefined ? (
              <span className="tabular text-muted">{opt.count}</span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
