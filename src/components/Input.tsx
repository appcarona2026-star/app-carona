import React from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
  isFloating?: boolean
}

export default function Input({
  label,
  error,
  helperText,
  isFloating = false,
  className = '',
  id,
  ...props
}: InputProps) {
  const finalId = id || `input-${Math.random().toString(36).substr(2, 9)}`
  const containerClasses = isFloating ? 'campo-label-floante' : ''
  const inputClasses = [
    'campo',
    error && 'campo-erro',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={containerClasses}>
      {label && !isFloating && (
        <label htmlFor={finalId} style={{ display: 'block', marginBottom: '0.5rem' }}>
          {label}
        </label>
      )}
      <input id={finalId} className={inputClasses} {...props} />
      {isFloating && label && <label htmlFor={finalId}>{label}</label>}
      {error && <p className="erro">{error}</p>}
      {helperText && !error && <p className="texto-suave" style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>{helperText}</p>}
    </div>
  )
}
