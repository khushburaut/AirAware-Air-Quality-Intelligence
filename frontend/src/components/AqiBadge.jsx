import React from 'react'

export function getCategoryStyles(category) {
  switch (category) {
    case 'Good':
      return {
        bg: 'bg-emerald-500/15',
        border: 'border-emerald-400/35',
        text: 'text-emerald-300',
        dot: 'bg-emerald-400',
        hex: '#10b981',
      }
    case 'Moderate':
      return {
        bg: 'bg-cyan-500/15',
        border: 'border-cyan-400/35',
        text: 'text-cyan-300',
        dot: 'bg-cyan-400',
        hex: '#06b6d4',
      }
    case 'Poor':
      return {
        bg: 'bg-amber-500/15',
        border: 'border-amber-400/35',
        text: 'text-amber-300',
        dot: 'bg-amber-400',
        hex: '#f59e0b',
      }
    case 'Very Poor':
      return {
        bg: 'bg-orange-500/15',
        border: 'border-orange-400/35',
        text: 'text-orange-300',
        dot: 'bg-orange-500',
        hex: '#f97316',
      }
    case 'Severe':
    default:
      return {
        bg: 'bg-red-500/15',
        border: 'border-red-400/40',
        text: 'text-red-300',
        dot: 'bg-red-500',
        hex: '#ef4444',
      }
  }
}

export function AqiBadge({ category, size = 'md' }) {
  const styles = getCategoryStyles(category)
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${styles.bg} ${styles.border} ${styles.text} ${sizeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} />
      {category}
    </span>
  )
}
