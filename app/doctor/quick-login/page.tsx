"use client"

import { useState } from "react"
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Stethoscope } from 'lucide-react'
import { completeDoctorLogin, getFacilities, loginDoctor } from "@/lib/store"
import { useToast } from "@/hooks/use-toast"
import { useLanguage } from "@/lib/i18n"
import { Header } from "@/components/layout/header"

export default function QuickLoginPage() {
  const router = useRouter()
  const { toast } = useToast()
  const { t } = useLanguage()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [facilityCode, setFacilityCode] = useState("")
  const [selectedFacility, setSelectedFacility] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const facilities = getFacilities()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // First, authenticate the doctor
      const doctor = loginDoctor(email, password)
      
      if (!doctor) {
        toast({
          variant: "destructive",
          title: t("common.error"),
          description: t("login.invalidCredentials"),
        })
        setIsLoading(false)
        return
      }

      // Then, complete the login with facility code
      const code = selectedFacility || facilityCode
      
      if (!code) {
        toast({
          variant: "destructive",
          title: t("common.error"),
          description: t("doctor.enterFacilityCode"),
        })
        setIsLoading(false)
        return
      }

      const success = completeDoctorLogin(code)

      if (success) {
        toast({
          title: t("common.success"),
          description: t("login.welcomeBack"),
        })

        // Check if doctor profile is complete
        if (!doctor.licenseNumber) {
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
    } catch (error) {
      console.error("Login failed:", error)
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("login.loginError"),
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Header />
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-teal-50 to-white p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-teal-600 p-4 rounded-2xl">
                <Stethoscope className="h-12 w-12 text-white" />
              </div>
            </div>
            <CardTitle className="text-3xl">{t("doctor.quickLogin")}</CardTitle>
            <CardDescription>{t("doctor.quickSignIn")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">{t("login.emailLabel")}</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder={t("login.emailLabel")}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    dir="ltr"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="password">{t("login.passwordLabel")}</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder={t("login.passwordLabel")}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    dir="ltr"
                  />
                </div>
              </div>

              {facilities.length > 0 && (
                <>
                  <div className="space-y-3">
                    <Label>{t("doctor.selectFacilityCode")}</Label>
                    <div className="grid gap-2">
                      {facilities.map((facility) => (
                        <div
                          key={facility.id}
                          onClick={() => {
                            setSelectedFacility(facility.code)
                            setFacilityCode("")
                          }}
                          className={`p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                            selectedFacility === facility.code
                              ? "border-teal-600 bg-teal-50"
                              : "border-gray-200 hover:border-teal-300"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-semibold text-sm">{facility.name}</p>
                              <p className="text-xs text-muted-foreground">{facility.location}</p>
                            </div>
                            <p className="font-mono font-bold text-teal-600 text-sm">
                              {facility.code}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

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
                </>
              )}

              <div className="space-y-2">
                <Label htmlFor="facilityCode">{t("doctor.facilityCode")}</Label>
                <Input
                  id="facilityCode"
                  type="text"
                  placeholder={t("doctor.codePlaceholder")}
                  value={facilityCode}
                  onChange={(e) => {
                    setFacilityCode(e.target.value.toUpperCase())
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
