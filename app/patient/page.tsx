"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { getCurrentUser, getPrescriptionsByPatient, getUserById, type Prescription } from "@/lib/store"
import { useLanguage } from "@/lib/i18n"
import { Header } from "@/components/layout/header"
import { FileText, CheckCircle2, Clock, ChevronDown, ChevronUp } from 'lucide-react'
import { PatientEngagement } from "@/components/patient-engagement"
import { MedicationHistory } from "@/components/medication-history"
import { ExpandedPrescriptionView } from "@/components/expanded-prescription-view"

export default function PatientPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [currentUser, setCurrentUser] = useState(getCurrentUser())
  const [expandedPrescriptionId, setExpandedPrescriptionId] = useState<string | null>(null)

  const dataLoadedRef = useRef(false)

  useEffect(() => {
    /* eslint-disable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
    if (dataLoadedRef.current) return
    dataLoadedRef.current = true
    
    const user = getCurrentUser()
    
    if (!user) {
      router.push("/login")
      return
    }
    
    if (user.role !== "patient") {
      router.push("/login")
      return
    }

    setCurrentUser(user)
    const userPrescriptions = getPrescriptionsByPatient(user.id)
    setPrescriptions(userPrescriptions)
    /* eslint-enable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
  }, [router])

  if (!currentUser) {
    return null
  }

  const dispensedCount = prescriptions.filter(p => p.status === "dispensed").length
  const pendingCount = prescriptions.filter(p => p.status === "pending").length

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-b from-teal-50 to-white">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">
              {t("patient.welcome")}, {currentUser.name}
            </h1>
            <p className="text-muted-foreground">{t("patient.manageAndTrack")}</p>
          </div>

          <div className="grid gap-6 md:grid-cols-3 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("patient.dispensed")}
                </CardTitle>
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dispensedCount}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("patient.pending")}
                </CardTitle>
                <Clock className="h-4 w-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{pendingCount}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("patient.total")}
                </CardTitle>
                <FileText className="h-4 w-4 text-teal-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{prescriptions.length}</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h2 className="text-2xl font-bold">{t("nav.prescriptions")}</h2>
              
              {prescriptions.length === 0 ? (
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-center text-muted-foreground">
                      {t("patient.noPrescriptions")}
                    </p>
                  </CardContent>
                </Card>
              ) : (
                prescriptions.map((prescription) => {
                  const doctor = getUserById(prescription.doctorId)
                  const pharmacy = prescription.pharmacyId ? getUserById(prescription.pharmacyId) : null

                  return (
                    <div key={prescription.id}>
                      <Card>
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div>
                              <CardTitle>
                                {t("patient.prescriptionFrom")} {doctor?.name || "Unknown Doctor"}
                              </CardTitle>
                              <CardDescription>
                                {new Date(prescription.createdAt).toLocaleDateString()}
                              </CardDescription>
                            </div>
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-medium ${
                                prescription.status === "dispensed"
                                  ? "bg-green-100 text-green-800"
                                  : prescription.status === "pending"
                                  ? "bg-orange-100 text-orange-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {prescription.status === "dispensed"
                                ? t("patient.dispensed")
                                : prescription.status === "pending"
                                ? t("pharmacy.pending")
                                : t("patient.cancelled")}
                            </span>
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
                            <div className="space-y-3">
                              {prescription.medications.map((med, index) => (
                                <div
                                  key={index}
                                  className="border-l-4 border-teal-600 pl-4 py-2"
                                >
                                  <p className="font-medium">{med.name}</p>
                                  <div className="grid grid-cols-2 gap-2 mt-1 text-sm text-muted-foreground">
                                    <p>
                                      <span className="font-medium">{t("patient.dosage")}:</span> {med.dosage}
                                    </p>
                                    <p>
                                      <span className="font-medium">{t("patient.frequency")}:</span> {med.frequency}
                                    </p>
                                    <p>
                                      <span className="font-medium">{t("patient.duration")}:</span> {med.duration}
                                    </p>
                                    {med.instructions && (
                                      <p className="col-span-2">
                                        <span className="font-medium">{t("patient.instructions")}:</span> {med.instructions}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="pt-3 border-t">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="w-full"
                              onClick={() => setExpandedPrescriptionId(expandedPrescriptionId === prescription.id ? null : prescription.id)}
                            >
                              {expandedPrescriptionId === prescription.id ? (
                                <>
                                  <ChevronUp className="mr-2 h-4 w-4" />
                                  {t("patient.showLess")}
                                </>
                              ) : (
                                <>
                                  <ChevronDown className="mr-2 h-4 w-4" />
                                  {t("patient.viewMore")}
                                </>
                              )}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                      
                      {expandedPrescriptionId === prescription.id && (
                        <ExpandedPrescriptionView 
                          prescription={prescription}
                          onSearchPharmacies={() => console.log("Search pharmacies for prescription", prescription.id)}
                          onAcceptPharmacyResponse={(id) => console.log("Accept pharmacy response for prescription", id)}
                          onRejectPharmacyResponse={(id) => console.log("Reject pharmacy response for prescription", id)}
                        />
                      )}
                    </div>
                  )
                })
              )}
            </div>

            {/* Patient Engagement and Medication History Section */}
            <div className="space-y-6">
              <MedicationHistory patientId={currentUser.id} />
              
              <PatientEngagement patientId={currentUser.id} />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}