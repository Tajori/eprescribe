"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Building2 } from 'lucide-react'
import { getPendingDoctor, getCurrentUser, completeDoctorLogin, saveFacilities, type Facility, type User } from "@/lib/store"
import FacilityChip from '@/components/ui/facility-chip'
import { useToast } from "@/hooks/use-toast"
import { useLanguage } from "@/lib/i18n"
import { Header } from "@/components/layout/header"

export default function ChooseFacilityPage() {
  const router = useRouter()
  const { toast } = useToast()
  const { t } = useLanguage()
  const [facilities, setFacilities] = useState<Facility[]>([])
  const [selectedFacility, setSelectedFacility] = useState<string>("")
  const [filter, setFilter] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const [doctor, setDoctor] = useState<User | null>(null)

  const dataLoadedRef = useRef(false)

  useEffect(() => {
    /* eslint-disable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
    if (dataLoadedRef.current) return
    dataLoadedRef.current = true
    
    const pending = getPendingDoctor() || getCurrentUser()

    if (!pending || pending.role !== "doctor") {
      router.push("/login")
      return
    }

    setDoctor(pending)

    // Load facilities from API and scope to the doctor's assignments.
    ;(async () => {
      try {
        const res = await fetch('/api/facilities', { cache: 'no-store' })
        const data = await res.json()
        if (!res.ok) return

        const allFacilities: Facility[] = data.facilities || []
        const scoped = pending.facilityIds && pending.facilityIds.length
          ? allFacilities.filter(f => pending.facilityIds?.includes(f.id))
          : allFacilities

        setFacilities(scoped)
        saveFacilities(scoped)

        // Auto-select if only one facility is available.
        if (scoped.length === 1) {
          setSelectedFacility(scoped[0].id)
        }
      } catch (err) {
        console.error('Failed to load facilities', err)
      }
    })()
    /* eslint-enable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    if (!selectedFacility) {
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("doctor.selectFacility"),
      })
      setIsLoading(false)
      return
    }

    const success = completeDoctorLogin(selectedFacility)

    if (success) {
      toast({
        title: t("common.success"),
        description: t("login.welcomeBack"),
      })

      // Check if doctor profile is complete
      if (!doctor?.licenseNumber) {
        router.push("/doctor/complete-profile")
      } else {
        router.push("/doctor")
      }
    } else {
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: "Invalid facility code",
      })
    }

    setIsLoading(false)
  }

  if (!doctor) {
    return null
  }

  return (
    <>
      <Header />
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-teal-50 to-white p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-teal-600 p-4 rounded-2xl">
                <Building2 className="h-12 w-12 text-white" />
              </div>
            </div>
            <CardTitle className="text-3xl">{t("doctor.selectFacility")}</CardTitle>
            <CardDescription>{t("doctor.selectFacility")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {facilities.length > 0 && (
                <div className="space-y-3">
                  <Label>{t("doctor.selectFacility")}</Label>

                  <div className="flex items-center gap-3">
                    <Input
                      placeholder={t("doctor.searchFacilityPlaceholder")}
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                    />
                  </div>

                  <div className="grid gap-3">
                    {facilities
                      .filter(f => {
                        const q = filter.trim().toLowerCase()
                        if (!q) return true
                        return f.name.toLowerCase().includes(q) || (f.location || '').toLowerCase().includes(q)
                      })
                      .map((facility) => (
                        <FacilityChip
                          key={facility.id}
                          name={facility.name}
                          code={facility.code}
                          location={facility.location}
                          selected={selectedFacility === facility.id}
                          onClick={() => { setSelectedFacility(facility.id) }}
                        />
                      ))}
                  </div>
                </div>
              )}

              {facilities.length === 0 && (
                <p className="text-center text-muted-foreground">
                  {t("doctor.noFacilitiesAvailable")}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? t("doctor.startingShift") : t("doctor.startShift")}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
