"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser } from "@/lib/store"
import { Header } from "@/components/layout/header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function FacilityDashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<any | null>(null)

  useEffect(() => {
    const u = getCurrentUser()
    if (!u || u.role !== 'facility') {
      router.push('/login')
      return
    }
    setUser(u)
  }, [router])

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Facility Dashboard</CardTitle>
              <CardDescription>{user.name}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button onClick={() => router.push(`/facility/doctors`)}>Manage Doctors</Button>
                <Button onClick={() => router.push(`/facility/patients`)}>Manage Patients</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
