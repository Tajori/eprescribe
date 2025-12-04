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
  Users as UsersIcon
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function HospitalAdminDashboardPage() {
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
  const [selectedFacility, setSelectedFacility] = useState<string>("all")
  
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

  // Department Performance Data
  const getDepartmentPerformance = () => {
    // For now, we'll simulate department data
    // In a real implementation, this would come from actual department assignments
    
    const departments = ["Emergency", "Cardiology", "Orthopedics", "Pediatrics", "Oncology"]
    
    return departments.map(dept => {
      // Filter prescriptions by facility and simulate department assignment
      const deptPrescriptions = filteredPrescriptions.filter(p => {
        const facility = facilities.find(f => f.id === p.facilityId)
        return facility && Math.random() > 0.3 // Random assignment for simulation
      })
      
      return {
        department: dept,
        prescriptionVolume: deptPrescriptions.length,
        avgPrescriptionValue: Math.floor(Math.random() * 200) + 50,
        specialtyMetrics: Math.floor(Math.random() * 100)
      }
    })
  }

  // Physician Analytics Data
  const getPhysicianAnalytics = () => {
    // Get doctors
    const doctors = users.filter(u => u.role === "doctor")
    
    return doctors.map(doctor => {
      // Get doctor's prescriptions
      const doctorPrescriptions = filteredPrescriptions.filter(p => p.doctorId === doctor.id)
      
      // Get doctor activities
      const activities = doctorActivities.filter(a => a.doctorId === doctor.id)
      
      // Calculate prescribing patterns
      const controlledSubstances = doctorPrescriptions.filter(p => p.isControlledSubstance).length
      const totalPrescriptions = doctorPrescriptions.length
      
      // Quality metrics (simulated)
      const qualityScore = Math.floor(Math.random() * 30) + 70 // 70-100
      
      return {
        doctor: doctor.name,
        prescriptions: totalPrescriptions,
        prescribingPatterns: controlledSubstances,
        qualityMetrics: qualityScore,
        specialty: doctor.specialization || "General Practice"
      }
    }).sort((a, b) => b.prescriptions - a.prescriptions)
  }

  // Financial Oversight Data
  const getFinancialOversight = () => {
    // Revenue by service line (simulated)
    const serviceLines = [
      { service: "Primary Care", revenue: 125000, claims: 850, successRate: 92 },
      { service: "Specialty Care", revenue: 210000, claims: 620, successRate: 87 },
      { service: "Emergency", revenue: 95000, claims: 430, successRate: 78 },
      { service: "Surgery", revenue: 320000, claims: 180, successRate: 95 }
    ]
    
    // Insurance claim success rates
    const totalClaims = serviceLines.reduce((sum, line) => sum + line.claims, 0)
    const successfulClaims = serviceLines.reduce((sum, line) => 
      sum + Math.round(line.claims * line.successRate / 100), 0)
    const successRate = totalClaims > 0 ? Math.round((successfulClaims / totalClaims) * 100) : 0
    
    // Operational efficiency (simulated)
    const prescriptionsPerDay = Math.round(filteredPrescriptions.length / 30) // Assuming 30-day period
    const avgProcessingTime = Math.floor(Math.random() * 30) + 15 // 15-45 minutes
    
    return {
      serviceLines,
      claimSuccessRate: successRate,
      prescriptionsPerDay,
      avgProcessingTime,
      totalRevenue: serviceLines.reduce((sum, line) => sum + line.revenue, 0)
    }
  }

  const departmentData = getDepartmentPerformance()
  const physicianData = getPhysicianAnalytics()
  const financialData = getFinancialOversight()

  if (!currentUser) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Building2 className="h-8 w-8 text-teal-600" />
            Hospital Admin Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Department performance, physician analytics, and financial oversight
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
                  value={selectedFacility}
                  onChange={(e) => setSelectedFacility(e.target.value)}
                >
                  <option value="all">All Facilities</option>
                  {facilities.map(facility => (
                    <option key={facility.id} value={facility.id}>{facility.name}</option>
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
        <Tabs defaultValue="department" className="space-y-6">
          <TabsList className="w-full bg-white border rounded-lg p-2 flex gap-2">
            <TabsTrigger value="department" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <Building2 className="h-4 w-4 mr-2" />
              Department Performance
            </TabsTrigger>
            <TabsTrigger value="physician" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <Stethoscope className="h-4 w-4 mr-2" />
              Physician Analytics
            </TabsTrigger>
            <TabsTrigger value="financial" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <DollarSign className="h-4 w-4 mr-2" />
              Financial Oversight
            </TabsTrigger>
          </TabsList>

          {/* Department Performance Tab */}
          <TabsContent value="department" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Prescription Volume by Department */}
              <Card>
                <CardHeader>
                  <CardTitle>Prescription Volume by Department</CardTitle>
                  <CardDescription>Prescription activity across hospital departments</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {departmentData.map((dept, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <h3 className="font-medium">{dept.department}</h3>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold">{dept.prescriptionVolume}</p>
                          <p className="text-xs text-muted-foreground">prescriptions</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Average Prescription Value */}
              <Card>
                <CardHeader>
                  <CardTitle>Average Prescription Value</CardTitle>
                  <CardDescription>Financial value of prescriptions by department</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {departmentData.map((dept, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <h3 className="font-medium">{dept.department}</h3>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold">${dept.avgPrescriptionValue}</p>
                          <p className="text-xs text-muted-foreground">avg. value</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Specialty-Specific Metrics */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Specialty-Specific Metrics</CardTitle>
                  <CardDescription>Performance indicators by medical specialty</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2">Specialty</th>
                          <th className="text-right py-2">Patient Volume</th>
                          <th className="text-right py-2">Avg. Visit Duration</th>
                          <th className="text-right py-2">Satisfaction Score</th>
                          <th className="text-right py-2">Readmission Rate</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { specialty: "Cardiology", volume: 245, duration: "28 min", satisfaction: "4.7/5", readmission: "8.2%" },
                          { specialty: "Orthopedics", volume: 189, duration: "32 min", satisfaction: "4.5/5", readmission: "12.1%" },
                          { specialty: "Pediatrics", volume: 312, duration: "22 min", satisfaction: "4.8/5", readmission: "5.3%" },
                          { specialty: "Oncology", volume: 156, duration: "45 min", satisfaction: "4.6/5", readmission: "15.7%" },
                          { specialty: "Emergency", volume: 423, duration: "65 min", satisfaction: "4.2/5", readmission: "18.4%" }
                        ].map((row, index) => (
                          <tr key={index} className="border-b">
                            <td className="py-3 font-medium">{row.specialty}</td>
                            <td className="text-right py-3">{row.volume}</td>
                            <td className="text-right py-3">{row.duration}</td>
                            <td className="text-right py-3">{row.satisfaction}</td>
                            <td className="text-right py-3">{row.readmission}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Physician Analytics Tab */}
          <TabsContent value="physician" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Individual Doctor Performance */}
              <Card>
                <CardHeader>
                  <CardTitle>Individual Doctor Performance</CardTitle>
                  <CardDescription>Prescription volume and activity by physician</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {physicianData.slice(0, 5).map((doctor, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <h3 className="font-medium">{doctor.doctor}</h3>
                          <p className="text-sm text-muted-foreground">{doctor.specialty}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold">{doctor.prescriptions}</p>
                          <p className="text-xs text-muted-foreground">prescriptions</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Prescribing Pattern Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle>Prescribing Pattern Analysis</CardTitle>
                  <CardDescription>Controlled substance prescribing trends</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {physicianData.slice(0, 5).map((doctor, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <h3 className="font-medium">{doctor.doctor}</h3>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold">{doctor.prescribingPatterns}</p>
                          <p className="text-xs text-muted-foreground">controlled substances</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Quality Metrics */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Quality Metrics</CardTitle>
                  <CardDescription>Clinical quality indicators and performance scores</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2">Doctor</th>
                          <th className="text-left py-2">Specialty</th>
                          <th className="text-right py-2">Prescriptions</th>
                          <th className="text-right py-2">Patient Satisfaction</th>
                          <th className="text-right py-2">Adherence Rate</th>
                          <th className="text-right py-2">Quality Score</th>
                        </tr>
                      </thead>
                      <tbody>
                        {physicianData.slice(0, 8).map((doctor, index) => (
                          <tr key={index} className="border-b">
                            <td className="py-3 font-medium">{doctor.doctor}</td>
                            <td className="py-3">{doctor.specialty}</td>
                            <td className="text-right py-3">{doctor.prescriptions}</td>
                            <td className="text-right py-3">{(Math.random() * 0.3 + 4.5).toFixed(1)}/5</td>
                            <td className="text-right py-3">{Math.round(Math.random() * 20 + 75)}%</td>
                            <td className="text-right py-3">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                doctor.qualityMetrics >= 90 ? 'bg-green-100 text-green-800' :
                                doctor.qualityMetrics >= 80 ? 'bg-blue-100 text-blue-800' :
                                doctor.qualityMetrics >= 70 ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {doctor.qualityMetrics}%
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

          {/* Financial Oversight Tab */}
          <TabsContent value="financial" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Revenue by Service Line */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-green-500" />
                    Revenue Analysis
                  </CardTitle>
                  <CardDescription>Total revenue by service category</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600">${financialData.totalRevenue.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground mt-2">Total revenue</p>
                  </div>
                </CardContent>
              </Card>

              {/* Insurance Claim Success Rates */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-500" />
                    Claim Success Rate
                  </CardTitle>
                  <CardDescription>Insurance claim approval rates</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-blue-600">{financialData.claimSuccessRate}%</p>
                    <p className="text-sm text-muted-foreground mt-2">Approval rate</p>
                  </div>
                </CardContent>
              </Card>

              {/* Operational Efficiency */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-purple-500" />
                    Operational Metrics
                  </CardTitle>
                  <CardDescription>Workflow efficiency indicators</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-purple-600">{financialData.prescriptionsPerDay}</p>
                      <p className="text-sm text-muted-foreground">Prescriptions/day</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-purple-600">{financialData.avgProcessingTime} min</p>
                      <p className="text-sm text-muted-foreground">Avg. processing time</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Detailed Financial Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>Service Line Performance</CardTitle>
                <CardDescription>Revenue and claims by medical service category</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2">Service Line</th>
                        <th className="text-right py-2">Revenue</th>
                        <th className="text-right py-2">Claims Submitted</th>
                        <th className="text-right py-2">Success Rate</th>
                        <th className="text-right py-2">Avg. Reimbursement</th>
                      </tr>
                    </thead>
                    <tbody>
                      {financialData.serviceLines.map((line, index) => (
                        <tr key={index} className="border-b">
                          <td className="py-3 font-medium">{line.service}</td>
                          <td className="text-right py-3">${line.revenue.toLocaleString()}</td>
                          <td className="text-right py-3">{line.claims}</td>
                          <td className="text-right py-3">{line.successRate}%</td>
                          <td className="text-right py-3">${Math.round(line.revenue / line.claims).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}