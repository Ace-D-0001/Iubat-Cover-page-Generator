import React from 'react'

interface IubatLogoProps {
  className?: string
  customSrc?: string | null
  opacity?: number
  style?: React.CSSProperties
}

export const IubatLogo: React.FC<IubatLogoProps> = ({
  className = 'h-24 w-auto',
  customSrc,
  opacity = 1,
  style,
}) => {
  return (
    <img
      src={customSrc || '/iubat-logo.png'}
      alt="IUBAT Logo"
      width={336}
      height={295}
      className={className}
      style={{ opacity, objectFit: 'contain', ...style }}
    />
  )
}
