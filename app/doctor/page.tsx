"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getCurrentUser, getPrescriptionsByDoctor, getDoctorFacility, getUserById, type Prescription } from "@/lib/store"
import { useLanguage } from "@/lib/i18n"
import { Header } from "@/components/layout/header"
import { FileText, Activity, Clock, Plus } from 'lucide-react'
import Link from "next/link"

export default function DoctorPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [currentUser, setCurrentUser] = useState(getCurrentUser())
  const [facilityCode, setFacilityCode] = useState<string | null>(null)

  const dataLoadedRef = useRef(false)

  useEffect(() => {
    /* eslint-disable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
    if (dataLoadedRef.current) return
    dataLoadedRef.current = true
    
    const user = getCurrentUser()
    const facility = getDoctorFacility()
    
    if (!user || !facility) {
      router.push("/login")
      return
    }
    
    if (user.role !== "doctor") {
      router.push("/login")
      return
    }

    setCurrentUser(user)
    setFacilityCode(facility)
    const doctorPrescriptions = getPrescriptionsByDoctor(user.id)
    setPrescriptions(doctorPrescriptions)
    /* eslint-enable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
  }, [router])

  if (!currentUser || !facilityCode) {
    return null
  }

  const activePrescriptions = prescriptions.filter(p => p.status === "pending").length
  const totalPrescriptions = prescriptions.length

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-b from-teal-50 to-white">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8 flex justify-between items-start">
            <div>
              <h1 className="text-4xl font-bold mb-2">
                {t("doctor.welcome")} {currentUser.name}
              </h1>
              <p className="text-muted-foreground">{t("doctor.dashboard")}</p>
              <p className="text-sm text-teal-600 mt-1">
                {t("doctor.currentFacility")}: {facilityCode}
              </p>
            </div>
            <Button onClick={() => router.push("/doctor/prescriptions/new")}>
              <Plus className="h-4 w-4 mr-2" />
              {t("doctor.newPrescription")}
            </Button>
          </div>

          <div className="grid gap-6 md:grid-cols-3 mb-8">
            <Card compact>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("doctor.activePrescriptions")}
                </CardTitle>
                <Activity className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{activePrescriptions}</div>
              </CardContent>
            </Card>

            <Card compact>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("doctor.totalPrescriptions")}
                </CardTitle>
                <FileText className="h-4 w-4 text-teal-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalPrescriptions}</div>
              </CardContent>
            </Card>

            <Card compact>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("doctor.pendingReviews")}
                </CardTitle>
                <Clock className="h-4 w-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">0</div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">{t("doctor.recentActivity")}</h2>
            </div>
            
            {prescriptions.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <p className="text-center text-muted-foreground">
                    {t("doctor.noPrescriptions")}
                  </p>
                </CardContent>
              </Card>
            ) : (
              prescriptions.slice(0, 10).map((prescription) => {
                const patient = getUserById(prescription.patientId)

                return (
                  <Card key={prescription.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle>
                            {t("doctor.prescriptionFor")} {patient?.name || "Unknown Patient"}
                          </CardTitle>
                          <CardDescription>
                            {t("doctor.prescribedOn")}: {new Date(prescription.createdAt).toLocaleDateString()}
                          </CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-medium ${
                              prescription.status === "dispensed"
                                ? "bg-green-100 text-green-800"
                                : prescription.status === "approved"
                                ? "bg-blue-100 text-blue-800"
                                : prescription.status === "cancelled"
                                ? "bg-red-100 text-red-800"
                                : "bg-orange-100 text-orange-800"
                            }`}
                          >
                            {prescription.status === "dispensed"
                              ? t("patient.dispensed")
                              : prescription.status === "approved"
                              ? "Approved"
                              : prescription.status === "cancelled"
                              ? t("patient.cancelled")
                              : t("pharmacy.pending")}
                          </span>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h4 className="font-semibold mb-1">{t("patient.diagnosis")}</h4>
                        <p className="text-sm text-muted-foreground">{prescription.diagnosis}</p>
                      </div>

                      {prescription.notes && (
                        <div>
                          <h4 className="font-semibold mb-1">{t("patient.notes")}</h4>
                          <p className="text-sm text-muted-foreground">{prescription.notes}</p>
                        </div>
                      )}

                      <div>
                        <h4 className="font-semibold mb-2">{t("patient.medications")}</h4>
                        <div className="space-y-2">
                          {prescription.medications.map((med, index) => (
                            <div
                              key={index}
                              className="border-l-4 border-teal-600 pl-4 py-2"
                            >
                              <p className="font-medium">{med.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {med.dosage} - {med.frequency} - {med.duration}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <Link href={`/doctor/prescriptions/${prescription.id}`}>
                          <Button variant="outline" size="sm">
                            View Details
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                )
              })
            )}
          </div>
        </div>
      </div>
    </>
  )
}
