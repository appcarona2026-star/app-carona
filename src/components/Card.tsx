import React from 'react'

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'highlighted'
  children: React.ReactNode
}

export default function Card({
  variant = 'default',
  children,
  className = '',
  ...props
}: CardProps) {
  const baseClasses = 'cartao'
  const variantClasses = {
    default: '',
    elevated: 'cartao-elevado',
    highlighted: 'cartao-destacado',
  }

  const finalClassName = [
    baseClasses,
    variantClasses[variant],
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={finalClassName} {...props}>
      {children}
    </div>
  )
}
