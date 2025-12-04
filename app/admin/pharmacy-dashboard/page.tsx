"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { 
  getCurrentUser, 
  getPrescriptions, 
  getUsers,
  getFacilities,
  getActivityLogs,
  getPharmacyActivities,
  type Prescription,
  type Facility,
  type ActivityLog,
  type PharmacyActivity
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
  AlertTriangle
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function PharmacyDashboardPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  
  // Data states
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [facilities, setFacilities] = useState<Facility[]>([])
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([])
  const [pharmacyActivities, setPharmacyActivities] = useState<PharmacyActivity[]>([])
  
  // Filters
  const [dateFrom, setDateFrom] = useState(() => {
    const date = new Date()
    date.setMonth(date.getMonth() - 1)
    return date.toISOString().split("T")[0]
  })
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().split("T")[0])
  const [selectedPharmacy, setSelectedPharmacy] = useState<string>("all")
  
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
      setPharmacyActivities(getPharmacyActivities())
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
    setPharmacyActivities(getPharmacyActivities())
    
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

  // Dispensing Operations Data
  const getDispensingOperations = () => {
    // Get dispensed prescriptions
    const dispensedPrescriptions = filteredPrescriptions.filter(p => p.status === "dispensed")
    
    // Daily prescription volume (simulate daily counts)
    const dailyVolumes = []
    const startDate = new Date(dateFrom)
    const endDate = new Date(dateTo)
    
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dayPrescriptions = dispensedPrescriptions.filter(p => {
        const dispensedDate = new Date(p.dispensedAt || p.updatedAt)
        return dispensedDate.toDateString() === d.toDateString()
      })
      dailyVolumes.push({
        date: new Date(d),
        volume: dayPrescriptions.length
      })
    }
    
    // Average wait times (simulated)
    const avgWaitTime = Math.floor(Math.random() * 20) + 10 // 10-30 minutes
    
    // Controlled substance tracking
    const controlledSubstances = dispensedPrescriptions.filter(p => p.isControlledSubstance).length
    
    return {
      totalVolume: dispensedPrescriptions.length,
      dailyVolumes,
      avgWaitTime,
      controlledSubstances
    }
  }

  // Inventory Management Data
  const getInventoryManagement = () => {
    // Stock level monitoring (simulated)
    const stockItems = [
      { drug: "Amoxicillin 500mg", current: 120, min: 50, status: "adequate" },
      { drug: "Lisinopril 10mg", current: 30, min: 50, status: "low" },
      { drug: "Metformin 500mg", current: 200, min: 100, status: "adequate" },
      { drug: "Atorvastatin 20mg", current: 75, min: 75, status: "minimum" },
      { drug: "Albuterol Inhaler", current: 25, min: 30, status: "low" }
    ]
    
    // Reorder alerts
    const reorderAlerts = stockItems.filter(item => item.current <= item.min).length
    
    // Expiration tracking (simulated)
    const expiringSoon = Math.floor(Math.random() * 5) + 2 // 2-7 items
    
    return {
      stockItems,
      reorderAlerts,
      expiringSoon,
      totalItems: stockItems.length
    }
  }

  // Financial Performance Data
  const getFinancialPerformance = () => {
    // Revenue analysis (simulated)
    const dispensedPrescriptions = filteredPrescriptions.filter(p => p.status === "dispensed")
    const revenue = dispensedPrescriptions.reduce((total, prescription) => {
      // Simulate revenue calculation
      return total + (prescription.medications.length * Math.floor(Math.random() * 150) + 50)
    }, 0)
    
    // Insurance claim processing
    const claimsProcessed = Math.floor(dispensedPrescriptions.length * 0.85) // 85% claim rate
    const claimsRejected = dispensedPrescriptions.length - claimsProcessed
    const claimSuccessRate = dispensedPrescriptions.length > 0 
      ? Math.round((claimsProcessed / dispensedPrescriptions.length) * 100)
      : 0
    
    // Margin analysis (simulated)
    const costOfGoods = revenue * 0.65 // 65% COGS
    const grossProfit = revenue - costOfGoods
    const grossMargin = revenue > 0 ? Math.round((grossProfit / revenue) * 100) : 0
    
    return {
      revenue,
      claimsProcessed,
      claimsRejected,
      claimSuccessRate,
      grossProfit,
      grossMargin
    }
  }

  const dispensingData = getDispensingOperations()
  const inventoryData = getInventoryManagement()
  const financialData = getFinancialPerformance()

  if (!currentUser) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Package className="h-8 w-8 text-teal-600" />
            Pharmacy Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Dispensing operations, inventory management, and financial performance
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
                <Label>Pharmacy</Label>
                <select
                  className="w-full px-3 py-2 border rounded-md"
                  value={selectedPharmacy}
                  onChange={(e) => setSelectedPharmacy(e.target.value)}
                >
                  <option value="all">All Pharmacies</option>
                  {users.filter(u => u.role === "pharmacy").map(pharmacy => (
                    <option key={pharmacy.id} value={pharmacy.id}>{pharmacy.name}</option>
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
        <Tabs defaultValue="operations" className="space-y-6">
          <TabsList className="w-full bg-white border rounded-lg p-2 flex gap-2">
            <TabsTrigger value="operations" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <Package className="h-4 w-4 mr-2" />
              Dispensing Operations
            </TabsTrigger>
            <TabsTrigger value="inventory" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <Building2 className="h-4 w-4 mr-2" />
              Inventory Management
            </TabsTrigger>
            <TabsTrigger value="financial" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <DollarSign className="h-4 w-4 mr-2" />
              Financial Performance
            </TabsTrigger>
          </TabsList>

          {/* Dispensing Operations Tab */}
          <TabsContent value="operations" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Daily Prescription Volume */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5 text-blue-500" />
                    Daily Prescription Volume
                  </CardTitle>
                  <CardDescription>Number of prescriptions dispensed per day</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-blue-600">{dispensingData.totalVolume}</p>
                    <p className="text-sm text-muted-foreground mt-2">Total prescriptions</p>
                  </div>
                </CardContent>
              </Card>

              {/* Average Wait Times */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-green-500" />
                    Average Wait Time
                  </CardTitle>
                  <CardDescription>Average time from prescription receipt to dispensing</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600">{dispensingData.avgWaitTime} min</p>
                    <p className="text-sm text-muted-foreground mt-2">Average wait time</p>
                  </div>
                </CardContent>
              </Card>

              {/* Controlled Substance Tracking */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-orange-500" />
                    Controlled Substances
                  </CardTitle>
                  <CardDescription>Tracking of controlled substance dispensing</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-orange-600">{dispensingData.controlledSubstances}</p>
                    <p className="text-sm text-muted-foreground mt-2">Dispensed in period</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Daily Volume Chart (Placeholder) */}
            <Card>
              <CardHeader>
                <CardTitle>Daily Dispensing Volume</CardTitle>
                <CardDescription>Trend of prescription volume over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                  <p className="text-muted-foreground">Volume trend visualization would appear here</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Inventory Management Tab */}
          <TabsContent value="inventory" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Stock Level Monitoring */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-purple-500" />
                    Stock Items
                  </CardTitle>
                  <CardDescription>Total inventory items managed</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-purple-600">{inventoryData.totalItems}</p>
                    <p className="text-sm text-muted-foreground mt-2">Inventory items</p>
                  </div>
                </CardContent>
              </Card>

              {/* Reorder Alerts */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                    Reorder Alerts
                  </CardTitle>
                  <CardDescription>Items needing immediate reorder</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-red-600">{inventoryData.reorderAlerts}</p>
                    <p className="text-sm text-muted-foreground mt-2">Items to reorder</p>
                  </div>
                </CardContent>
              </Card>

              {/* Expiration Tracking */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-yellow-500" />
                    Expiring Soon
                  </CardTitle>
                  <CardDescription>Items approaching expiration date</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-yellow-600">{inventoryData.expiringSoon}</p>
                    <p className="text-sm text-muted-foreground mt-2">Items expiring soon</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Detailed Inventory List */}
            <Card>
              <CardHeader>
                <CardTitle>Inventory Status</CardTitle>
                <CardDescription>Current stock levels and reorder status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2">Medication</th>
                        <th className="text-right py-2">Current Stock</th>
                        <th className="text-right py-2">Minimum Level</th>
                        <th className="text-right py-2">Status</th>
                        <th className="text-right py-2">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inventoryData.stockItems.map((item, index) => (
                        <tr key={index} className="border-b">
                          <td className="py-3 font-medium">{item.drug}</td>
                          <td className="text-right py-3">{item.current}</td>
                          <td className="text-right py-3">{item.min}</td>
                          <td className="text-right py-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              item.status === "adequate" ? 'bg-green-100 text-green-800' :
                              item.status === "minimum" ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                            </span>
                          </td>
                          <td className="text-right py-3">
                            {item.current <= item.min && (
                              <Button size="sm" variant="outline">Reorder</Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Financial Performance Tab */}
          <TabsContent value="financial" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Revenue Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-green-500" />
                    Revenue
                  </CardTitle>
                  <CardDescription>Total revenue generated</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">${financialData.revenue.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground mt-2">Period revenue</p>
                  </div>
                </CardContent>
              </Card>

              {/* Insurance Claim Processing */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-500" />
                    Claims Processed
                  </CardTitle>
                  <CardDescription>Insurance claims handled</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">{financialData.claimsProcessed}</p>
                    <p className="text-sm text-muted-foreground mt-2">Claims processed</p>
                  </div>
                </CardContent>
              </Card>

              {/* Rejected Claims */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                    Rejected Claims
                  </CardTitle>
                  <CardDescription>Claims denied by insurers</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-red-600">{financialData.claimsRejected}</p>
                    <p className="text-sm text-muted-foreground mt-2">Claims rejected</p>
                  </div>
                </CardContent>
              </Card>

              {/* Margin Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-purple-500" />
                    Gross Margin
                  </CardTitle>
                  <CardDescription>Profitability percentage</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-purple-600">{financialData.grossMargin}%</p>
                    <p className="text-sm text-muted-foreground mt-2">Gross margin</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Detailed Financial Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>Financial Performance Summary</CardTitle>
                <CardDescription>Detailed breakdown of financial metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium mb-2">Revenue Streams</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Prescription Sales</span>
                        <span>${Math.round(financialData.revenue * 0.85).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Consultation Fees</span>
                        <span>${Math.round(financialData.revenue * 0.10).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Other Services</span>
                        <span>${Math.round(financialData.revenue * 0.05).toLocaleString()}</span>
                      </div>
                      <div className="border-t pt-2 flex justify-between font-medium">
                        <span>Total</span>
                        <span>${financialData.revenue.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium mb-2">Cost Analysis</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Cost of Goods</span>
                        <span>${Math.round(financialData.revenue * 0.65).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Operating Expenses</span>
                        <span>${Math.round(financialData.revenue * 0.20).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Other Costs</span>
                        <span>${Math.round(financialData.revenue * 0.05).toLocaleString()}</span>
                      </div>
                      <div className="border-t pt-2 flex justify-between font-medium">
                        <span>Total Costs</span>
                        <span>${Math.round(financialData.revenue * 0.90).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium mb-2">Profitability</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Gross Profit</span>
                        <span>${financialData.grossProfit.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Net Profit (est.)</span>
                        <span>${Math.round(financialData.grossProfit * 0.75).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Gross Margin</span>
                        <span>{financialData.grossMargin}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Net Margin (est.)</span>
                        <span>{Math.round(financialData.grossMargin * 0.75)}%</span>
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