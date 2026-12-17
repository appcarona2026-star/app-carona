import React from 'react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'tertiary' | 'whatsapp' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  fullWidth?: boolean
  isLoading?: boolean
  children: React.ReactNode
}

export default function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  isLoading = false,
  children,
  className = '',
  ...props
}: ButtonProps) {
  const baseClasses = 'botao'
  const variantClasses = {
    primary: 'botao-principal',
    secondary: 'botao-secundario',
    tertiary: 'botao-terciario',
    whatsapp: 'botao-whatsapp',
    danger: 'botao-erro',
  }
  const sizeClasses = {
    sm: 'botao-sm',
    md: '',
    lg: 'botao-lg',
  }
  const widthClasses = fullWidth ? 'botao-bloco' : ''
  const loadingClasses = isLoading ? 'botao-carregando' : ''

  const finalClassName = [
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    widthClasses,
    loadingClasses,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button className={finalClassName} disabled={isLoading || props.disabled} {...props}>
      {children}
    </button>
  )
}
