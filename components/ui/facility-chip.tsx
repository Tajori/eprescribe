import * as React from 'react'
import { cn } from '@/lib/utils'

interface Props {
  name: string
  code: string
  location?: string
  selected?: boolean
  onClick?: () => void
}

export function FacilityChip({ name, code, location, selected, onClick }: Props) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick && onClick() } }}
      aria-pressed={selected ? true : false}
      aria-label={`Select facility ${name} code ${code}`}
      className={cn(
        'p-4 border rounded-lg cursor-pointer transition-shadow flex items-center justify-between gap-4 focus-outline focus-ring',
        selected ? 'border-teal-600 bg-teal-50 shadow-sm' : 'border-gray-200 hover:shadow'
      )}
    >
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow">
          <span className="font-semibold text-teal-600">{code.split('-')[0] || code}</span>
        </div>
        <div>
          <div className="font-semibold">{name}</div>
          {location && <div className="text-sm text-muted-foreground">{location}</div>}
        </div>
      </div>

      <div className="text-right">
        <div className="text-xs text-muted-foreground">Code</div>
        <div className="font-mono font-bold text-teal-600">{code}</div>
      </div>
    </div>
  )
}

export default FacilityChip
