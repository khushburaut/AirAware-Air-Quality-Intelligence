import React from 'react'

export function GlassCard({ children, className = '', hover = false }) {
  return (
    <div
      className={`glass-card rounded-2xl p-5 ${hover ? 'glass-card-hover' : ''} ${className}`}
    >
      {children}
    </div>
  )
}
