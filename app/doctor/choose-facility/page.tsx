"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Building2 } from 'lucide-react'
import { getPendingDoctor, completeDoctorLogin, getFacilities, type Facility } from "@/lib/store"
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
  const [manualCode, setManualCode] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const [pendingDoctor, setPendingDoctor] = useState(getPendingDoctor())

  const dataLoadedRef = useRef(false)

  useEffect(() => {
    /* eslint-disable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
    if (dataLoadedRef.current) return
    dataLoadedRef.current = true
    
    const doctor = getPendingDoctor()
    
    if (!doctor) {
      router.push("/login")
      return
    }

    setPendingDoctor(doctor)
    const allFacilities = getFacilities()
    setFacilities(allFacilities)
    /* eslint-enable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    const facilityCode = selectedFacility || manualCode

    if (!facilityCode) {
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("doctor.enterFacilityCode"),
      })
      setIsLoading(false)
      return
    }

    const success = completeDoctorLogin(facilityCode)

    if (success) {
      toast({
        title: t("common.success"),
        description: t("login.welcomeBack"),
      })

      // Check if doctor profile is complete
      if (!pendingDoctor?.licenseNumber) {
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

  if (!pendingDoctor) {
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
            <CardDescription>{t("doctor.selectFacilityEnterCode")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {facilities.length > 0 && (
                <div className="space-y-3">
                  <Label>{t("doctor.selectFacilityCode")}</Label>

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
                        return f.name.toLowerCase().includes(q) || f.code.toLowerCase().includes(q) || (f.location || '').toLowerCase().includes(q)
                      })
                      .map((facility) => (
                        <FacilityChip
                          key={facility.id}
                          name={facility.name}
                          code={facility.code}
                          location={facility.location}
                          selected={selectedFacility === facility.code}
                          onClick={() => { setSelectedFacility(facility.code); setManualCode("") }}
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

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-muted-foreground">
                    {t("common.or")} {t("doctor.enterCode")}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="manualCode">{t("doctor.facilityCode")}</Label>
                <Input
                  id="manualCode"
                  type="text"
                  placeholder={t("doctor.codePlaceholder")}
                  value={manualCode}
                  onChange={(e) => {
                    setManualCode(e.target.value.toUpperCase())
                    setSelectedFacility("")
                  }}
                  dir="ltr"
                />
                <p className="text-xs text-muted-foreground">
                  {t("doctor.codeHelp")}
                </p>
              </div>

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
