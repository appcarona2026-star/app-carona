import React from 'react'

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  type?: 'info' | 'success' | 'warning' | 'error'
  title?: string
  children: React.ReactNode
  closeable?: boolean
  onClose?: () => void
}

export default function Alert({
  type = 'info',
  title,
  children,
  closeable = false,
  onClose,
  className = '',
  ...props
}: AlertProps) {
  const typeClasses = {
    info: 'alerta-info',
    success: 'alerta-sucesso',
    warning: 'alerta-aviso',
    error: 'alerta-erro',
  }

  const finalClassName = [
    'alerta',
    typeClasses[type],
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={finalClassName} role="alert" {...props}>
      {title && <strong>{title}</strong>}
      {title && <br />}
      {children}
      {closeable && (
        <button
          onClick={onClose}
          style={{
            marginLeft: '0.5rem',
            background: 'none',
            border: 'none',
            color: 'inherit',
            cursor: 'pointer',
            fontSize: '1.2rem',
            padding: 0,
          }}
          aria-label="Fechar alerta"
        >
          ✕
        </button>
      )}
    </div>
  )
}
