import Icon from './Icon.jsx'

// Accessible labelled input that renders inline validation state.
// `as` picks input | textarea | select. Shows a live counter when maxLength set.
export default function Field({
  label,
  name,
  value,
  onChange,
  error,
  required = false,
  as = 'input',
  hint,
  maxLength,
  children,
  ...rest
}) {
  const invalid = Boolean(error)
  const describedBy = invalid ? `${name}-error` : hint ? `${name}-hint` : undefined
  const common = {
    id: name,
    name,
    value,
    onChange,
    'aria-invalid': invalid || undefined,
    'aria-describedby': describedBy,
    maxLength,
    ...rest,
  }

  return (
    <div className={`field${invalid ? ' is-invalid' : ''}`}>
      <label className="field__label" htmlFor={name}>
        <span>
          {label} {required && <span className="field__req" aria-hidden="true">*</span>}
        </span>
        {maxLength && (
          <span className="field__counter">{String(value ?? '').length}/{maxLength}</span>
        )}
      </label>

      {as === 'textarea' ? (
        <textarea className="field__textarea" {...common} />
      ) : as === 'select' ? (
        <select className="field__select" {...common}>{children}</select>
      ) : (
        <input className="field__input" {...common} />
      )}

      {invalid ? (
        <span className="field__error" id={`${name}-error`} role="alert">
          <Icon name="close" size={13} strokeWidth={2.4} /> {error}
        </span>
      ) : hint ? (
        <span className="field__hint" id={`${name}-hint`}>{hint}</span>
      ) : null}
    </div>
  )
}
