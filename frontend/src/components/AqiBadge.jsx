import React from 'react'

export function getCategoryStyles(category) {
  switch (category) {
    case 'Good':
      return {
        bg: 'bg-[#E8F8F1]',
        border: 'border-[#B9E8D3]',
        text: 'text-[#078B68]',
        dot: 'bg-[#078B68]',
        hex: '#078B68',
      }
    case 'Moderate':
      return {
        bg: 'bg-amber-50',
        border: 'border-amber-200',
        text: 'text-amber-700',
        dot: 'bg-amber-500',
        hex: '#d97706',
      }
    case 'Poor':
      return {
        bg: 'bg-orange-50',
        border: 'border-orange-200',
        text: 'text-orange-700',
        dot: 'bg-orange-500',
        hex: '#ea580c',
      }
    case 'Very Poor':
      return {
        bg: 'bg-rose-50',
        border: 'border-rose-200',
        text: 'text-rose-700',
        dot: 'bg-rose-500',
        hex: '#e11d48',
      }
    case 'Severe':
    default:
      return {
        bg: 'bg-red-50',
        border: 'border-red-200',
        text: 'text-red-700',
        dot: 'bg-red-600',
        hex: '#dc2626',
      }
  }
}

export function AqiBadge({ category, size = 'md' }) {
  const styles = getCategoryStyles(category)
  const sizeClass = size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${styles.bg} ${styles.border} ${styles.text} ${sizeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} />
      {category}
    </span>
  )
}
