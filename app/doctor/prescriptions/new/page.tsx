"use client"

import { useEffect, useState } from "react"
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Plus, 
  Trash2, 
  FileText, 
  AlertTriangle, 
  CheckCircle, 
  DollarSign,
  Lock,
  Smartphone
} from 'lucide-react'
import { 
  getCurrentUser, 
  getUsers, 
  getFacilities,
  getDoctorFacility,
  createPrescription, 
  type Medication,
  type MedicationInteraction,
  type Allergy,
  type BenefitInfo,
  checkDrugInteractions,
  checkPatientAllergies,
  queryPrescriptionBenefit
} from "@/lib/store"
import { useToast } from "@/hooks/use-toast"
import { useLanguage } from "@/lib/i18n"
import { Header } from "@/components/layout/header"
import { EPCSVerification } from "@/components/epcs-verification"
import { PriorAuthForm } from "@/components/prior-auth-form"
import { RTPBInquiry } from "@/components/rtpb-inquiry"

export default function NewPrescriptionPage() {
  const router = useRouter()
  const { toast } = useToast()
  const { t } = useLanguage()
  const [currentUser, setCurrentUser] = useState(getCurrentUser())
  const [patients, setPatients] = useState<Array<{ id: string; name: string; email: string }>>([])
  const [selectedPatient, setSelectedPatient] = useState("")
  const [diagnosis, setDiagnosis] = useState("")
  const [notes, setNotes] = useState("")
  const [medications, setMedications] = useState<Medication[]>([
    { name: "", dosage: "", frequency: "", duration: "", instructions: "" }
  ])
  const [isLoading, setIsLoading] = useState(false)
  
  // New state for enhanced features
  const [drugInteractions, setDrugInteractions] = useState<MedicationInteraction[]>([])
  const [allergyAlerts, setAllergyAlerts] = useState<Allergy[]>([])
  const [benefitInfo, setBenefitInfo] = useState<BenefitInfo[]>([])
  const [showBenefitInfo, setShowBenefitInfo] = useState(false)
  const [signatureConfirmed, setSignatureConfirmed] = useState(false)

  const [facilityId, setFacilityId] = useState<string | null>(null)
  // New state for EPCS
  const [requiresEPCS, setRequiresEPCS] = useState(false)
  const [epcsVerified, setEpcsVerified] = useState(false)

  // New state for prior authorization
  const [requiresPriorAuth, setRequiresPriorAuth] = useState(false)
  const [priorAuthSubmitted, setPriorAuthSubmitted] = useState(false)
  const [priorAuthId, setPriorAuthId] = useState<string | null>(null)

  useEffect(() => {
    const user = getCurrentUser()
    const facilityCode = getDoctorFacility()
    
    if (!user || !facilityCode) {
      router.push("/login")
      return
    }
    
    if (user.role !== "doctor") {
      router.push("/login")
      return
    }

    setCurrentUser(user)
    
    // Get facility ID from code
    const facilities = getFacilities()
    const facility = facilities.find(f => f.code === facilityCode)
    if (facility) {
      setFacilityId(facility.id)
    }
    
    // Get all patients
    const allUsers = getUsers()
    const patientList = allUsers
      .filter(u => u.role === "patient")
      .map(u => ({ id: u.id, name: u.name, email: u.email }))
    setPatients(patientList)
  }, [router])

  // Check for interactions and allergies when medications or patient change
  useEffect(() => {
    if (selectedPatient && medications.length > 0) {
      // Check drug interactions
      const interactions = checkDrugInteractions(medications)
      setDrugInteractions(interactions)
      
      // Check patient allergies
      const allergies = checkPatientAllergies(selectedPatient, medications)
      setAllergyAlerts(allergies)
      
      // Get benefit information
      const benefits = queryPrescriptionBenefit(medications)
      setBenefitInfo(benefits)
    }
  }, [selectedPatient, medications])

  // Check if any medication is a controlled substance
  useEffect(() => {
    // In a real implementation, this would check against a database of controlled substances
    // For demo purposes, we'll assume certain medications are controlled
    const controlledSubstances = [
      "Oxycodone", "Hydrocodone", "Morphine", "Fentanyl", 
      "Adderall", "Ritalin", "Xanax", "Valium"
    ]
    
    const hasControlledSubstance = medications.some(med => 
      controlledSubstances.some(cs => 
        med.name.toLowerCase().includes(cs.toLowerCase())
      )
    )
    
    setRequiresEPCS(hasControlledSubstance)
  }, [medications])

  // Check if any medication requires prior authorization
  useEffect(() => {
    // In a real implementation, this would check against insurance requirements
    // For demo purposes, we'll assume certain medications require prior auth
    const medicationsRequiringPA = [
      "Humira", "Enbrel", "Remicade", "Rituxan",
      "Specialty medications", "High-cost drugs"
    ]
    
    const hasPriorAuthRequired = medications.some(med => 
      medicationsRequiringPA.some(pa => 
        med.name.toLowerCase().includes(pa.toLowerCase())
      )
    )
    
    setRequiresPriorAuth(hasPriorAuthRequired)
  }, [medications])

  const addMedication = () => {
    setMedications([...medications, { name: "", dosage: "", frequency: "", duration: "", instructions: "" }])
  }

  const removeMedication = (index: number) => {
    if (medications.length > 1) {
      setMedications(medications.filter((_, i) => i !== index))
    }
  }

  const updateMedication = (index: number, field: keyof Medication, value: string) => {
    const updated = [...medications]
    updated[index] = { ...updated[index], [field]: value }
    setMedications(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (!selectedPatient || !facilityId) {
        toast({
          variant: "destructive",
          title: t("common.error"),
          description: "Please select a patient and ensure facility is set",
        })
        setIsLoading(false)
        return
      }

      // Validate medications
      const validMedications = medications.filter(m => m.name && m.dosage && m.frequency && m.duration)
      
      if (validMedications.length === 0) {
        toast({
          variant: "destructive",
          title: t("common.error"),
          description: "Please add at least one medication with all required fields",
        })
        setIsLoading(false)
        return
      }

      // Check for severe interactions
      const severeInteractions = drugInteractions.filter(i => i.severity === "high")
      if (severeInteractions.length > 0 && !confirm("Severe drug interactions detected. Are you sure you want to proceed?")) {
        setIsLoading(false)
        return
      }

      // Check for allergies
      if (allergyAlerts.length > 0 && !confirm("Allergy alerts detected. Are you sure you want to proceed?")) {
        setIsLoading(false)
        return
      }

      // Prior authorization check
      if (requiresPriorAuth && !priorAuthSubmitted) {
        toast({
          variant: "destructive",
          title: t("common.error"),
          description: "Prior authorization required for one or more medications",
        })
        setIsLoading(false)
        return
      }

      // EPCS verification for controlled substances
      if (requiresEPCS && !epcsVerified) {
        toast({
          variant: "destructive",
          title: t("common.error"),
          description: "EPCS verification required for controlled substances",
        })
        setIsLoading(false)
        return
      }

      // Ensure digital signature confirmation
      if (!signatureConfirmed) {
        toast({
          variant: "destructive",
          title: t("common.error"),
          description: "Please confirm with your digital signature",
        })
        setIsLoading(false)
        return
      }

      // Add digital signature to prescription
      const prescriptionData = {
        patientId: selectedPatient,
        doctorId: currentUser!.id,
        facilityId: facilityId,
        medications: validMedications,
        diagnosis,
        notes,
        status: "pending" as const,
        digitalSignature: currentUser?.digitalSignature || "SIMULATED_SIGNATURE_" + Date.now(),
        isControlledSubstance: requiresEPCS,
        priorAuthorizationId: priorAuthId || undefined
      }

      createPrescription(prescriptionData)

      toast({
        title: t("common.success"),
        description: "Prescription created successfully",
      })

      router.push("/doctor")
    } catch (error) {
      console.error("Prescription creation failed:", error)
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: "Failed to create prescription",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (!currentUser || !facilityId) {
    return null
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-b from-teal-50 to-white">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">{t("doctor.newPrescription")}</h1>
            <p className="text-muted-foreground">Create a new prescription for a patient</p>
            
            {/* Mobile compatibility indicator */}
            <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
              <Smartphone className="h-4 w-4" />
              <span>Mobile E-Prescribing Enabled</span>
            </div>
          </div>

          {/* Real-Time Prescription Benefit Inquiry */}
          <div className="mb-6">
            <RTPBInquiry 
              medications={medications.map(m => ({ name: m.name, dosage: m.dosage }))}
              onBenefitInfo={setBenefitInfo}
            />
          </div>

          {/* Prior Authorization Form */}
          {requiresPriorAuth && !priorAuthSubmitted && (
            <div className="mb-6">
              <PriorAuthForm 
                prescriptionId={`temp-${Date.now()}`} // In a real app, this would be generated by the backend
                medication={medications.find(m => m.name)?.name || "Unknown"}
                patientId={selectedPatient}
                doctorId={currentUser!.id}
                onSubmission={(priorAuth) => {
                  setPriorAuthSubmitted(true)
                  setPriorAuthId(priorAuth.id)
                }}
              />
            </div>
          )}

          {/* EPCS Verification */}
          {requiresEPCS && (
            <div className="mb-6">
              <EPCSVerification 
                doctorId={currentUser!.id} 
                onVerificationComplete={setEpcsVerified} 
              />
            </div>
          )}

          {/* Drug Interaction Alerts */}
          {drugInteractions.length > 0 && (
            <div className="mb-6">
              <Card className="border-red-200 bg-red-50">
                <CardContent className="pt-4">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-red-800">Drug Interactions Detected</h3>
                      <ul className="list-disc pl-5 space-y-1 mt-2">
                        {drugInteractions.map((interaction, idx) => (
                          <li key={idx} className="text-red-700">
                            <span className="font-medium">{interaction.medicationA}</span> and <span className="font-medium">{interaction.medicationB}</span>: {interaction.description}
                            <span className="ml-2 px-2 py-1 rounded-full text-xs font-medium bg-red-200 text-red-800">
                              {interaction.severity.toUpperCase()}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Allergy Alerts */}
          {allergyAlerts.length > 0 && (
            <div className="mb-6">
              <Card className="border-red-200 bg-red-50">
                <CardContent className="pt-4">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-red-800">Patient Allergies Detected</h3>
                      <ul className="list-disc pl-5 space-y-1 mt-2">
                        {allergyAlerts.map((allergy, idx) => (
                          <li key={idx} className="text-red-700">
                            Patient is allergic to <span className="font-medium">{allergy.name}</span>
                            {allergy.reaction && `: ${allergy.reaction}`}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Benefit Information */}
          {showBenefitInfo && benefitInfo.length > 0 && (
            <div className="mb-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    Prescription Benefit Visibility
                  </CardTitle>
                  <CardDescription>Cost transparency information for patient</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {benefitInfo.map((benefit, idx) => (
                      <div key={idx} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-semibold">{benefit.medication}</h4>
                            <div className="flex items-center gap-2 mt-1">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                benefit.covered ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                              }`}>
                                {benefit.covered ? "Covered" : "Not Covered"}
                              </span>
                              {benefit.priorAuthorizationRequired && (
                                <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                  Prior Auth Required
                                </span>
                              )}
                            </div>
                          </div>
                          {benefit.copay && (
                            <div className="text-right">
                              <p className="text-sm text-muted-foreground">Copay</p>
                              <p className="font-semibold">${benefit.copay.toFixed(2)}</p>
                            </div>
                          )}
                        </div>
                        
                        {benefit.quantityLimit && (
                          <p className="text-sm text-muted-foreground mt-2">
                            Quantity Limit: {benefit.quantityLimit} units
                          </p>
                        )}
                        
                        {benefit.daysSupplyLimit && (
                          <p className="text-sm text-muted-foreground">
                            Days Supply Limit: {benefit.daysSupplyLimit} days
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Prescription Details
              </CardTitle>
              <CardDescription>Fill in the prescription information</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="patient">Select Patient *</Label>
                  <select
                    id="patient"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                    value={selectedPatient}
                    onChange={(e) => setSelectedPatient(e.target.value)}
                    required
                  >
                    <option value="">Select a patient</option>
                    {patients.map((patient) => (
                      <option key={patient.id} value={patient.id}>
                        {patient.name} ({patient.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="diagnosis">{t("patient.diagnosis")} *</Label>
                  <Input
                    id="diagnosis"
                    type="text"
                    placeholder="e.g., Acute Upper Respiratory Tract Infection"
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">{t("patient.notes")}</Label>
                  <textarea
                    id="notes"
                    className="flex min-h-[100px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                    placeholder="Additional notes for the patient or pharmacist..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-lg font-semibold">{t("patient.medications")} *</Label>
                    <Button type="button" onClick={addMedication} size="sm" variant="outline">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Medication
                    </Button>
                  </div>

                  {medications.map((medication, index) => (
                    <Card key={index} className="border-l-4 border-l-teal-600">
                      <CardContent className="pt-6">
                        <div className="space-y-4">
                          <div className="flex items-start justify-between">
                            <h4 className="font-semibold">Medication {index + 1}</h4>
                            {medications.length > 1 && (
                              <Button
                                type="button"
                                onClick={() => removeMedication(index)}
                                size="sm"
                                variant="ghost"
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label>Medication Name *</Label>
                              <Input
                                type="text"
                                placeholder="e.g., Paracetamol"
                                value={medication.name}
                                onChange={(e) => updateMedication(index, "name", e.target.value)}
                                required
                              />
                            </div>

                            <div className="space-y-2">
                              <Label>{t("patient.dosage")} *</Label>
                              <Input
                                type="text"
                                placeholder="e.g., 500mg"
                                value={medication.dosage}
                                onChange={(e) => updateMedication(index, "dosage", e.target.value)}
                                required
                              />
                            </div>

                            <div className="space-y-2">
                              <Label>{t("patient.frequency")} *</Label>
                              <Input
                                type="text"
                                placeholder="e.g., 3 times daily"
                                value={medication.frequency}
                                onChange={(e) => updateMedication(index, "frequency", e.target.value)}
                                required
                              />
                            </div>

                            <div className="space-y-2">
                              <Label>{t("patient.duration")} *</Label>
                              <Input
                                type="text"
                                placeholder="e.g., 7 days"
                                value={medication.duration}
                                onChange={(e) => updateMedication(index, "duration", e.target.value)}
                                required
                              />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                              <Label>{t("patient.instructions")}</Label>
                              <Input
                                type="text"
                                placeholder="e.g., Take with food"
                                value={medication.instructions || ""}
                                onChange={(e) => updateMedication(index, "instructions", e.target.value)}
                              />
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Benefit Information Toggle */}
                <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    <span>Prescription Benefit Visibility</span>
                  </div>
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm"
                    onClick={() => setShowBenefitInfo(!showBenefitInfo)}
                  >
                    {showBenefitInfo ? "Hide" : "Show"} Cost Info
                  </Button>
                </div>

                {/* Digital Signature Confirmation */}
                <div className="flex items-center p-4 bg-muted rounded-lg">
                  <Lock className="h-5 w-5 mr-2" />
                  <div className="flex-1">
                    <Label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={signatureConfirmed}
                        onChange={(e) => setSignatureConfirmed(e.target.checked)}
                        className="rounded"
                      />
                      Confirm with Digital Signature
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      I certify this prescription is for legitimate medical purpose
                    </p>
                  </div>
                  {signatureConfirmed && (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  )}
                </div>

                <div className="flex gap-4">
                  <Button type="button" variant="outline" onClick={() => router.push("/doctor")} className="flex-1">
                    {t("common.cancel")}
                  </Button>
                  <Button type="submit" disabled={isLoading} className="flex-1">
                    {isLoading ? "Creating..." : "Create Secure Prescription"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
