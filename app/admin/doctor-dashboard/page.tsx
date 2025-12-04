"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { 
  getCurrentUser, 
  getPrescriptions, 
  getUsers,
  getFacilities,
  getActivityLogs,
  getDoctorActivities,
  type Prescription,
  type Facility,
  type ActivityLog,
  type DoctorActivity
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
  CheckCircle,
  Calendar
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function DoctorDashboardPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  
  // Data states
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [facilities, setFacilities] = useState<Facility[]>([])
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([])
  const [doctorActivities, setDoctorActivities] = useState<DoctorActivity[]>([])
  
  // Filters
  const [dateFrom, setDateFrom] = useState(() => {
    const date = new Date()
    date.setMonth(date.getMonth() - 1)
    return date.toISOString().split("T")[0]
  })
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().split("T")[0])
  const [selectedDoctor, setSelectedDoctor] = useState<string>("all")
  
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
      setDoctorActivities(getDoctorActivities())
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
    setDoctorActivities(getDoctorActivities())
    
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

  // Clinical Workflow Data
  const getClinicalWorkflow = () => {
    // Get doctor's prescriptions
    const doctorPrescriptions = filteredPrescriptions.filter(p => 
      selectedDoctor === "all" || p.doctorId === selectedDoctor
    )
    
    // Prescription writing stats
    const totalWritten = doctorPrescriptions.length
    const pendingReview = doctorPrescriptions.filter(p => p.status === "pending").length
    const reviewed = doctorPrescriptions.filter(p => p.status === "reviewed").length
    
    // RTPB Integration (simulated)
    const rtpbChecks = activityLogs.filter(log => 
      log.action === "BENEFIT_INQUIRY"
    ).length
    
    // Drug interaction alerts
    const interactionAlerts = activityLogs.filter(log => 
      log.action === "INTERACTION_DETECTED"
    ).length
    
    return {
      totalWritten,
      pendingReview,
      reviewed,
      rtpbChecks,
      interactionAlerts
    }
  }

  // Patient Management Data
  const getPatientManagement = () => {
    // Get doctor's prescriptions
    const doctorPrescriptions = filteredPrescriptions.filter(p => 
      selectedDoctor === "all" || p.doctorId === selectedDoctor
    )
    
    // Unique patients
    const uniquePatients = new Set(doctorPrescriptions.map(p => p.patientId)).size
    
    // Medication history (simulated)
    const medicationHistoryQueries = activityLogs.filter(log => 
      log.action === "MEDICATION_HISTORY_QUERIED"
    ).length
    
    // Appointment schedule (simulated)
    const upcomingAppointments = Math.floor(Math.random() * 20) + 5 // 5-25 appointments
    
    return {
      uniquePatients,
      medicationHistoryQueries,
      upcomingAppointments
    }
  }

  // Performance Insights Data
  const getPerformanceInsights = () => {
    // Get doctor's prescriptions
    const doctorPrescriptions = filteredPrescriptions.filter(p => 
      selectedDoctor === "all" || p.doctorId === selectedDoctor
    )
    
    // Daily prescribing volume
    const dailyVolumes = []
    const startDate = new Date(dateFrom)
    const endDate = new Date(dateTo)
    
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dayPrescriptions = doctorPrescriptions.filter(p => {
        const createdDate = new Date(p.createdAt)
        return createdDate.toDateString() === d.toDateString()
      })
      dailyVolumes.push({
        date: new Date(d),
        volume: dayPrescriptions.length
      })
    }
    
    // Quality metrics (simulated)
    const qualityScore = Math.floor(Math.random() * 30) + 70 // 70-100
    
    // Continuing education (simulated)
    const ceCredits = Math.floor(Math.random() * 20) + 10 // 10-30 credits
    
    return {
      totalVolume: doctorPrescriptions.length,
      dailyVolumes,
      qualityScore,
      ceCredits
    }
  }

  const workflowData = getClinicalWorkflow()
  const patientData = getPatientManagement()
  const performanceData = getPerformanceInsights()

  if (!currentUser) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Stethoscope className="h-8 w-8 text-teal-600" />
            Doctor Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Clinical workflow, patient management, and performance insights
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
                <Label>Doctor</Label>
                <select
                  className="w-full px-3 py-2 border rounded-md"
                  value={selectedDoctor}
                  onChange={(e) => setSelectedDoctor(e.target.value)}
                >
                  <option value="all">All Doctors</option>
                  {users.filter(u => u.role === "doctor").map(doctor => (
                    <option key={doctor.id} value={doctor.id}>{doctor.name}</option>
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
        <Tabs defaultValue="workflow" className="space-y-6">
          <TabsList className="w-full bg-white border rounded-lg p-2 flex gap-2">
            <TabsTrigger value="workflow" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <Stethoscope className="h-4 w-4 mr-2" />
              Clinical Workflow
            </TabsTrigger>
            <TabsTrigger value="patient" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <UserIcon className="h-4 w-4 mr-2" />
              Patient Management
            </TabsTrigger>
            <TabsTrigger value="performance" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <BarChart3 className="h-4 w-4 mr-2" />
              Performance Insights
            </TabsTrigger>
          </TabsList>

          {/* Clinical Workflow Tab */}
          <TabsContent value="workflow" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Prescription Writing */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-500" />
                    Prescription Writing
                  </CardTitle>
                  <CardDescription>Prescription creation and review status</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Total Written</span>
                      <span className="font-bold">{workflowData.totalWritten}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Pending Review</span>
                      <span className="font-bold text-yellow-600">{workflowData.pendingReview}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Reviewed</span>
                      <span className="font-bold text-green-600">{workflowData.reviewed}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* RTPB Integration */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-green-500" />
                    RTPB Integration
                  </CardTitle>
                  <CardDescription>Real-time prescription benefit inquiries</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600">{workflowData.rtpbChecks}</p>
                    <p className="text-sm text-muted-foreground mt-2">Benefit checks performed</p>
                  </div>
                </CardContent>
              </Card>

              {/* Drug Interaction Alerts */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                    Safety Alerts
                  </CardTitle>
                  <CardDescription>Drug interaction and allergy warnings</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-red-600">{workflowData.interactionAlerts}</p>
                    <p className="text-sm text-muted-foreground mt-2">Alerts triggered</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Prescription Workflow Visualization */}
            <Card>
              <CardHeader>
                <CardTitle>Prescription Workflow</CardTitle>
                <CardDescription>Status progression of prescriptions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-2">
                      <FileText className="h-6 w-6 text-blue-600" />
                    </div>
                    <p className="text-sm font-medium">Created</p>
                    <p className="text-xs text-muted-foreground">{workflowData.totalWritten}</p>
                  </div>
                  
                  <div className="flex-1 h-1 bg-gray-200 mx-2 relative">
                    <div className="absolute top-0 left-0 h-1 bg-blue-500" style={{ width: '33%' }}></div>
                  </div>
                  
                  <div className="text-center">
                    <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center mx-auto mb-2">
                      <Activity className="h-6 w-6 text-yellow-600" />
                    </div>
                    <p className="text-sm font-medium">Pending</p>
                    <p className="text-xs text-muted-foreground">{workflowData.pendingReview}</p>
                  </div>
                  
                  <div className="flex-1 h-1 bg-gray-200 mx-2 relative">
                    <div className="absolute top-0 left-0 h-1 bg-yellow-500" style={{ width: '66%' }}></div>
                  </div>
                  
                  <div className="text-center">
                    <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-2">
                      <CheckCircle className="h-6 w-6 text-green-600" />
                    </div>
                    <p className="text-sm font-medium">Reviewed</p>
                    <p className="text-xs text-muted-foreground">{workflowData.reviewed}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Patient Management Tab */}
          <TabsContent value="patient" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Patient List */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserIcon className="h-5 w-5 text-purple-500" />
                    Patient List
                  </CardTitle>
                  <CardDescription>Unique patients seen in period</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-purple-600">{patientData.uniquePatients}</p>
                    <p className="text-sm text-muted-foreground mt-2">Unique patients</p>
                  </div>
                </CardContent>
              </Card>

              {/* Medication History */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-blue-500" />
                    Medication History
                  </CardTitle>
                  <CardDescription>Historical medication queries</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-blue-600">{patientData.medicationHistoryQueries}</p>
                    <p className="text-sm text-muted-foreground mt-2">History queries</p>
                  </div>
                </CardContent>
              </Card>

              {/* Appointment Schedule */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-green-500" />
                    Appointments
                  </CardTitle>
                  <CardDescription>Upcoming patient appointments</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600">{patientData.upcomingAppointments}</p>
                    <p className="text-sm text-muted-foreground mt-2">Scheduled</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Patient List Table */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Patient Interactions</CardTitle>
                <CardDescription>Patients seen in the last 30 days</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2">Patient Name</th>
                        <th className="text-left py-2">Last Visit</th>
                        <th className="text-left py-2">Prescriptions</th>
                        <th className="text-left py-2">Conditions</th>
                        <th className="text-left py-2">Next Appointment</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { name: "John Smith", lastVisit: "2023-06-15", prescriptions: 3, conditions: "Hypertension, Diabetes", next: "2023-07-15" },
                        { name: "Sarah Johnson", lastVisit: "2023-06-18", prescriptions: 1, conditions: "Migraine", next: "2023-07-18" },
                        { name: "Michael Brown", lastVisit: "2023-06-20", prescriptions: 2, conditions: "Asthma", next: "2023-07-20" },
                        { name: "Emily Davis", lastVisit: "2023-06-22", prescriptions: 4, conditions: "Depression, Anxiety", next: "2023-07-22" },
                        { name: "Robert Wilson", lastVisit: "2023-06-25", prescriptions: 1, conditions: "Arthritis", next: "2023-07-25" }
                      ].map((patient, index) => (
                        <tr key={index} className="border-b">
                          <td className="py-3 font-medium">{patient.name}</td>
                          <td className="py-3">{patient.lastVisit}</td>
                          <td className="py-3">{patient.prescriptions}</td>
                          <td className="py-3">{patient.conditions}</td>
                          <td className="py-3">{patient.next}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Performance Insights Tab */}
          <TabsContent value="performance" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Daily Prescribing Volume */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-blue-500" />
                    Prescribing Volume
                  </CardTitle>
                  <CardDescription>Total prescriptions written</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-blue-600">{performanceData.totalVolume}</p>
                    <p className="text-sm text-muted-foreground mt-2">Prescriptions in period</p>
                  </div>
                </CardContent>
              </Card>

              {/* Quality Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-green-500" />
                    Quality Score
                  </CardTitle>
                  <CardDescription>Clinical quality metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600">{performanceData.qualityScore}%</p>
                    <p className="text-sm text-muted-foreground mt-2">Quality rating</p>
                  </div>
                </CardContent>
              </Card>

              {/* Continuing Education */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-purple-500" />
                    CE Credits
                  </CardTitle>
                  <CardDescription>Continuing education progress</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-purple-600">{performanceData.ceCredits}</p>
                    <p className="text-sm text-muted-foreground mt-2">Credits earned</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Performance Visualization */}
            <Card>
              <CardHeader>
                <CardTitle>Daily Prescribing Trends</CardTitle>
                <CardDescription>Prescription volume over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                  <p className="text-muted-foreground">Prescribing trend visualization would appear here</p>
                </div>
              </CardContent>
            </Card>

            {/* Performance Comparison */}
            <Card>
              <CardHeader>
                <CardTitle>Performance Benchmarks</CardTitle>
                <CardDescription>Comparison with peer group averages</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium mb-3">Prescribing Metrics</h3>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Your Volume</span>
                          <span>{performanceData.totalVolume} prescriptions</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${Math.min(100, performanceData.totalVolume)}%` }}
                          ></div>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">Peer avg: 85 prescriptions</div>
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Controlled Substances</span>
                          <span>12 prescriptions</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-orange-600 h-2 rounded-full" 
                            style={{ width: '45%' }}
                          ></div>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">Peer avg: 27 prescriptions</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium mb-3">Quality Indicators</h3>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Safety Alerts Addressed</span>
                          <span>98%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-600 h-2 rounded-full" 
                            style={{ width: '98%' }}
                          ></div>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">Peer avg: 92%</div>
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Patient Satisfaction</span>
                          <span>4.7/5</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-purple-600 h-2 rounded-full" 
                            style={{ width: '94%' }}
                          ></div>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">Peer avg: 4.3/5</div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}