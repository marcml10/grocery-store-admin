export function RouteFallback() {
  return (
    <div className="card empty-state" role="status" aria-live="polite">
      <p className="text-body-sm">Loading view…</p>
    </div>
  )
}
