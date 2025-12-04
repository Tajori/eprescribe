"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter, useParams } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  getCurrentUser, 
  getPrescriptionById, 
  getUserById, 
  getPrescriptionAuditTrail,
  modifyPrescription,
  cancelPrescriptionWithReason,
  type Prescription,
  type ActivityLog
} from "@/lib/store"
import { useToast } from "@/hooks/use-toast"
import { Header } from "@/components/layout/header"
import { 
  FileText, 
  Clock, 
  User, 
  Building2, 
  CheckCircle,
  XCircle,
  Edit,
  RotateCcw,
  AlertTriangle
} from 'lucide-react'

export default function PrescriptionDetailPage() {
  const router = useRouter()
  const params = useParams()
  const { toast } = useToast()
  const [currentUser, setCurrentUser] = useState(getCurrentUser())
  const [prescription, setPrescription] = useState<Prescription | null>(null)
  const [auditTrail, setAuditTrail] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(true)
  const [showCancelDialog, setShowCancelDialog] = useState(false)
  const [cancelReason, setCancelReason] = useState("")

  const prescriptionId = Array.isArray(params.id) ? params.id[0] : params.id

  const loadPrescriptionData = useCallback(() => {
    setLoading(true)
    try {
      const prescriptionData = getPrescriptionById(prescriptionId!)
      const auditData = getPrescriptionAuditTrail(prescriptionId!)
      
      setPrescription(prescriptionData)
      setAuditTrail(auditData)
    } catch (error) {
      console.error("Error loading prescription data:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load prescription data"
      })
    } finally {
      setLoading(false)
    }
  }, [prescriptionId, toast])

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

    setCurrentUser(user)
    
    if (prescriptionId) {
      loadPrescriptionData()
    }
  }, [prescriptionId, router, loadPrescriptionData])

  const handleApprove = () => {
    if (!prescription || !currentUser) return
    
    const success = modifyPrescription(prescription.id, { status: "approved" }, currentUser.id)
    
    if (success) {
      toast({
        title: "Success",
        description: "Prescription approved successfully"
      })
      loadPrescriptionData()
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to approve prescription"
      })
    }
  }

  const handleCancel = () => {
    if (!prescription || !currentUser || !cancelReason.trim()) return
    
    const success = cancelPrescriptionWithReason(prescription.id, currentUser.id, cancelReason.trim())
    
    if (success) {
      toast({
        title: "Success",
        description: "Prescription cancelled successfully"
      })
      setShowCancelDialog(false)
      setCancelReason("")
      loadPrescriptionData()
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to cancel prescription"
      })
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800"
      case "approved": return "bg-blue-100 text-blue-800"
      case "dispensed": return "bg-green-100 text-green-800"
      case "cancelled": return "bg-red-100 text-red-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending": return <Clock className="h-4 w-4" />
      case "approved": return <CheckCircle className="h-4 w-4" />
      case "dispensed": return <CheckCircle className="h-4 w-4" />
      case "cancelled": return <XCircle className="h-4 w-4" />
      default: return <FileText className="h-4 w-4" />
    }
  }

  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-b from-teal-50 to-white flex items-center justify-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-current border-t-transparent"></div>
        </div>
      </>
    )
  }

  if (!prescription || !currentUser) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-b from-teal-50 to-white">
          <div className="container mx-auto px-4 py-8">
            <div className="text-center py-12">
              <AlertTriangle className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h2 className="text-2xl font-bold mb-2">Prescription Not Found</h2>
              <p className="text-muted-foreground mb-6">The requested prescription could not be found</p>
              <Button onClick={() => router.push("/doctor")}>Return to Dashboard</Button>
            </div>
          </div>
        </div>
      </>
    )
  }

  const doctor = getUserById(prescription.doctorId)
  const patient = getUserById(prescription.patientId)
  const pharmacy = prescription.pharmacyId ? getUserById(prescription.pharmacyId) : null

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-b from-teal-50 to-white">
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <div className="mb-6">
            <Button 
              variant="outline" 
              onClick={() => router.push("/doctor")}
              className="mb-4"
            >
              ← Back to Dashboard
            </Button>
            <h1 className="text-3xl font-bold">Prescription Details</h1>
            <p className="text-muted-foreground">View and manage prescription #{prescription.id.split('-')[1]}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Prescription Details */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        Prescription Information
                      </CardTitle>
                      <CardDescription>
                        Details for prescription #{prescription.id.split('-')[1]}
                      </CardDescription>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 ${getStatusColor(prescription.status)}`}>
                      {getStatusIcon(prescription.status)}
                      {prescription.status.charAt(0).toUpperCase() + prescription.status.slice(1)}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-sm font-medium text-muted-foreground mb-1">Created</h3>
                      <p>{new Date(prescription.createdAt).toLocaleString()}</p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-muted-foreground mb-1">Last Updated</h3>
                      <p>{new Date(prescription.updatedAt).toLocaleString()}</p>
                    </div>
                    {prescription.dispensedAt && (
                      <div>
                        <h3 className="text-sm font-medium text-muted-foreground mb-1">Dispensed</h3>
                        <p>{new Date(prescription.dispensedAt).toLocaleString()}</p>
                      </div>
                    )}
                  </div>

                  <div className="border-t pt-4">
                    <h3 className="font-semibold mb-3">Patient Information</h3>
                    <div className="flex items-center gap-3">
                      <div className="bg-teal-100 p-2 rounded-full">
                        <User className="h-5 w-5 text-teal-600" />
                      </div>
                      <div>
                        <p className="font-medium">{patient?.name || "Unknown Patient"}</p>
                        <p className="text-sm text-muted-foreground">Patient ID: {prescription.patientId}</p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <h3 className="font-semibold mb-3">Prescriber Information</h3>
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-100 p-2 rounded-full">
                        <User className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">{doctor?.name || "Unknown Doctor"}</p>
                        <p className="text-sm text-muted-foreground">Doctor ID: {prescription.doctorId}</p>
                      </div>
                    </div>
                  </div>

                  {pharmacy && (
                    <div className="border-t pt-4">
                      <h3 className="font-semibold mb-3">Dispensing Pharmacy</h3>
                      <div className="flex items-center gap-3">
                        <div className="bg-green-100 p-2 rounded-full">
                          <Building2 className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium">{pharmacy.name}</p>
                          <p className="text-sm text-muted-foreground">Pharmacy ID: {prescription.pharmacyId}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="border-t pt-4">
                    <h3 className="font-semibold mb-3">Diagnosis</h3>
                    <p className="text-muted-foreground">{prescription.diagnosis}</p>
                  </div>

                  {prescription.notes && (
                    <div className="border-t pt-4">
                      <h3 className="font-semibold mb-3">Notes</h3>
                      <p className="text-muted-foreground">{prescription.notes}</p>
                    </div>
                  )}

                  <div className="border-t pt-4">
                    <h3 className="font-semibold mb-3">Medications</h3>
                    <div className="space-y-4">
                      {prescription.medications.map((med, index) => (
                        <div key={index} className="border-l-4 border-teal-600 pl-4 py-2">
                          <h4 className="font-medium">{med.name}</h4>
                          <div className="grid grid-cols-2 gap-2 mt-1 text-sm text-muted-foreground">
                            <p><span className="font-medium">Dosage:</span> {med.dosage}</p>
                            <p><span className="font-medium">Frequency:</span> {med.frequency}</p>
                            <p><span className="font-medium">Duration:</span> {med.duration}</p>
                            {med.instructions && (
                              <p className="col-span-2"><span className="font-medium">Instructions:</span> {med.instructions}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Actions and Audit Trail */}
            <div className="space-y-6">
              {/* Actions */}
              {prescription.status === "pending" && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Edit className="h-5 w-5" />
                      Actions
                    </CardTitle>
                    <CardDescription>Manage this prescription</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button 
                      onClick={handleApprove}
                      className="w-full flex items-center gap-2"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Approve Prescription
                    </Button>
                    <Button 
                      onClick={() => setShowCancelDialog(true)}
                      variant="destructive"
                      className="w-full flex items-center gap-2"
                    >
                      <XCircle className="h-4 w-4" />
                      Cancel Prescription
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Audit Trail */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <RotateCcw className="h-5 w-5" />
                    Audit Trail
                  </CardTitle>
                  <CardDescription>History of changes to this prescription</CardDescription>
                </CardHeader>
                <CardContent>
                  {auditTrail.length === 0 ? (
                    <p className="text-muted-foreground text-center py-4">No audit trail available</p>
                  ) : (
                    <div className="space-y-4">
                      {auditTrail.map((log) => (
                        <div key={log.id} className="border-l-2 border-teal-200 pl-3 py-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="text-sm font-medium">{log.action.replace(/_/g, ' ')}</p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(log.timestamp).toLocaleString()}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs font-medium">{log.userName}</p>
                              <p className="text-xs text-muted-foreground capitalize">{log.userRole}</p>
                            </div>
                          </div>
                          {log.details && (
                            <p className="text-xs text-muted-foreground mt-1">{log.details}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Cancel Prescription Dialog */}
          {showCancelDialog && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
              <Card className="w-full max-w-md">
                <CardHeader>
                  <CardTitle>Cancel Prescription</CardTitle>
                  <CardDescription>Provide a reason for cancelling this prescription</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Reason for Cancellation</label>
                    <textarea
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      placeholder="Enter reason for cancellation..."
                      className="w-full min-h-[100px] rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    />
                  </div>
                  <div className="flex gap-3">
                    <Button 
                      variant="outline" 
                      onClick={() => setShowCancelDialog(false)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleCancel}
                      disabled={!cancelReason.trim()}
                      className="flex-1"
                    >
                      Confirm Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </>
  )
}