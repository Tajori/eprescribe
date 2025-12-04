"use client"

import { useEffect } from "react"
import { seedInitialData } from "@/lib/store"

export function AppInitializer() {
  useEffect(() => {
    seedInitialData()
  }, [])

  return null
}
