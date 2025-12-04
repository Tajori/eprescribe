"use client"

import { useEffect, useState } from "react"
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { UserCheck } from 'lucide-react'
import { getCurrentUser, updateDoctorProfile } from "@/lib/store"
import { useToast } from "@/hooks/use-toast"
import { useLanguage } from "@/lib/i18n"
import { Header } from "@/components/layout/header"

export default function CompleteProfilePage() {
  const router = useRouter()
  const { toast } = useToast()
  const { t } = useLanguage()
  const [licenseNumber, setLicenseNumber] = useState("")
  const [specialization, setSpecialization] = useState("")
  const [yearsOfExperience, setYearsOfExperience] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [currentUser, setCurrentUser] = useState(getCurrentUser())

  useEffect(() => {
    const user = getCurrentUser()
    
    if (!user) {
      router.push("/login")
      return
    }
    
    if (user.role !== "doctor") {
      router.push("/login")
      return
    }

    // If profile is already complete, redirect to dashboard
    if (user.licenseNumber) {
      router.push("/doctor")
      return
    }

    setCurrentUser(user)
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const years = parseInt(yearsOfExperience)
      
      if (isNaN(years) || years < 0) {
        toast({
          variant: "destructive",
          title: t("common.error"),
          description: "Please enter a valid number for years of experience",
        })
        setIsLoading(false)
        return
      }

      const success = updateDoctorProfile(licenseNumber, specialization, years)

      if (success) {
        toast({
          title: t("common.success"),
          description: "Profile completed successfully",
        })
        router.push("/doctor")
      } else {
        toast({
          variant: "destructive",
          title: t("common.error"),
          description: "Failed to update profile",
        })
      }
    } catch (error) {
      console.error("Profile update failed:", error)
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: "An error occurred",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (!currentUser) {
    return null
  }

  return (
    <>
      <Header />
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-teal-50 to-white p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-teal-600 p-4 rounded-2xl">
                <UserCheck className="h-12 w-12 text-white" />
              </div>
            </div>
            <CardTitle className="text-3xl">{t("doctor.completeProfile")}</CardTitle>
            <CardDescription>{t("doctor.profileSubtitle")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="licenseNumber">{t("doctor.licenseNumber")}</Label>
                <Input
                  id="licenseNumber"
                  type="text"
                  placeholder={t("doctor.licenseNumber")}
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  required
                  dir="ltr"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="specialization">{t("doctor.specialization")}</Label>
                <select
                  id="specialization"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  required
                >
                  <option value="">Select specialization</option>
                  <option value="General Practitioner">General Practitioner</option>
                  <option value="Cardiologist">Cardiologist</option>
                  <option value="Dermatologist">Dermatologist</option>
                  <option value="Pediatrician">Pediatrician</option>
                  <option value="Orthopedic">Orthopedic</option>
                  <option value="Neurologist">Neurologist</option>
                  <option value="Psychiatrist">Psychiatrist</option>
                  <option value="Ophthalmologist">Ophthalmologist</option>
                  <option value="ENT Specialist">ENT Specialist</option>
                  <option value="Gynecologist">Gynecologist</option>
                  <option value="Urologist">Urologist</option>
                  <option value="Dentist">Dentist</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="yearsOfExperience">{t("doctor.yearsOfExperience")}</Label>
                <Input
                  id="yearsOfExperience"
                  type="number"
                  min="0"
                  max="60"
                  placeholder={t("doctor.yearsOfExperience")}
                  value={yearsOfExperience}
                  onChange={(e) => setYearsOfExperience(e.target.value)}
                  required
                  dir="ltr"
                />
              </div>
              
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? t("doctor.completingProfile") : t("doctor.completeProfileButton")}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
