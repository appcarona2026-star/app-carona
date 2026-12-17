import React from 'react'

interface AvatarProps {
  src?: string
  initial?: string
  size?: 'sm' | 'md' | 'lg'
  verified?: boolean
  alt?: string
  className?: string
}

export default function Avatar({
  src,
  initial,
  size = 'md',
  verified = false,
  alt = 'Avatar',
  className = '',
}: AvatarProps) {
  const sizeClasses = {
    sm: 'avatar-sm',
    md: 'avatar-md',
    lg: 'avatar-lg',
  }

  const baseClasses = `avatar ${sizeClasses[size]}`
  const verifiedClasses = verified ? 'avatar-verificado' : ''
  const finalClassName = [baseClasses, verifiedClasses, className]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={finalClassName} style={{ position: 'relative' }}>
      {src ? (
        <img src={src} alt={alt} className="avatar-img" />
      ) : (
        <div className="avatar-inicial">{initial?.slice(0, 1).toUpperCase()}</div>
      )}
    </div>
  )
}
