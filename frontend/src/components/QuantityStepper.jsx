export default function QuantityStepper({ value, max, min = 1, onChange, label = 'Quantity', disabled = false }) {
  const upper = Math.max(min, max)
  const set = (next) => onChange(Math.max(min, Math.min(upper, next)))

  return (
    <div className="quantity-stepper" role="group" aria-label={label}>
      <button
        type="button"
        className="btn btn-sm"
        onClick={() => set(value - 1)}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
      >
        <i className="bi bi-dash" aria-hidden="true" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        className="form-control form-control-sm"
        value={value}
        min={min}
        max={upper}
        disabled={disabled}
        aria-label={label}
        onChange={(event) => {
          const next = Number.parseInt(event.target.value, 10)
          if (!Number.isNaN(next)) set(next)
        }}
      />
      <button
        type="button"
        className="btn btn-sm"
        onClick={() => set(value + 1)}
        disabled={disabled || value >= upper}
        aria-label="Increase quantity"
      >
        <i className="bi bi-plus" aria-hidden="true" />
      </button>
    </div>
  )
}
