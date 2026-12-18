import React from 'react'

interface ChipProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string
  removable?: boolean
  active?: boolean
  onRemove?: () => void
}

export default function Chip({
  label,
  removable = false,
  active = false,
  onRemove,
  className = '',
  ...props
}: ChipProps) {
  const baseClasses = 'chip'
  const activeClasses = active ? 'chip-ativo' : ''
  const removableClasses = removable ? 'chip-removivel' : ''

  const finalClassName = [
    baseClasses,
    activeClasses,
    removableClasses,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={finalClassName} {...props}>
      {label}
      {removable && (
        <button
          onClick={onRemove}
          aria-label={`Remover ${label}`}
          style={{
            background: 'none',
            border: 'none',
            color: 'inherit',
            cursor: 'pointer',
            padding: 0,
            fontSize: '1rem',
          }}
        >
          ✕
        </button>
      )}
    </div>
  )
}
