"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getCurrentUser, getPrescriptions, dispensePrescription, getUserById, type Prescription } from "@/lib/store"
import { useLanguage } from "@/lib/i18n"
import { Header } from "@/components/layout/header"
import { FileText, CheckCircle2, Clock, Package } from 'lucide-react'
import { useToast } from "@/hooks/use-toast"

export default function PharmacyPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const { toast } = useToast()
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [currentUser, setCurrentUser] = useState(getCurrentUser())
  const [filter, setFilter] = useState<"all" | "pending" | "dispensed">("all")
  const [isDispensing, setIsDispensing] = useState<string | null>(null)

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
    
    if (user.role !== "pharmacy") {
      router.push("/login")
      return
    }

    setCurrentUser(user)
    const allPrescriptions = getPrescriptions()
    setPrescriptions(allPrescriptions)
    /* eslint-enable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
  }, [router])

  const handleDispense = async (prescriptionId: string) => {
    if (!currentUser) return
    
    setIsDispensing(prescriptionId)
    
    const success = dispensePrescription(prescriptionId, currentUser.id)
    
    if (success) {
      toast({
        title: t("common.success"),
        description: "Prescription dispensed successfully",
      })
      const allPrescriptions = getPrescriptions()
      setPrescriptions(allPrescriptions)
    } else {
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: "Failed to dispense prescription",
      })
    }
    
    setIsDispensing(null)
  }

  if (!currentUser) {
    return null
  }

  const filteredPrescriptions = prescriptions.filter(p => {
    if (filter === "all") return true
    return p.status === filter
  })

  const pendingCount = prescriptions.filter(p => p.status === "pending").length
  const dispensedToday = prescriptions.filter(p => {
    if (p.status !== "dispensed" || !p.dispensedAt) return false
    const dispensedDate = new Date(p.dispensedAt)
    const today = new Date()
    return dispensedDate.toDateString() === today.toDateString()
  }).length

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-b from-teal-50 to-white">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">
              {t("pharmacy.welcome")}, {currentUser.name}
            </h1>
            <p className="text-muted-foreground">{t("pharmacy.dashboard")}</p>
          </div>

          <div className="grid gap-6 md:grid-cols-3 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("pharmacy.pendingPrescriptions")}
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
                  {t("pharmacy.dispensedToday")}
                </CardTitle>
                <Package className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dispensedToday}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("pharmacy.totalPrescriptions")}
                </CardTitle>
                <FileText className="h-4 w-4 text-teal-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{prescriptions.length}</div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">{t("pharmacy.recentPrescriptions")}</h2>
              <div className="flex gap-2">
                <Button
                  variant={filter === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilter("all")}
                >
                  {t("pharmacy.all")}
                </Button>
                <Button
                  variant={filter === "pending" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilter("pending")}
                >
                  {t("pharmacy.pending")}
                </Button>
                <Button
                  variant={filter === "dispensed" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilter("dispensed")}
                >
                  {t("pharmacy.dispensed")}
                </Button>
              </div>
            </div>
            
            {filteredPrescriptions.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <p className="text-center text-muted-foreground">
                    {t("pharmacy.noPrescriptions")}
                  </p>
                </CardContent>
              </Card>
            ) : (
              filteredPrescriptions.map((prescription) => {
                const patient = getUserById(prescription.patientId)
                const doctor = getUserById(prescription.doctorId)

                return (
                  <Card key={prescription.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle>
                            {t("pharmacy.patientName")}: {patient?.name || "Unknown"}
                          </CardTitle>
                          <CardDescription>
                            {t("pharmacy.doctorName")}: {doctor?.name || "Unknown"} | {t("pharmacy.date")}: {new Date(prescription.createdAt).toLocaleDateString()}
                          </CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-medium ${
                              prescription.status === "dispensed"
                                ? "bg-green-100 text-green-800"
                                : "bg-orange-100 text-orange-800"
                            }`}
                          >
                            {prescription.status === "dispensed"
                              ? t("pharmacy.dispensed")
                              : t("pharmacy.pending")}
                          </span>
                          {prescription.status === "pending" && (
                            <Button
                              size="sm"
                              onClick={() => handleDispense(prescription.id)}
                              disabled={isDispensing === prescription.id}
                            >
                              {isDispensing === prescription.id ? (
                                t("pharmacy.dispensing")
                              ) : (
                                <>
                                  <CheckCircle2 className="h-4 w-4 mr-2" />
                                  {t("pharmacy.dispense")}
                                </>
                              )}
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h4 className="font-semibold mb-1">{t("pharmacy.diagnosis")}</h4>
                        <p className="text-sm text-muted-foreground">{prescription.diagnosis}</p>
                      </div>

                      {prescription.notes && (
                        <div>
                          <h4 className="font-semibold mb-1">{t("pharmacy.notes")}</h4>
                          <p className="text-sm text-muted-foreground">{prescription.notes}</p>
                        </div>
                      )}

                      <div>
                        <h4 className="font-semibold mb-2">{t("pharmacy.medicationList")}</h4>
                        <div className="space-y-3">
                          {prescription.medications.map((med, index) => (
                            <div
                              key={index}
                              className="border-l-4 border-teal-600 pl-4 py-2 bg-teal-50"
                            >
                              <p className="font-medium">{med.name}</p>
                              <div className="grid grid-cols-2 gap-2 mt-1 text-sm text-muted-foreground">
                                <p>
                                  <span className="font-medium">{t("pharmacy.dosage")}:</span> {med.dosage}
                                </p>
                                <p>
                                  <span className="font-medium">{t("pharmacy.frequency")}:</span> {med.frequency}
                                </p>
                                <p>
                                  <span className="font-medium">{t("pharmacy.duration")}:</span> {med.duration}
                                </p>
                                {med.instructions && (
                                  <p className="col-span-2">
                                    <span className="font-medium">{t("pharmacy.instructions")}:</span> {med.instructions}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {prescription.status === "dispensed" && prescription.dispensedAt && (
                        <div className="pt-3 border-t">
                          <p className="text-sm text-green-600">
                            {t("pharmacy.dispensedDate")}: {new Date(prescription.dispensedAt).toLocaleString()}
                          </p>
                        </div>
                      )}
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
