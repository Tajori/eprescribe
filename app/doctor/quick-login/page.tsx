"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function QuickLoginPage() {
  const router = useRouter()

  useEffect(() => {
    router.replace("/login")
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-teal-50 to-white p-6 text-center">
      <div className="space-y-2">
        <p className="text-lg font-semibold text-gray-800">Doctor quick login has moved.</p>
        <p className="text-sm text-gray-600">Use email and password to sign in. Redirecting…</p>
      </div>
    </div>
  )
}
