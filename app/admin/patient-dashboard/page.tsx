"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { 
  getCurrentUser, 
  getPrescriptions, 
  getUsers,
  getFacilities,
  getActivityLogs,
  getMedicationHistory,
  type Prescription,
  type Facility,
  type ActivityLog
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
  BarChart3,
  Stethoscope,
  Package,
  User as UserIcon,
  TrendingUp,
  DollarSign,
  AlertTriangle,
  BookOpen,
  Smartphone,
  Calendar,
  CheckCircle,
  Pill
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function PatientDashboardPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  
  // Data states
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [facilities, setFacilities] = useState<Facility[]>([])
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([])
  
  // Filters
  const [dateFrom, setDateFrom] = useState(() => {
    const date = new Date()
    date.setMonth(date.getMonth() - 1)
    return date.toISOString().split("T")[0]
  })
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().split("T")[0])
  const [selectedPatient, setSelectedPatient] = useState<string>("all")
  
  const dataLoadedRef = useRef(false)

  useEffect(() => {
    const handleRefreshData = () => {
      dataLoadedRef.current = false
      
      const user = getCurrentUser()
      if (!user || user.role !== "admin") {
        router.push("/login")
        return
      }
      
      setCurrentUser(user)
      setPrescriptions(getPrescriptions())
      setUsers(getUsers())
      setFacilities(getFacilities())
      setActivityLogs(getActivityLogs())
    }

    /* eslint-disable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
    if (dataLoadedRef.current) return
    dataLoadedRef.current = true
    
    const user = getCurrentUser()
    if (!user || user.role !== "admin") {
      router.push("/login")
      return
    }
    
    setCurrentUser(user)
    setPrescriptions(getPrescriptions())
    setUsers(getUsers())
    setFacilities(getFacilities())
    setActivityLogs(getActivityLogs())
    
    window.addEventListener('refreshData', handleRefreshData)
    /* eslint-enable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
    
    return () => {
      window.removeEventListener('refreshData', handleRefreshData)
    }
  }, [router])

  // Filter data by date range
  const filteredPrescriptions = prescriptions.filter(p => {
    const createdDate = new Date(p.createdAt)
    const fromDate = new Date(dateFrom)
    const toDate = new Date(dateTo)
    toDate.setHours(23, 59, 59, 999)
    
    return createdDate >= fromDate && createdDate <= toDate
  })

  // Prescription Management Data
  const getPrescriptionManagement = () => {
    // Get patient's prescriptions
    const patientPrescriptions = filteredPrescriptions.filter(p => 
      selectedPatient === "all" || p.patientId === selectedPatient
    )
    
    // Current prescriptions
    const currentPrescriptions = patientPrescriptions.filter(p => 
      p.status === "pending" || p.status === "reviewed"
    )
    
    // Refill requests
    const refillRequests = Math.floor(Math.random() * 5) + 1 // 1-5 requests
    
    // Pharmacy locator (simulated)
    const pharmaciesAvailable = users.filter(u => u.role === "pharmacy").length
    
    return {
      totalPrescriptions: patientPrescriptions.length,
      currentPrescriptions: currentPrescriptions.length,
      refillRequests,
      pharmaciesAvailable
    }
  }

  // Health Records Data
  const getHealthRecords = () => {
    // Get patient's prescriptions for medication history
    const patientPrescriptions = filteredPrescriptions.filter(p => 
      selectedPatient === "all" || p.patientId === selectedPatient
    )
    
    // Medication history (simulated)
    const medicationHistory = getMedicationHistory(
      selectedPatient !== "all" ? selectedPatient : patientPrescriptions[0]?.patientId || ""
    )
    
    // Allergy information (simulated)
    const allergies = ["Penicillin", "Shellfish"]
    
    // Test results (simulated)
    const recentTests = [
      { test: "CBC", date: "2023-06-15", result: "Normal" },
      { test: "Lipid Panel", date: "2023-06-10", result: "Borderline" },
      { test: "HbA1c", date: "2023-06-05", result: "6.2%" }
    ]
    
    return {
      medicationHistory: medicationHistory.slice(0, 5), // Limit to 5 for display
      allergies,
      recentTests
    }
  }

  // Wellness Resources Data
  const getWellnessResources = () => {
    // Health education (simulated)
    const educationalResources = [
      { title: "Understanding Your Medications", type: "Guide", progress: 75 },
      { title: "Managing Chronic Conditions", type: "Article", progress: 30 },
      { title: "Healthy Lifestyle Habits", type: "Video", progress: 0 }
    ]
    
    // Appointment reminders (simulated)
    const upcomingAppointments = [
      { date: "2023-07-15", time: "10:00 AM", doctor: "Dr. Smith", type: "Follow-up" },
      { date: "2023-07-22", time: "2:30 PM", doctor: "Dr. Johnson", type: "Routine Checkup" }
    ]
    
    // Wellness programs (simulated)
    const wellnessPrograms = [
      { program: "Diabetes Management", enrolled: true, nextSession: "2023-07-18" },
      { program: "Heart Health", enrolled: false, nextSession: null },
      { program: "Weight Management", enrolled: true, nextSession: "2023-07-20" }
    ]
    
    return {
      educationalResources,
      upcomingAppointments,
      wellnessPrograms
    }
  }

  const prescriptionData = getPrescriptionManagement()
  const healthData = getHealthRecords()
  const wellnessData = getWellnessResources()

  if (!currentUser) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <UserIcon className="h-8 w-8 text-teal-600" />
            Patient Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Prescription management, health records, and wellness resources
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
                <Label>Patient</Label>
                <select
                  className="w-full px-3 py-2 border rounded-md"
                  value={selectedPatient}
                  onChange={(e) => setSelectedPatient(e.target.value)}
                >
                  <option value="all">All Patients</option>
                  {users.filter(u => u.role === "patient").map(patient => (
                    <option key={patient.id} value={patient.id}>{patient.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <Button onClick={() => {
                  dataLoadedRef.current = false
                  const event = new Event('refreshData')
                  window.dispatchEvent(event)
                }} variant="outline" className="w-full">
                  Refresh Data
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="prescription" className="space-y-6">
          <TabsList className="w-full bg-white border rounded-lg p-2 flex gap-2">
            <TabsTrigger value="prescription" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <FileText className="h-4 w-4 mr-2" />
              Prescription Management
            </TabsTrigger>
            <TabsTrigger value="health" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <BookOpen className="h-4 w-4 mr-2" />
              Health Records
            </TabsTrigger>
            <TabsTrigger value="wellness" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <Activity className="h-4 w-4 mr-2" />
              Wellness Resources
            </TabsTrigger>
          </TabsList>

          {/* Prescription Management Tab */}
          <TabsContent value="prescription" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Current Prescriptions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Pill className="h-5 w-5 text-blue-500" />
                    Current Prescriptions
                  </CardTitle>
                  <CardDescription>Active prescriptions awaiting fulfillment</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-blue-600">{prescriptionData.currentPrescriptions}</p>
                    <p className="text-sm text-muted-foreground mt-2">Active prescriptions</p>
                  </div>
                </CardContent>
              </Card>

              {/* Refill Requests */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5 text-green-500" />
                    Refill Requests
                  </CardTitle>
                  <CardDescription>Pending prescription refills</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600">{prescriptionData.refillRequests}</p>
                    <p className="text-sm text-muted-foreground mt-2">Pending refills</p>
                  </div>
                </CardContent>
              </Card>

              {/* Pharmacy Locator */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-purple-500" />
                    Pharmacy Network
                  </CardTitle>
                  <CardDescription>Available pharmacies in network</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-purple-600">{prescriptionData.pharmaciesAvailable}</p>
                    <p className="text-sm text-muted-foreground mt-2">Network pharmacies</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Current Prescriptions List */}
            <Card>
              <CardHeader>
                <CardTitle>Active Prescriptions</CardTitle>
                <CardDescription>Prescriptions currently active or pending</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2">Medication</th>
                        <th className="text-left py-2">Dosage</th>
                        <th className="text-left py-2">Prescribed</th>
                        <th className="text-left py-2">Status</th>
                        <th className="text-left py-2">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { medication: "Lisinopril", dosage: "10mg", prescribed: "2023-06-01", status: "pending" },
                        { medication: "Metformin", dosage: "500mg", prescribed: "2023-06-05", status: "reviewed" },
                        { medication: "Atorvastatin", dosage: "20mg", prescribed: "2023-06-10", status: "pending" }
                      ].map((prescription, index) => (
                        <tr key={index} className="border-b">
                          <td className="py-3 font-medium">{prescription.medication}</td>
                          <td className="py-3">{prescription.dosage}</td>
                          <td className="py-3">{prescription.prescribed}</td>
                          <td className="py-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              prescription.status === "pending" ? 'bg-yellow-100 text-yellow-800' :
                              prescription.status === "reviewed" ? 'bg-blue-100 text-blue-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {prescription.status}
                            </span>
                          </td>
                          <td className="py-3">
                            <Button size="sm" variant="outline">Request Refill</Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Health Records Tab */}
          <TabsContent value="health" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Medication History */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-blue-500" />
                    Medication History
                  </CardTitle>
                  <CardDescription>12-month rolling history of prescribed medications</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {healthData.medicationHistory.map((med, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <h3 className="font-medium">{med.medication}</h3>
                          <p className="text-sm text-muted-foreground">
                            Prescribed: {new Date(med.prescribedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm">
                            {med.status === "completed" ? (
                              <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">Completed</span>
                            ) : med.status === "active" ? (
                              <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">Active</span>
                            ) : (
                              <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs">Discontinued</span>
                            )}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Allergy Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                    Allergy Information
                  </CardTitle>
                  <CardDescription>Known allergies and sensitivities</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {healthData.allergies.map((allergy, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <h3 className="font-medium">{allergy}</h3>
                          <p className="text-sm text-muted-foreground">Severe reaction</p>
                        </div>
                        <Button size="sm" variant="outline">View Details</Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Test Results */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-purple-500" />
                    Recent Test Results
                  </CardTitle>
                  <CardDescription>Latest laboratory and diagnostic tests</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2">Test</th>
                          <th className="text-left py-2">Date</th>
                          <th className="text-left py-2">Result</th>
                          <th className="text-left py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {healthData.recentTests.map((test, index) => (
                          <tr key={index} className="border-b">
                            <td className="py-3 font-medium">{test.test}</td>
                            <td className="py-3">{test.date}</td>
                            <td className="py-3">{test.result}</td>
                            <td className="py-3">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                test.result === "Normal" ? 'bg-green-100 text-green-800' :
                                test.result === "Borderline" ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {test.result}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Wellness Resources Tab */}
          <TabsContent value="wellness" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Health Education */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-blue-500" />
                    Health Education
                  </CardTitle>
                  <CardDescription>Educational materials and resources</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {wellnessData.educationalResources.map((resource, index) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-medium">{resource.title}</h3>
                            <p className="text-sm text-muted-foreground">{resource.type}</p>
                          </div>
                          <Button size="sm" variant="outline">View</Button>
                        </div>
                        {resource.progress > 0 && (
                          <div className="mt-3">
                            <div className="flex justify-between text-xs mb-1">
                              <span>Progress</span>
                              <span>{resource.progress}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ width: `${resource.progress}%` }}
                              ></div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Appointment Reminders */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-green-500" />
                    Upcoming Appointments
                  </CardTitle>
                  <CardDescription>Scheduled medical appointments</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {wellnessData.upcomingAppointments.map((appointment, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <h3 className="font-medium">{appointment.doctor}</h3>
                          <p className="text-sm text-muted-foreground">
                            {appointment.date} at {appointment.time}
                          </p>
                          <p className="text-xs mt-1">{appointment.type}</p>
                        </div>
                        <Button size="sm" variant="outline">Details</Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Wellness Programs */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-purple-500" />
                    Wellness Programs
                  </CardTitle>
                  <CardDescription>Health and wellness initiatives</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {wellnessData.wellnessPrograms.map((program, index) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <h3 className="font-medium">{program.program}</h3>
                        <div className="mt-3">
                          {program.enrolled ? (
                            <div className="space-y-2">
                              <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">Enrolled</span>
                              <p className="text-sm text-muted-foreground">
                                Next session: {program.nextSession}
                              </p>
                            </div>
                          ) : (
                            <Button size="sm" className="w-full">Join Program</Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}