"use client"

import React, { useMemo, useState, useEffect, useRef } from "react"
import { CENTRAL_MEDICATION_LIST } from "@/lib/store"
import { cn } from "@/lib/utils"

interface Props {
  value: string
  onChange: (v: string) => void
  placeholder?: string
}

export function MedicationSelect({ value, onChange, placeholder }: Props) {
  const meds = useMemo(() => CENTRAL_MEDICATION_LIST.slice(), [])
  const [query, setQuery] = useState<string>(value || "")
  const [open, setOpen] = useState(false)
  const [filtered, setFiltered] = useState<string[]>([])
  const [isValid, setIsValid] = useState(true)
  const [highlighted, setHighlighted] = useState<number>(-1)
  const listRef = useRef<HTMLUListElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    setQuery(value || "")
    setIsValid(!value || meds.some(m => m.toLowerCase() === value.toLowerCase()))
  }, [value, meds])

  useEffect(() => {
    const q = query.trim().toLowerCase()
    if (!q) return setFiltered(meds.slice(0, 10))
    setFiltered(meds.filter(m => m.toLowerCase().includes(q)).slice(0, 10))
  }, [query, meds])

  useEffect(() => {
    // reset highlighted when filtered changes
    setHighlighted(filtered.length > 0 ? 0 : -1)
  }, [filtered])

  function handleSelect(med: string) {
    setQuery(med)
    onChange(med)
    setOpen(false)
    setHighlighted(-1)
  }

  function handleBlur() {
    // Validate on blur: only accept if in central list
    const valid = meds.some(m => m.toLowerCase() === query.trim().toLowerCase())
    setIsValid(valid)
    if (valid) onChange(meds.find(m => m.toLowerCase() === query.trim().toLowerCase()) || query)
    else onChange(query)
    setOpen(false)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true)
      return
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlighted(h => Math.min((filtered.length - 1), Math.max(0, h + 1)))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlighted(h => Math.max(0, h - 1))
    } else if (e.key === 'Enter') {
      if (open && highlighted >= 0 && filtered[highlighted]) {
        e.preventDefault()
        handleSelect(filtered[highlighted])
        inputRef.current?.blur()
      }
    } else if (e.key === 'Escape') {
      setOpen(false)
      setHighlighted(-1)
    }
  }

  return (
    <div className="relative">
      <input
        ref={inputRef}
        className={cn(
          "w-full rounded-md border px-3 py-2 shadow-sm focus-outline focus-ring",
          isValid ? "border-input" : "border-red-400 bg-red-50"
        )}
        value={query}
        placeholder={placeholder}
        onChange={(e) => { setQuery(e.target.value); setOpen(true) }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(handleBlur, 120)}
        onKeyDown={handleKeyDown}
        aria-invalid={!isValid}
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls="med-listbox"
        role="combobox"
      />

      {open && filtered.length > 0 && (
        <ul
          id="med-listbox"
          ref={listRef}
          role="listbox"
          aria-label="Medication suggestions"
          className="absolute z-50 mt-1 max-h-44 w-full overflow-auto rounded-md border bg-white shadow-sm"
        >
          {filtered.map((m, idx) => (
            <li
              key={m}
              role="option"
              aria-selected={highlighted === idx}
              className={cn(
                "px-3 py-2 cursor-pointer",
                highlighted === idx ? "bg-slate-100" : "hover:bg-slate-100"
              )}
              onMouseDown={(e) => { e.preventDefault(); handleSelect(m) }}
              onMouseEnter={() => setHighlighted(idx)}
            >
              {m}
            </li>
          ))}
        </ul>
      )}

      {!isValid && (
        <p role="status" aria-live="polite" className="text-xs text-red-600 mt-1">Medication must be selected from the central MOH list.</p>
      )}
    </div>
  )
}

export default MedicationSelect
