"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { 
  getCurrentUser, 
  getPrescriptions, 
  getUsers,
  getFacilities,
  getActivityLogs,
  getUserSessions,
  getUserById,
  type Prescription,
  type Facility,
  type ActivityLog,
  type UserSession
} from "@/lib/store"
import type { User } from "@/lib/store"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Activity, 
  FileText, 
  Building2, 
  Download,
  ArrowLeft,
  BarChart3,
  Stethoscope,
  Package,
  User as UserIcon,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function AnalyticsOversightPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  
  // Data states
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [facilities, setFacilities] = useState<Facility[]>([])
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([])
  const [sessions, setSessions] = useState<UserSession[]>([])
  
  // Drill-down states
  const [selectedDoctor, setSelectedDoctor] = useState<User | null>(null)
  const [selectedPharmacy, setSelectedPharmacy] = useState<User | null>(null)
  const [selectedPatient, setSelectedPatient] = useState<User | null>(null)
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null)
  
  // Filters
  const [dateFrom, setDateFrom] = useState(() => {
    const date = new Date()
    date.setMonth(date.getMonth() - 1)
    return date.toISOString().split("T")[0]
  })
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().split("T")[0])
  const [selectedFacilityFilter, setSelectedFacilityFilter] = useState<string>("all")
  const [doctorSearchQuery, setDoctorSearchQuery] = useState("")
  const [pharmacySearchQuery, setPharmacySearchQuery] = useState("")
  const [patientSearchQuery, setPatientSearchQuery] = useState("")

  const dataLoadedRef = useRef(false)

  useEffect(() => {
    const handleRefreshData = () => {
      dataLoadedRef.current = false;
      
      const user = getCurrentUser();
      if (!user || user.role !== "admin") {
        router.push("/login");
        return;
      }
      
      setCurrentUser(user);
      setPrescriptions(getPrescriptions());
      setUsers(getUsers());
      setFacilities(getFacilities());
      setActivityLogs(getActivityLogs());
      setSessions(getUserSessions());
    };

    /* eslint-disable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
    if (dataLoadedRef.current) return;
    dataLoadedRef.current = true;
    
    const user = getCurrentUser();
    if (!user || user.role !== "admin") {
      router.push("/login");
      return;
    }
    
    setCurrentUser(user);
    setPrescriptions(getPrescriptions());
    setUsers(getUsers());
    setFacilities(getFacilities());
    setActivityLogs(getActivityLogs());
    setSessions(getUserSessions());
    
    window.addEventListener('refreshData', handleRefreshData);
    /* eslint-enable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
    
    return () => {
      window.removeEventListener('refreshData', handleRefreshData);
    };
  }, [router]);

  // Filter prescriptions by date and facility
  const filteredPrescriptions = prescriptions.filter(p => {
    const createdDate = new Date(p.createdAt)
    const fromDate = new Date(dateFrom)
    const toDate = new Date(dateTo)
    toDate.setHours(23, 59, 59, 999)
    
    if (createdDate < fromDate || createdDate > toDate) return false
    if (selectedFacilityFilter !== "all" && p.facilityId !== selectedFacilityFilter) return false
    
    return true
  })

  // Helper functions
  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800"
      case "approved": return "bg-blue-100 text-blue-800"
      case "dispensed": return "bg-green-100 text-green-800"
      case "cancelled": return "bg-red-100 text-red-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  // Get doctor stats
  const getDoctorStats = (doctorId: string) => {
    const doctorPrescriptions = filteredPrescriptions.filter(p => {
      if (p.doctorId !== doctorId) return false
      
      const createdDate = new Date(p.createdAt)
      const fromDate = new Date(dateFrom)
      const toDate = new Date(dateTo)
      toDate.setHours(23, 59, 59, 999)
      
      if (createdDate < fromDate || createdDate > toDate) return false
      
      if (selectedFacilityFilter !== "all" && p.facilityId !== selectedFacilityFilter) return false
      
      return true
    })

    const total = doctorPrescriptions.length
    const dispensed = doctorPrescriptions.filter(p => p.status === "dispensed").length
    const pending = doctorPrescriptions.filter(p => p.status === "pending").length
    const cancelled = doctorPrescriptions.filter(p => p.status === "cancelled").length
    
    // Get last activity
    const doctorActivities = activityLogs.filter(log => log.userId === doctorId)
    const lastActivity = doctorActivities.length > 0 
      ? new Date(doctorActivities[0].timestamp)
      : null
    
    // Get session stats
    const doctorSessions = sessions.filter(s => s.userId === doctorId && s.endedAt)
    const avgShiftLength = doctorSessions.length > 0
      ? doctorSessions.reduce((sum, session) => {
          const duration = new Date(session.endedAt!).getTime() - new Date(session.startedAt).getTime()
          return sum + duration
        }, 0) / doctorSessions.length / (1000 * 60 * 60) // Convert to hours
      : 0
    
    const loginCount = activityLogs.filter(log => 
      log.userId === doctorId && 
      log.action === "LOGIN" &&
      new Date(log.timestamp) >= new Date(dateFrom) &&
      new Date(log.timestamp) <= new Date(dateTo)
    ).length

    return {
      total,
      dispensed,
      pending,
      cancelled,
      lastActivity,
      avgShiftLength,
      loginCount,
      prescriptions: doctorPrescriptions
    }
  }

  // Get pharmacy stats
  const getPharmacyStats = (pharmacyId: string) => {
    // Only consider dispensed prescriptions
    const pharmacyPrescriptions = filteredPrescriptions.filter(p => 
      p.status === "dispensed" && p.pharmacyId === pharmacyId
    )
    
    // If facility filter is applied, only include prescriptions from that facility
    const facilityFilteredPrescriptions = selectedFacilityFilter !== "all" 
      ? pharmacyPrescriptions.filter(p => p.facilityId === selectedFacilityFilter)
      : pharmacyPrescriptions
      
    return {
      total: facilityFilteredPrescriptions.length,
      prescriptions: facilityFilteredPrescriptions
    }
  }

  // Get patient stats
  const getPatientStats = (patientId: string) => {
    const patientPrescriptions = filteredPrescriptions.filter(p => p.patientId === patientId)
    
    return {
      total: patientPrescriptions.length,
      prescriptions: patientPrescriptions
    }
  }

  // Get facility stats
  const getFacilityStats = (facilityId: string) => {
    const facilityPrescriptions = filteredPrescriptions.filter(p => p.facilityId === facilityId)
    
    return {
      total: facilityPrescriptions.length,
      dispensed: facilityPrescriptions.filter(p => p.status === "dispensed").length,
      pending: facilityPrescriptions.filter(p => p.status === "pending").length,
      cancelled: facilityPrescriptions.filter(p => p.status === "cancelled").length,
      prescriptions: facilityPrescriptions
    }
  }

  // Calculate summary stats for reports
  const totalPrescriptions = filteredPrescriptions.length
  const totalDispensed = filteredPrescriptions.filter(p => p.status === "dispensed").length
  const totalCancelled = filteredPrescriptions.filter(p => p.status === "cancelled").length
  const uniquePatients = new Set(filteredPrescriptions.map(p => p.patientId)).size

  // By Facility Stats
  const facilityStats = facilities.map(facility => {
    const facilityPrescriptions = filteredPrescriptions.filter(p => p.facilityId === facility.id)
    return {
      facility,
      total: facilityPrescriptions.length,
      dispensed: facilityPrescriptions.filter(p => p.status === "dispensed").length,
      cancelled: facilityPrescriptions.filter(p => p.status === "cancelled").length
    }
  }).filter(stat => stat.total > 0)
    .sort((a, b) => b.total - a.total)

  // By Doctor Stats
  const doctors = users.filter(u => u.role === "doctor")
  const doctorStats = doctors.map(doctor => {
    const doctorPrescriptions = filteredPrescriptions.filter(p => p.doctorId === doctor.id)
    return {
      doctor,
      total: doctorPrescriptions.length,
      dispensed: doctorPrescriptions.filter(p => p.status === "dispensed").length,
      cancelled: doctorPrescriptions.filter(p => p.status === "cancelled").length
    }
  }).filter(stat => stat.total > 0)
    .sort((a, b) => b.total - a.total)

  // By Pharmacy Stats
  const pharmacies = users.filter(u => u.role === "pharmacy")
  const pharmacyStats = pharmacies.map(pharmacy => {
    // Only consider dispensed prescriptions
    const pharmacyPrescriptions = filteredPrescriptions.filter(p => 
      p.status === "dispensed" && p.pharmacyId === pharmacy.id
    )
    
    // If facility filter is applied, only include prescriptions from that facility
    const facilityFilteredPrescriptions = selectedFacilityFilter !== "all" 
      ? pharmacyPrescriptions.filter(p => p.facilityId === selectedFacilityFilter)
      : pharmacyPrescriptions
      
    return {
      pharmacy,
      total: facilityFilteredPrescriptions.length,
      facility: pharmacy.facilityId ? facilities.find(f => f.id === pharmacy.facilityId) : null
    }
  }).filter(stat => stat.total > 0)
    .sort((a, b) => b.total - a.total)

  // By Drug Stats
  const drugStats: Record<string, number> = {}
  filteredPrescriptions.forEach(p => {
    p.medications.forEach(med => {
      drugStats[med.name] = (drugStats[med.name] || 0) + 1
    })
  })
  const topDrugs = Object.entries(drugStats)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)

  // By Patient Stats
  const patientStats = Array.from(new Set(filteredPrescriptions.map(p => p.patientId))).map(patientId => {
    const patient = getUserById(patientId)
    const patientPrescriptions = filteredPrescriptions.filter(p => p.patientId === patientId)
    
    return {
      patient,
      total: patientPrescriptions.length
    }
  }).filter(stat => stat.total > 0)
    .sort((a, b) => b.total - a.total)

  // Export to CSV
  const exportToCSV = () => {
    try {
      // Summary CSV
      const summaryRows = [
        ["Prescription Report"],
        [`Date Range: ${dateFrom} to ${dateTo}`],
        [`Facility: ${selectedFacilityFilter === "all" ? "All Facilities" : facilities.find(f => f.id === selectedFacilityFilter)?.name}`],
        [""],
        ["Summary Statistics"],
        ["Total Prescriptions", totalPrescriptions],
        ["Total Dispensed", totalDispensed],
        ["Total Cancelled", totalCancelled],
        ["Unique Patients", uniquePatients],
        [""],
        ["By Facility"],
        ["Facility Name", "Total", "Dispensed", "Cancelled"],
        ...facilityStats.map(stat => [stat.facility.name, stat.total, stat.dispensed, stat.cancelled]),
        [""],
        ["By Doctor"],
        ["Doctor Name", "Email", "Total", "Dispensed", "Cancelled"],
        ...doctorStats.map(stat => [stat.doctor.name, stat.doctor.email, stat.total, stat.dispensed, stat.cancelled]),
        [""],
        ["By Pharmacy"],
        ["Pharmacy Name", "Total Dispensed"],
        ...pharmacyStats.map(stat => [stat.pharmacy.name, stat.total]),
        [""],
        ["Top Medications"],
        ["Medication", "Times Prescribed"],
        ...topDrugs.map(([drug, count]) => [drug, count])
      ]

      const csv = summaryRows.map(row => row.join(",")).join("\n")
      const blob = new Blob([csv], { type: "text/csv" })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `prescription-report-${dateFrom}-to-${dateTo}.csv`
      a.click()
      window.URL.revokeObjectURL(url)

      toast({
        title: "Success",
        description: "Report exported successfully"
      })
    } catch (error) {
      console.error("Export failed:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to export report"
      })
    }
  }

  if (!currentUser) {
    return null
  }

  // Doctor drill-down view
  if (selectedDoctor) {
    const stats = getDoctorStats(selectedDoctor.id)
    const doctorActivities = activityLogs
      .filter(log => log.userId === selectedDoctor.id)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 50)

    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => setSelectedDoctor(null)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Analytics
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Dr. {selectedDoctor.name}
              </h1>
              <p className="text-muted-foreground">{selectedDoctor.email}</p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total Prescriptions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.total}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Dispensed</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">{stats.dispensed}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Pending</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-yellow-600">{stats.pending}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Cancelled</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-red-600">{stats.cancelled}</div>
              </CardContent>
            </Card>
          </div>

          {/* Session Stats */}
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Login Count</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.loginCount}</div>
                <p className="text-xs text-muted-foreground mt-1">In date range</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Avg Shift Length</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.avgShiftLength.toFixed(1)}h</div>
                <p className="text-xs text-muted-foreground mt-1">Per session</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Last Activity</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-sm font-medium">
                  {stats.lastActivity 
                    ? stats.lastActivity.toLocaleString()
                    : "No activity"}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Prescriptions Table */}
          <Card>
            <CardHeader>
              <CardTitle>Prescriptions ({stats.prescriptions.length})</CardTitle>
              <CardDescription>Detailed list of prescriptions in date range</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {/* Prescription table header */}
                <div className="grid grid-cols-12 gap-4 px-4 py-2 text-sm font-medium text-muted-foreground border-b">
                  <div className="col-span-1">ID</div>
                  <div className="col-span-2">Created</div>
                  <div className="col-span-1">Status</div>
                  <div className="col-span-2">Patient</div>
                  <div className="col-span-2">Facility</div>
                  <div className="col-span-2">Pharmacy</div>
                  <div className="col-span-2">Diagnosis</div>
                </div>
                
                {stats.prescriptions.map((prescription) => {
                  const facility = facilities.find(f => f.id === prescription.facilityId)
                  const patient = getUserById(prescription.patientId)
                  const pharmacy = prescription.pharmacyId ? getUserById(prescription.pharmacyId) : null
                  return (
                    <div key={prescription.id} className="grid grid-cols-12 gap-4 px-4 py-3 border rounded-lg">
                      <div className="col-span-1 text-sm font-mono text-muted-foreground">
                        {prescription.id.split("-")[1]}
                      </div>
                      <div className="col-span-2 text-sm">
                        {new Date(prescription.createdAt).toLocaleString()}
                      </div>
                      <div className="col-span-1">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          prescription.status === "dispensed" ? "bg-green-100 text-green-800" :
                          prescription.status === "cancelled" ? "bg-red-100 text-red-800" :
                          "bg-yellow-100 text-yellow-800"
                        }`}>
                          {prescription.status}
                        </span>
                      </div>
                      <div className="col-span-2 text-sm">
                        <div className="font-medium">{patient?.name || "Unknown"}</div>
                      </div>
                      <div className="col-span-2 text-sm">
                        {facility?.name || "Unknown"}
                      </div>
                      <div className="col-span-2 text-sm">
                        {pharmacy ? pharmacy.name : "Not dispensed yet"}
                      </div>
                      <div className="col-span-2 text-sm">
                        {prescription.diagnosis}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Activity Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Activity Timeline</CardTitle>
              <CardDescription>Recent actions by this doctor</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {doctorActivities.map((activity) => (
                  <div key={activity.id} className="p-3 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm">{activity.action.replace(/_/g, " ")}</p>
                        <p className="text-xs text-muted-foreground">{activity.details}</p>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(activity.timestamp).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Pharmacy drill-down view
  if (selectedPharmacy) {
    const stats = getPharmacyStats(selectedPharmacy.id)
    const pharmacyFacility = selectedPharmacy.facilityId ? facilities.find(f => f.id === selectedPharmacy.facilityId) : null

    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => setSelectedPharmacy(null)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Analytics
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {selectedPharmacy.name}
              </h1>
              <p className="text-muted-foreground">{selectedPharmacy.email}</p>
              {pharmacyFacility && (
                <p className="text-sm text-muted-foreground">Facility: {pharmacyFacility.name}</p>
              )}
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total Prescriptions Dispensed</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.total}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Active Period</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-sm">
                  {dateFrom} to {dateTo}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-sm">
                  {selectedPharmacy.isVerified ? (
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Verified
                    </span>
                  ) : (
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      Not Verified
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Prescriptions Table */}
          <Card>
            <CardHeader>
              <CardTitle>Dispensed Prescriptions ({stats.prescriptions.length})</CardTitle>
              <CardDescription>Detailed list of prescriptions dispensed in date range</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {/* Prescription table header */}
                <div className="grid grid-cols-12 gap-4 px-4 py-2 text-sm font-medium text-muted-foreground border-b">
                  <div className="col-span-1">ID</div>
                  <div className="col-span-2">Created</div>
                  <div className="col-span-2">Doctor</div>
                  <div className="col-span-2">Patient</div>
                  <div className="col-span-2">Facility</div>
                  <div className="col-span-3">Diagnosis</div>
                </div>
                
                {stats.prescriptions.map((prescription) => {
                  const facility = facilities.find(f => f.id === prescription.facilityId)
                  const patient = getUserById(prescription.patientId)
                  const doctor = getUserById(prescription.doctorId)
                  return (
                    <div key={prescription.id} className="grid grid-cols-12 gap-4 px-4 py-3 border rounded-lg">
                      <div className="col-span-1 text-sm font-mono text-muted-foreground">
                        {prescription.id.split("-")[1]}
                      </div>
                      <div className="col-span-2 text-sm">
                        {new Date(prescription.createdAt).toLocaleString()}
                      </div>
                      <div className="col-span-2 text-sm">
                        <div className="font-medium">{doctor?.name || "Unknown"}</div>
                      </div>
                      <div className="col-span-2 text-sm">
                        <div className="font-medium">{patient?.name || "Unknown"}</div>
                      </div>
                      <div className="col-span-2 text-sm">
                        {facility?.name || "Unknown"}
                      </div>
                      <div className="col-span-3 text-sm">
                        {prescription.diagnosis}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Patient drill-down view
  if (selectedPatient) {
    const stats = getPatientStats(selectedPatient.id)

    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => setSelectedPatient(null)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Analytics
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {selectedPatient.name}
              </h1>
              <p className="text-muted-foreground">{selectedPatient.email}</p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total Prescriptions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.total}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Active Period</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-sm">
                  {dateFrom} to {dateTo}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Prescriptions Table */}
          <Card>
            <CardHeader>
              <CardTitle>Prescription History ({stats.prescriptions.length})</CardTitle>
              <CardDescription>All prescriptions for this patient in date range</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {/* Prescription table header */}
                <div className="grid grid-cols-12 gap-4 px-4 py-2 text-sm font-medium text-muted-foreground border-b">
                  <div className="col-span-1">ID</div>
                  <div className="col-span-2">Created</div>
                  <div className="col-span-1">Status</div>
                  <div className="col-span-2">Doctor</div>
                  <div className="col-span-2">Facility</div>
                  <div className="col-span-2">Pharmacy</div>
                  <div className="col-span-2">Diagnosis</div>
                </div>
                
                {stats.prescriptions.map((prescription) => {
                  const facility = facilities.find(f => f.id === prescription.facilityId)
                  const doctor = getUserById(prescription.doctorId)
                  const pharmacy = prescription.pharmacyId ? getUserById(prescription.pharmacyId) : null
                  return (
                    <div key={prescription.id} className="grid grid-cols-12 gap-4 px-4 py-3 border rounded-lg">
                      <div className="col-span-1 text-sm font-mono text-muted-foreground">
                        {prescription.id.split("-")[1]}
                      </div>
                      <div className="col-span-2 text-sm">
                        {new Date(prescription.createdAt).toLocaleString()}
                      </div>
                      <div className="col-span-1">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          prescription.status === "dispensed" ? "bg-green-100 text-green-800" :
                          prescription.status === "cancelled" ? "bg-red-100 text-red-800" :
                          "bg-yellow-100 text-yellow-800"
                        }`}>
                          {prescription.status}
                        </span>
                      </div>
                      <div className="col-span-2 text-sm">
                        <div className="font-medium">{doctor?.name || "Unknown"}</div>
                      </div>
                      <div className="col-span-2 text-sm">
                        {facility?.name || "Unknown"}
                      </div>
                      <div className="col-span-2 text-sm">
                        {pharmacy ? pharmacy.name : "Not dispensed yet"}
                      </div>
                      <div className="col-span-2 text-sm">
                        {prescription.diagnosis}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Facility drill-down view
  if (selectedFacility) {
    const stats = getFacilityStats(selectedFacility.id)

    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => setSelectedFacility(null)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Analytics
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {selectedFacility.name}
              </h1>
              <p className="text-muted-foreground">Code: {selectedFacility.code}</p>
              <p className="text-sm text-muted-foreground">Location: {selectedFacility.location}</p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total Prescriptions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.total}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Dispensed</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">{stats.dispensed}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Pending</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-yellow-600">{stats.pending}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Cancelled</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-red-600">{stats.cancelled}</div>
              </CardContent>
            </Card>
          </div>

          {/* Prescriptions Table */}
          <Card>
            <CardHeader>
              <CardTitle>Prescription Activity ({stats.prescriptions.length})</CardTitle>
              <CardDescription>All prescriptions for this facility in date range</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {/* Prescription table header */}
                <div className="grid grid-cols-12 gap-4 px-4 py-2 text-sm font-medium text-muted-foreground border-b">
                  <div className="col-span-1">ID</div>
                  <div className="col-span-2">Created</div>
                  <div className="col-span-1">Status</div>
                  <div className="col-span-2">Doctor</div>
                  <div className="col-span-2">Patient</div>
                  <div className="col-span-2">Pharmacy</div>
                  <div className="col-span-2">Diagnosis</div>
                </div>
                
                {stats.prescriptions.map((prescription) => {
                  const doctor = getUserById(prescription.doctorId)
                  const patient = getUserById(prescription.patientId)
                  const pharmacy = prescription.pharmacyId ? getUserById(prescription.pharmacyId) : null
                  return (
                    <div key={prescription.id} className="grid grid-cols-12 gap-4 px-4 py-3 border rounded-lg">
                      <div className="col-span-1 text-sm font-mono text-muted-foreground">
                        {prescription.id.split("-")[1]}
                      </div>
                      <div className="col-span-2 text-sm">
                        {new Date(prescription.createdAt).toLocaleString()}
                      </div>
                      <div className="col-span-1">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          prescription.status === "dispensed" ? "bg-green-100 text-green-800" :
                          prescription.status === "cancelled" ? "bg-red-100 text-red-800" :
                          "bg-yellow-100 text-yellow-800"
                        }`}>
                          {prescription.status}
                        </span>
                      </div>
                      <div className="col-span-2 text-sm">
                        <div className="font-medium">{doctor?.name || "Unknown"}</div>
                      </div>
                      <div className="col-span-2 text-sm">
                        <div className="font-medium">{patient?.name || "Unknown"}</div>
                      </div>
                      <div className="col-span-2 text-sm">
                        {pharmacy ? pharmacy.name : "Not dispensed yet"}
                      </div>
                      <div className="col-span-2 text-sm">
                        {prescription.diagnosis}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <BarChart3 className="h-8 w-8 text-teal-600" />
            Analytics & Oversight
          </h1>
          <p className="text-muted-foreground mt-1">
            Unified system-wide monitoring, performance insights, and exportable reports
          </p>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-4">
              <div>
                <Label>From Date</Label>
                <Input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                />
              </div>
              <div>
                <Label>To Date</Label>
                <Input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                />
              </div>
              <div>
                <Label>Facility</Label>
                <select
                  className="w-full px-3 py-2 border rounded-md"
                  value={selectedFacilityFilter}
                  onChange={(e) => setSelectedFacilityFilter(e.target.value)}
                >
                  <option value="all">All Facilities</option>
                  {facilities.map((facility) => (
                    <option key={facility.id} value={facility.id}>
                      {facility.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <Button onClick={() => {
                  dataLoadedRef.current = false;
                  const event = new Event('refreshData');
                  window.dispatchEvent(event);
                }} variant="outline" className="w-full">
                  Refresh Data
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="realtime" className="space-y-6">
          <TabsList className="w-full bg-white border rounded-lg p-2 flex gap-2">
            <TabsTrigger value="realtime" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <Activity className="h-4 w-4 mr-2" />
              Real-Time Activity
            </TabsTrigger>
            <TabsTrigger value="doctors" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <Stethoscope className="h-4 w-4 mr-2" />
              Doctor Analytics
            </TabsTrigger>
            <TabsTrigger value="pharmacies" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <Package className="h-4 w-4 mr-2" />
              Pharmacy Analytics
            </TabsTrigger>
            <TabsTrigger value="patients" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <UserIcon className="h-4 w-4 mr-2" />
              Patient Analytics
            </TabsTrigger>
            <TabsTrigger value="facilities" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <Building2 className="h-4 w-4 mr-2" />
              Facility Analytics
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <FileText className="h-4 w-4 mr-2" />
              Reports & Export
            </TabsTrigger>
          </TabsList>

          {/* Real-Time Activity Tab */}
          <TabsContent value="realtime" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Real-Time Prescription Activity</CardTitle>
                    <CardDescription>Individual prescriptions in near real-time</CardDescription>
                  </div>
                  <div className="group relative">
                    <span className="text-xs bg-gray-200 rounded-full h-5 w-5 flex items-center justify-center cursor-help">?</span>
                    <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block w-64 bg-black text-white text-xs rounded py-1 px-2 z-10">
                      This section shows individual prescriptions in near real-time. Use it for live operational oversight, not long-term statistics.
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {/* Filters */}
                  <div className="mb-4">
                    <Input
                      placeholder="Search doctor by name or email..."
                      value={doctorSearchQuery}
                      onChange={(e) => setDoctorSearchQuery(e.target.value)}
                      className="max-w-md"
                    />
                  </div>
                  
                  {/* Prescriptions Table */}
                  <div className="space-y-2">
                    <div className="grid grid-cols-12 gap-4 px-4 py-2 text-sm font-medium text-muted-foreground border-b">
                      <div className="col-span-1">ID</div>
                      <div className="col-span-2">Created</div>
                      <div className="col-span-1">Status</div>
                      <div className="col-span-2">Doctor</div>
                      <div className="col-span-2">Patient</div>
                      <div className="col-span-2">Facility</div>
                      <div className="col-span-1">Pharmacy</div>
                      <div className="col-span-1">Last Status Change</div>
                    </div>

                    {filteredPrescriptions
                      .filter(p => {
                        if (!doctorSearchQuery) return true
                        const doctor = getUserById(p.doctorId)
                        if (!doctor) return false
                        return doctor.name.toLowerCase().includes(doctorSearchQuery.toLowerCase()) ||
                               doctor.email.toLowerCase().includes(doctorSearchQuery.toLowerCase())
                      })
                      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                      .map((prescription) => {
                        const doctor = getUserById(prescription.doctorId)
                        const patient = getUserById(prescription.patientId)
                        const facility = facilities.find(f => f.id === prescription.facilityId)
                        const pharmacy = prescription.pharmacyId ? getUserById(prescription.pharmacyId) : null

                        return (
                          <div
                            key={prescription.id}
                            className="grid grid-cols-12 gap-4 px-4 py-3 border rounded-lg hover:bg-accent transition-colors"
                          >
                            <div className="col-span-1 text-sm font-mono text-muted-foreground">
                              {prescription.id.split("-")[1]}
                            </div>
                            <div className="col-span-2 text-sm">
                              {new Date(prescription.createdAt).toLocaleString()}
                            </div>
                            <div className="col-span-1">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(prescription.status)}`}>
                                {prescription.status}
                              </span>
                            </div>
                            <div className="col-span-2 text-sm">
                              <div className="font-medium">{doctor?.name || "Unknown"}</div>
                              <div className="text-xs text-muted-foreground">{doctor?.email}</div>
                            </div>
                            <div className="col-span-2 text-sm">
                              <div className="font-medium">{patient?.name || "Unknown"}</div>
                              <div className="text-xs text-muted-foreground">{prescription.diagnosis}</div>
                            </div>
                            <div className="col-span-2 text-sm">
                              {facility?.name || "Unknown"}
                            </div>
                            <div className="col-span-1 text-sm">
                              {pharmacy ? pharmacy.name : "—"}
                            </div>
                            <div className="col-span-1 text-sm text-muted-foreground">
                              {prescription.lastStatusChangedAt 
                                ? new Date(prescription.lastStatusChangedAt).toLocaleString() 
                                : "—"}
                            </div>
                          </div>
                        )
                      })}
                    
                    {filteredPrescriptions.length === 0 && (
                      <div className="text-center py-8 text-muted-foreground">
                        No prescriptions match your filters
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Doctor Analytics Tab */}
          <TabsContent value="doctors" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Doctor Performance Overview</CardTitle>
                <CardDescription>Track doctor performance and prescription metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {/* Doctor table header with tooltips */}
                  <div className="grid grid-cols-12 gap-4 px-4 py-2 text-sm font-medium text-muted-foreground border-b">
                    <div className="col-span-3">Doctor</div>
                    <div className="col-span-2 relative group">
                      Total Prescriptions
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block w-64 bg-black text-white text-xs rounded py-1 px-2 z-10">
                        Number of prescriptions created by this doctor in the selected date range (filtered by facility if selected)
                      </div>
                      <span className="ml-1 text-xs bg-gray-200 rounded-full h-4 w-4 flex items-center justify-center cursor-help">?</span>
                    </div>
                    <div className="col-span-2 relative group">
                      Dispensed
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block w-64 bg-black text-white text-xs rounded py-1 px-2 z-10">
                        Number of those prescriptions whose current status is DISPENSED
                      </div>
                      <span className="ml-1 text-xs bg-gray-200 rounded-full h-4 w-4 flex items-center justify-center cursor-help">?</span>
                    </div>
                    <div className="col-span-2 relative group">
                      Cancelled
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block w-64 bg-black text-white text-xs rounded py-1 px-2 z-10">
                        Number of those prescriptions whose current status is CANCELLED
                      </div>
                      <span className="ml-1 text-xs bg-gray-200 rounded-full h-4 w-4 flex items-center justify-center cursor-help">?</span>
                    </div>
                    <div className="col-span-3 relative group">
                      Last Active
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block w-64 bg-black text-white text-xs rounded py-1 px-2 z-10">
                        Date of the most recent prescription this doctor created in the selected range
                      </div>
                      <span className="ml-1 text-xs bg-gray-200 rounded-full h-4 w-4 flex items-center justify-center cursor-help">?</span>
                    </div>
                  </div>

                  {doctors
                    .map(doctor => ({
                      doctor,
                      stats: getDoctorStats(doctor.id)
                    }))
                    .sort((a, b) => b.stats.total - a.stats.total)
                    .map(({ doctor, stats }) => (
                      <div
                        key={doctor.id}
                        onClick={() => setSelectedDoctor(doctor)}
                        className="grid grid-cols-12 gap-4 px-4 py-3 border rounded-lg hover:bg-accent cursor-pointer transition-colors"
                      >
                        <div className="col-span-3">
                          <div className="font-medium">{doctor.name}</div>
                          <div className="text-xs text-muted-foreground">{doctor.email}</div>
                        </div>
                        <div className="col-span-2 text-lg font-bold">
                          {stats.total}
                        </div>
                        <div className="col-span-2 text-lg font-bold text-green-600">
                          {stats.dispensed}
                        </div>
                        <div className="col-span-2 text-lg font-bold text-red-600">
                          {stats.cancelled}
                        </div>
                        <div className="col-span-3 text-sm text-muted-foreground">
                          {stats.lastActivity 
                            ? stats.lastActivity.toLocaleString()
                            : "No activity"}
                        </div>
                      </div>
                    ))}

                  {doctors.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No doctors found
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pharmacy Analytics Tab */}
          <TabsContent value="pharmacies" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Pharmacy Performance Overview</CardTitle>
                <CardDescription>Track pharmacy dispensing activity and performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {/* Filters */}
                  <div className="mb-4">
                    <Input
                      placeholder="Search pharmacy by name or email..."
                      value={pharmacySearchQuery}
                      onChange={(e) => setPharmacySearchQuery(e.target.value)}
                      className="max-w-md"
                    />
                  </div>
                  
                  {/* Pharmacy table header */}
                  <div className="grid grid-cols-12 gap-4 px-4 py-2 text-sm font-medium text-muted-foreground border-b">
                    <div className="col-span-4">Pharmacy</div>
                    <div className="col-span-3">Total Dispensed</div>
                    <div className="col-span-3">Facility</div>
                    <div className="col-span-2">Status</div>
                  </div>

                  {pharmacies
                    .filter(pharmacy => {
                      if (!pharmacySearchQuery) return true;
                      return pharmacy.name.toLowerCase().includes(pharmacySearchQuery.toLowerCase()) ||
                             pharmacy.email.toLowerCase().includes(pharmacySearchQuery.toLowerCase());
                    })
                    .map(pharmacy => ({
                      pharmacy,
                      stats: getPharmacyStats(pharmacy.id)
                    }))
                    .sort((a, b) => b.stats.total - a.stats.total)
                    .map(({ pharmacy, stats }) => {
                      const facility = pharmacy.facilityId ? facilities.find(f => f.id === pharmacy.facilityId) : null
                      return (
                        <div
                          key={pharmacy.id}
                          onClick={() => setSelectedPharmacy(pharmacy)}
                          className="grid grid-cols-12 gap-4 px-4 py-3 border rounded-lg hover:bg-accent cursor-pointer transition-colors"
                        >
                          <div className="col-span-4">
                            <div className="font-medium">{pharmacy.name}</div>
                            <div className="text-xs text-muted-foreground">{pharmacy.email}</div>
                          </div>
                          <div className="col-span-3 text-lg font-bold">
                            {stats.total}
                          </div>
                          <div className="col-span-3 text-sm">
                            {facility ? facility.name : "No facility linked"}
                          </div>
                          <div className="col-span-2">
                            {pharmacy.isVerified ? (
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                Verified
                              </span>
                            ) : (
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                Not Verified
                              </span>
                            )}
                          </div>
                        </div>
                      )
                    })}

                  {pharmacies.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No pharmacies found
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Patient Analytics Tab */}
          <TabsContent value="patients" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Patient Engagement Overview</CardTitle>
                <CardDescription>Track patient prescription activity and engagement</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {/* Filters */}
                  <div className="mb-4">
                    <Input
                      placeholder="Search patient by name or email..."
                      value={patientSearchQuery}
                      onChange={(e) => setPatientSearchQuery(e.target.value)}
                      className="max-w-md"
                    />
                  </div>
                  
                  {/* Patient table header */}
                  <div className="grid grid-cols-12 gap-4 px-4 py-2 text-sm font-medium text-muted-foreground border-b">
                    <div className="col-span-5">Patient</div>
                    <div className="col-span-3">Total Prescriptions</div>
                    <div className="col-span-4">Last Activity</div>
                  </div>

                  {patientStats
                    .filter(stat => {
                      if (!patientSearchQuery) return true
                      if (!stat.patient) return false
                      return stat.patient.name.toLowerCase().includes(patientSearchQuery.toLowerCase()) ||
                             stat.patient.email.toLowerCase().includes(patientSearchQuery.toLowerCase())
                    })
                    .map((stat) => {
                      if (!stat.patient) return null
                      
                      // Get last prescription date
                      const prescriptions = getPatientStats(stat.patient.id).prescriptions;
                      const lastPrescription = prescriptions
                        .sort((a: Prescription, b: Prescription) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]
                      const lastActivity = lastPrescription ? new Date(lastPrescription.createdAt) : null

                      return (
                        <div
                          key={stat.patient.id}
                          onClick={() => setSelectedPatient(stat.patient!)}
                          className="grid grid-cols-12 gap-4 px-4 py-3 border rounded-lg hover:bg-accent cursor-pointer transition-colors"
                        >
                          <div className="col-span-5">
                            <div className="font-medium">{stat.patient.name}</div>
                            <div className="text-xs text-muted-foreground">{stat.patient.email}</div>
                          </div>
                          <div className="col-span-3 text-lg font-bold">
                            {stat.total}
                          </div>
                          <div className="col-span-4 text-sm text-muted-foreground">
                            {lastActivity ? lastActivity.toLocaleString() : "No activity"}
                          </div>
                        </div>
                      )
                    })}

                  {patientStats.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No patients found
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Facility Analytics Tab */}
          <TabsContent value="facilities" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Facility Performance Overview</CardTitle>
                <CardDescription>Track facility prescription activity and load</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {/* Facility table header */}
                  <div className="grid grid-cols-12 gap-4 px-4 py-2 text-sm font-medium text-muted-foreground border-b">
                    <div className="col-span-4">Facility</div>
                    <div className="col-span-2">Total Prescriptions</div>
                    <div className="col-span-2">Dispensed</div>
                    <div className="col-span-2">Pending</div>
                    <div className="col-span-2">Cancelled</div>
                  </div>

                  {facilities
                    .map(facility => ({
                      facility,
                      stats: getFacilityStats(facility.id)
                    }))
                    .sort((a, b) => b.stats.total - a.stats.total)
                    .map(({ facility, stats }) => (
                      <div
                        key={facility.id}
                        onClick={() => setSelectedFacility(facility)}
                        className="grid grid-cols-12 gap-4 px-4 py-3 border rounded-lg hover:bg-accent cursor-pointer transition-colors"
                      >
                        <div className="col-span-4">
                          <div className="font-medium">{facility.name}</div>
                          <div className="text-xs text-muted-foreground">Code: {facility.code}</div>
                        </div>
                        <div className="col-span-2 text-lg font-bold">
                          {stats.total}
                        </div>
                        <div className="col-span-2 text-lg font-bold text-green-600">
                          {stats.dispensed}
                        </div>
                        <div className="col-span-2 text-lg font-bold text-yellow-600">
                          {stats.pending}
                        </div>
                        <div className="col-span-2 text-lg font-bold text-red-600">
                          {stats.cancelled}
                        </div>
                      </div>
                    ))}

                  {facilities.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No facilities found
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reports & Export Tab */}
          <TabsContent value="reports" className="space-y-4">
            {/* Summary Cards */}
            <div className="grid grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Total Prescriptions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{totalPrescriptions}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Dispensed</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">{totalDispensed}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {totalPrescriptions > 0 ? Math.round((totalDispensed / totalPrescriptions) * 100) : 0}% of total
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Cancelled</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-red-600">{totalCancelled}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {totalPrescriptions > 0 ? Math.round((totalCancelled / totalPrescriptions) * 100) : 0}% of total
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>Unique Patients</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{uniquePatients}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Unique Patients = number of distinct patients who received at least one prescription in the selected period.
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* By Facility */}
            <Card>
              <CardHeader>
                <CardTitle>Prescriptions by Facility</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="grid grid-cols-4 gap-4 px-4 py-2 text-sm font-medium text-muted-foreground border-b">
                    <div>Facility</div>
                    <div>Total</div>
                    <div>Dispensed</div>
                    <div>Cancelled</div>
                  </div>
                  {facilityStats.map(stat => (
                    <div key={stat.facility.id} className="grid grid-cols-4 gap-4 px-4 py-3 border rounded-lg">
                      <div className="font-medium">{stat.facility.name}</div>
                      <div className="text-lg font-bold">{stat.total}</div>
                      <div className="text-lg font-bold text-green-600">{stat.dispensed}</div>
                      <div className="text-lg font-bold text-red-600">{stat.cancelled}</div>
                    </div>
                  ))}
                  {facilityStats.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No data available
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* By Doctor */}
            <Card>
              <CardHeader>
                <CardTitle>Prescriptions by Doctor</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="grid grid-cols-5 gap-4 px-4 py-2 text-sm font-medium text-muted-foreground border-b">
                    <div className="col-span-2">Doctor</div>
                    <div>Total</div>
                    <div>Dispensed</div>
                    <div>Cancelled</div>
                  </div>
                  {doctorStats.map(stat => (
                    <div key={stat.doctor.id} className="grid grid-cols-5 gap-4 px-4 py-3 border rounded-lg">
                      <div className="col-span-2">
                        <div className="font-medium">{stat.doctor.name}</div>
                        <div className="text-xs text-muted-foreground">{stat.doctor.email}</div>
                      </div>
                      <div className="text-lg font-bold">{stat.total}</div>
                      <div className="text-lg font-bold text-green-600">{stat.dispensed}</div>
                      <div className="text-lg font-bold text-red-600">{stat.cancelled}</div>
                    </div>
                  ))}
                  {doctorStats.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No data available
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* By Pharmacy */}
            <Card>
              <CardHeader>
                <CardTitle>Prescriptions by Pharmacy</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="grid grid-cols-3 gap-4 px-4 py-2 text-sm font-medium text-muted-foreground border-b">
                    <div>Pharmacy Name</div>
                    <div>Total Prescriptions Dispensed</div>
                    <div>Facility</div>
                  </div>
                  {pharmacyStats.map(stat => (
                    <div key={stat.pharmacy.id} className="grid grid-cols-3 gap-4 px-4 py-3 border rounded-lg">
                      <div className="font-medium">{stat.pharmacy.name}</div>
                      <div className="text-lg font-bold">{stat.total}</div>
                      <div className="text-sm">
                        {stat.facility ? stat.facility.name : "No facility linked"}
                      </div>
                    </div>
                  ))}
                  {pharmacyStats.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No data available
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Top Medications */}
            <Card>
              <CardHeader>
                <CardTitle>Top Medications Prescribed</CardTitle>
                <CardDescription>Most frequently prescribed medications in the selected period (across all facilities and pharmacies matching the filters).</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-4 px-4 py-2 text-sm font-medium text-muted-foreground border-b">
                    <div>Medication</div>
                    <div>Times Prescribed</div>
                  </div>
                  {topDrugs.map(([drug, count]) => (
                    <div key={drug} className="grid grid-cols-2 gap-4 px-4 py-3 border rounded-lg">
                      <div className="font-medium">{drug}</div>
                      <div className="text-lg font-bold">{count}</div>
                    </div>
                  ))}
                  {topDrugs.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No data available
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Export Button */}
            <div className="flex justify-end">
              <Button onClick={exportToCSV}>
                <Download className="h-4 w-4 mr-2" />
                Export CSV Report
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}