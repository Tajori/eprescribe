"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { 
  getCurrentUser, 
  getPrescriptions, 
  getUsers,
  getFacilities,
  getActivityLogs,
  getOrganizations,
  type Prescription,
  type Facility,
  type ActivityLog,
  type Organization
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

export default function OrganizationDashboardPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  
  // Data states
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [facilities, setFacilities] = useState<Facility[]>([])
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([])
  const [organizations, setOrganizations] = useState<Organization[]>([])
  
  // Filters
  const [dateFrom, setDateFrom] = useState(() => {
    const date = new Date()
    date.setMonth(date.getMonth() - 1)
    return date.toISOString().split("T")[0]
  })
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().split("T")[0])
  const [selectedOrganization, setSelectedOrganization] = useState<string>("all")
  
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
      setOrganizations(getOrganizations())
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
    setOrganizations(getOrganizations())
    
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

  // Employee Health Analytics Data
  const getEmployeeHealthAnalytics = () => {
    // For now, we'll simulate this data since we don't have actual employee data
    // In a real implementation, this would connect to HR systems
    
    const departments = ["Engineering", "Sales", "Marketing", "HR", "Finance"]
    const conditions = ["Hypertension", "Diabetes", "Asthma", "Depression", "Migraine"]
    
    return departments.map(dept => ({
      department: dept,
      prescriptionVolume: Math.floor(Math.random() * 100) + 50,
      commonConditions: conditions
        .sort(() => 0.5 - Math.random())
        .slice(0, 3)
    }))
  }

  // Cost Management Data
  const getCostManagementData = () => {
    // Monthly drug spend
    const monthlySpend = filteredPrescriptions.reduce((total, prescription) => {
      // Simulate cost calculation
      return total + (prescription.medications.length * Math.floor(Math.random() * 100) + 20)
    }, 0)
    
    // Generic utilization rate
    const genericCount = filteredPrescriptions.filter(p => 
      p.medications.some(m => m.name.toLowerCase().includes("generic"))
    ).length
    
    const genericRate = filteredPrescriptions.length > 0 
      ? Math.round((genericCount / filteredPrescriptions.length) * 100)
      : 0
    
    // Budget vs actual (simulated)
    const budget = 50000
    const actual = monthlySpend
    const variance = actual - budget
    
    return {
      monthlySpend,
      genericRate,
      budget,
      actual,
      variance
    }
  }

  // Compliance Reporting Data
  const getComplianceData = () => {
    // Regulatory compliance status
    const compliant = Math.floor(Math.random() * 20) + 80 // 80-100%
    
    // Audit reports
    const auditReports = activityLogs.filter(log => 
      log.action === "MEDICATION_HISTORY_QUERIED"
    ).length
    
    // PII access logs
    const piiAccessLogs = activityLogs.filter(log => 
      log.action === "USER_CREATED" || log.action === "USER_UPDATED"
    ).length
    
    return {
      complianceRate: compliant,
      auditReports,
      piiAccessLogs
    }
  }

  const employeeHealthData = getEmployeeHealthAnalytics()
  const costData = getCostManagementData()
  const complianceData = getComplianceData()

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
            Organization Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Employee health analytics and cost management for employers/insurers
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
                <Label>Organization</Label>
                <select
                  className="w-full px-3 py-2 border rounded-md"
                  value={selectedOrganization}
                  onChange={(e) => setSelectedOrganization(e.target.value)}
                >
                  <option value="all">All Organizations</option>
                  {organizations.map(org => (
                    <option key={org.id} value={org.id}>{org.name}</option>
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
        <Tabs defaultValue="health" className="space-y-6">
          <TabsList className="w-full bg-white border rounded-lg p-2 flex gap-2">
            <TabsTrigger value="health" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <UsersIcon className="h-4 w-4 mr-2" />
              Employee Health Analytics
            </TabsTrigger>
            <TabsTrigger value="cost" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <DollarSign className="h-4 w-4 mr-2" />
              Cost Management
            </TabsTrigger>
            <TabsTrigger value="compliance" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <FileText className="h-4 w-4 mr-2" />
              Compliance Reporting
            </TabsTrigger>
          </TabsList>

          {/* Employee Health Analytics Tab */}
          <TabsContent value="health" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Prescription Volume by Department */}
              <Card>
                <CardHeader>
                  <CardTitle>Prescription Volume by Department</CardTitle>
                  <CardDescription>Prescription activity across different departments</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {employeeHealthData.map((dept, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <h3 className="font-medium">{dept.department}</h3>
                          <p className="text-sm text-muted-foreground">
                            {dept.commonConditions.join(", ")}
                          </p>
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

              {/* Health Condition Prevalence */}
              <Card>
                <CardHeader>
                  <CardTitle>Health Condition Prevalence</CardTitle>
                  <CardDescription>Most common health conditions among employees</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {["Hypertension", "Diabetes", "Asthma", "Depression", "Migraine", "Arthritis"].map((condition, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="font-medium">{condition}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-teal-600 h-2 rounded-full" 
                              style={{ width: `${100 - index * 10}%` }}
                            ></div>
                          </div>
                          <span className="text-sm w-10">{100 - index * 10}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Vaccination Rates */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Vaccination Rates</CardTitle>
                  <CardDescription>Employee vaccination coverage</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {[
                      { vaccine: "Flu", rate: 78, color: "bg-blue-500" },
                      { vaccine: "COVID-19", rate: 92, color: "bg-green-500" },
                      { vaccine: "HPV", rate: 45, color: "bg-purple-500" },
                      { vaccine: "Hepatitis B", rate: 63, color: "bg-orange-500" }
                    ].map((vaccine, index) => (
                      <div key={index} className="text-center p-4 border rounded-lg">
                        <h3 className="font-medium">{vaccine.vaccine}</h3>
                        <div className="mt-2 relative">
                          <div className="w-24 h-24 mx-auto rounded-full border-4 border-gray-200 flex items-center justify-center">
                            <span className="text-xl font-bold">{vaccine.rate}%</span>
                          </div>
                          <div 
                            className={`absolute top-0 left-1/2 transform -translate-x-1/2 w-24 h-24 rounded-full border-4 ${vaccine.color}`}
                            style={{
                              clipPath: `polygon(50% 50%, 50% 0%, ${vaccine.rate > 25 ? (vaccine.rate > 50 ? (vaccine.rate > 75 ? '100%' : `${75 + (vaccine.rate - 75) * 1.33}%`) : `${50 + (vaccine.rate - 50) * 1.33}%`) : `${25 + (vaccine.rate - 25) * 1.33}%`} 0%, ${vaccine.rate > 25 ? (vaccine.rate > 50 ? (vaccine.rate > 75 ? '100%' : '100%') : '100%') : '50%'} 50%)`
                            }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Cost Management Tab */}
          <TabsContent value="cost" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Monthly Drug Spend */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-green-500" />
                    Monthly Drug Spend
                  </CardTitle>
                  <CardDescription>Total pharmaceutical expenditure</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600">${costData.monthlySpend.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground mt-2">Current period</p>
                  </div>
                </CardContent>
              </Card>

              {/* Generic Utilization Rate */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-blue-500" />
                    Generic Utilization
                  </CardTitle>
                  <CardDescription>Percentage of generic prescriptions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-blue-600">{costData.genericRate}%</p>
                    <p className="text-sm text-muted-foreground mt-2">Utilization rate</p>
                  </div>
                </CardContent>
              </Card>

              {/* Budget vs Actual Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-purple-500" />
                    Budget Variance
                  </CardTitle>
                  <CardDescription>Comparison of budgeted vs actual spending</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className={`text-3xl font-bold ${costData.variance >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                      ${Math.abs(costData.variance).toLocaleString()}
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                      {costData.variance >= 0 ? 'Over budget' : 'Under budget'}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Detailed Cost Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>Drug Category Spending</CardTitle>
                <CardDescription>Expenditure by therapeutic category</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2">Category</th>
                        <th className="text-right py-2">Prescriptions</th>
                        <th className="text-right py-2">Avg. Cost</th>
                        <th className="text-right py-2">Total Spend</th>
                        <th className="text-right py-2">% of Budget</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { category: "Cardiovascular", prescriptions: 124, avgCost: 85.50, total: 10602 },
                        { category: "Diabetes", prescriptions: 89, avgCost: 120.75, total: 10747 },
                        { category: "Respiratory", prescriptions: 67, avgCost: 65.25, total: 4372 },
                        { category: "Mental Health", prescriptions: 156, avgCost: 95.40, total: 14882 },
                        { category: "Pain Management", prescriptions: 203, avgCost: 45.80, total: 9301 }
                      ].map((row, index) => (
                        <tr key={index} className="border-b">
                          <td className="py-3">{row.category}</td>
                          <td className="text-right py-3">{row.prescriptions}</td>
                          <td className="text-right py-3">${row.avgCost.toFixed(2)}</td>
                          <td className="text-right py-3">${row.total.toLocaleString()}</td>
                          <td className="text-right py-3">{Math.round((row.total / costData.budget) * 100)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Compliance Reporting Tab */}
          <TabsContent value="compliance" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Regulatory Compliance Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-500" />
                    Compliance Rate
                  </CardTitle>
                  <CardDescription>Overall regulatory compliance</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-blue-600">{complianceData.complianceRate}%</p>
                    <p className="text-sm text-muted-foreground mt-2">In compliance</p>
                  </div>
                </CardContent>
              </Card>

              {/* Audit Report Generation */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-green-500" />
                    Audit Reports
                  </CardTitle>
                  <CardDescription>Generated compliance reports</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600">{complianceData.auditReports}</p>
                    <p className="text-sm text-muted-foreground mt-2">Reports generated</p>
                  </div>
                </CardContent>
              </Card>

              {/* PII Access Logs */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UsersIcon className="h-5 w-5 text-purple-500" />
                    PII Access
                  </CardTitle>
                  <CardDescription>Personal information access logs</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-purple-600">{complianceData.piiAccessLogs}</p>
                    <p className="text-sm text-muted-foreground mt-2">Access events</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Compliance Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Compliance Actions</CardTitle>
                <CardDescription>Tools for maintaining regulatory compliance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-medium">Generate Compliance Report</h3>
                      <p className="text-sm text-muted-foreground">Create detailed regulatory compliance report</p>
                    </div>
                    <Button variant="outline">Generate</Button>
                  </div>
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-medium">Export Audit Trail</h3>
                      <p className="text-sm text-muted-foreground">Download complete system activity logs</p>
                    </div>
                    <Button variant="outline">Export</Button>
                  </div>
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-medium">Privacy Impact Assessment</h3>
                      <p className="text-sm text-muted-foreground">Run data privacy compliance check</p>
                    </div>
                    <Button variant="outline">Run Assessment</Button>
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