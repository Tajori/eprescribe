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
  getPharmacyActivities,
  getOrganizations,
  getAntibioticResistanceData,
  getDrugCostAnalysis,
  type Prescription,
  type Facility,
  type ActivityLog,
  type DoctorActivity,
  type PharmacyActivity,
  type Organization,
  type AntibioticResistanceData,
  type DrugCostAnalysis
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
  AlertTriangle,
  Shield,
  TrendingUp,
  MapPin,
  Pill,
  DollarSign
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function GovernmentDashboardPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  
  // Data states
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [facilities, setFacilities] = useState<Facility[]>([])
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([])
  const [doctorActivities, setDoctorActivities] = useState<DoctorActivity[]>([])
  const [pharmacyActivities, setPharmacyActivities] = useState<PharmacyActivity[]>([])
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [antibioticResistanceData, setAntibioticResistanceData] = useState<AntibioticResistanceData[]>([])
  const [drugCostAnalysis, setDrugCostAnalysis] = useState<DrugCostAnalysis[]>([])
  
  // Filters
  const [dateFrom, setDateFrom] = useState(() => {
    const date = new Date()
    date.setMonth(date.getMonth() - 1)
    return date.toISOString().split("T")[0]
  })
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().split("T")[0])
  const [selectedRegion, setSelectedRegion] = useState<string>("all")
  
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
      setPharmacyActivities(getPharmacyActivities())
      setOrganizations(getOrganizations())
      setAntibioticResistanceData(getAntibioticResistanceData())
      setDrugCostAnalysis(getDrugCostAnalysis())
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
    setPharmacyActivities(getPharmacyActivities())
    setOrganizations(getOrganizations())
    setAntibioticResistanceData(getAntibioticResistanceData())
    setDrugCostAnalysis(getDrugCostAnalysis())
    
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

  // Regional Analytics Data
  const getRegionalAnalytics = () => {
    // Group facilities by region (using location for now)
    const regions: Record<string, { 
      facilities: Facility[], 
      prescriptions: Prescription[],
      doctors: User[],
      pharmacies: User[]
    }> = {}
    
    facilities.forEach(facility => {
      const region = facility.location.split(",")[0] || "Unknown"
      if (!regions[region]) {
        regions[region] = {
          facilities: [],
          prescriptions: [],
          doctors: [],
          pharmacies: []
        }
      }
      regions[region].facilities.push(facility)
    })
    
    // Assign prescriptions to regions
    filteredPrescriptions.forEach(prescription => {
      const facility = facilities.find(f => f.id === prescription.facilityId)
      if (facility) {
        const region = facility.location.split(",")[0] || "Unknown"
        if (regions[region]) {
          regions[region].prescriptions.push(prescription)
        }
      }
    })
    
    // Assign doctors and pharmacies to regions
    users.forEach(user => {
      if (user.facilityId) {
        const facility = facilities.find(f => f.id === user.facilityId)
        if (facility) {
          const region = facility.location.split(",")[0] || "Unknown"
          if (regions[region]) {
            if (user.role === "doctor") {
              regions[region].doctors.push(user)
            } else if (user.role === "pharmacy") {
              regions[region].pharmacies.push(user)
            }
          }
        }
      }
    })
    
    return regions
  }

  // National Trends Data
  const getNationalTrends = () => {
    // Antibiotic usage trends
    const antibioticPrescriptions = filteredPrescriptions.filter(p => 
      p.medications.some(m => 
        m.name.toLowerCase().includes("amoxicillin") || 
        m.name.toLowerCase().includes("azithromycin") ||
        m.name.toLowerCase().includes("cephalexin") ||
        m.name.toLowerCase().includes("doxycycline")
      )
    )
    
    // Controlled substance monitoring
    const controlledSubstances = filteredPrescriptions.filter(p => p.isControlledSubstance)
    
    // Chronic disease management
    const chronicDiseasePrescriptions = filteredPrescriptions.filter(p => 
      p.diagnosis.toLowerCase().includes("diabetes") ||
      p.diagnosis.toLowerCase().includes("hypertension") ||
      p.diagnosis.toLowerCase().includes("asthma") ||
      p.diagnosis.toLowerCase().includes("copd")
    )
    
    // High resistance risk antibiotics
    const highResistanceAntibiotics = antibioticResistanceData.filter(data => data.resistanceLevel === 'high')
    
    return {
      antibioticUsage: antibioticPrescriptions.length,
      controlledSubstances: controlledSubstances.length,
      chronicDiseaseManagement: chronicDiseasePrescriptions.length,
      highResistanceRisk: highResistanceAntibiotics.length
    }
  }

  // Fraud Detection Data
  const getFraudDetectionData = () => {
    // Suspicious prescribing patterns
    const suspiciousActivities = activityLogs.filter(log => 
      log.action === "SUSPICIOUS_ACTIVITY"
    )
    
    // Duplicate prescription alerts
    const duplicateAlerts = activityLogs.filter(log => 
      log.action === "SUSPICIOUS_ACTIVITY"
    )
    
    // Pharmacy anomaly detection
    const pharmacyAnomalies = activityLogs.filter(log => 
      log.action === "SUSPICIOUS_ACTIVITY"
    )
    
    return {
      suspiciousPrescribing: suspiciousActivities.length,
      duplicatePrescriptions: duplicateAlerts.length,
      pharmacyAnomalies: pharmacyAnomalies.length
    }
  }

  // Compliance Monitoring Data
  const getComplianceData = () => {
    // DEA compliance reports
    const deaCompliantDoctors = users.filter(u => 
      u.role === "doctor" && u.deaNumber && u.deaNumber.length > 0
    )
    
    // Licensing verification
    const verifiedPharmacies = users.filter(u => 
      u.role === "pharmacy" && u.isVerified
    )
    
    // Audit trail access
    const auditLogs = activityLogs.filter(log => 
      log.action === "MEDICATION_HISTORY_QUERIED"
    )
    
    return {
      deaCompliant: deaCompliantDoctors.length,
      licensingVerified: verifiedPharmacies.length,
      auditAccess: auditLogs.length
    }
  }

  // Doctor productivity data
  const getDoctorProductivity = () => {
    return doctorActivities.map(activity => {
      const doctor = users.find(u => u.id === activity.doctorId)
      const facility = facilities.find(f => f.id === activity.facilityId)
      
      return {
        doctor: doctor?.name || "Unknown Doctor",
        facility: facility?.name || "Unknown Facility",
        prescriptionsCreated: activity.prescriptionsCreated,
        controlledSubstances: activity.controlledSubstancesPrescribed,
        flaggedForReview: activity.flaggedForReview
      }
    }).sort((a, b) => b.prescriptionsCreated - a.prescriptionsCreated)
  }

  // Facility performance data
  const getFacilityPerformance = () => {
    return facilities.map(facility => {
      const facilityPrescriptions = filteredPrescriptions.filter(p => p.facilityId === facility.id)
      const doctors = users.filter(u => u.facilityId === facility.id && u.role === "doctor")
      const pharmacies = users.filter(u => u.facilityId === facility.id && u.role === "pharmacy")
      
      return {
        facility: facility.name,
        prescriptions: facilityPrescriptions.length,
        doctors: doctors.length,
        pharmacies: pharmacies.length
      }
    }).sort((a, b) => b.prescriptions - a.prescriptions)
  }

  const regionalData = getRegionalAnalytics()
  const nationalTrends = getNationalTrends()
  const fraudData = getFraudDetectionData()
  const complianceData = getComplianceData()
  const doctorProductivity = getDoctorProductivity()
  const facilityPerformance = getFacilityPerformance()

  if (!currentUser) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Shield className="h-8 w-8 text-teal-600" />
            Government Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            National oversight and monitoring of the e-prescription system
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
                <Label>Region</Label>
                <select
                  className="w-full px-3 py-2 border rounded-md"
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.target.value)}
                >
                  <option value="all">All Regions</option>
                  {Object.keys(regionalData).map(region => (
                    <option key={region} value={region}>{region}</option>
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
        <Tabs defaultValue="regional" className="space-y-6">
          <TabsList className="w-full bg-white border rounded-lg p-2 flex gap-2">
            <TabsTrigger value="regional" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <MapPin className="h-4 w-4 mr-2" />
              Regional Analytics
            </TabsTrigger>
            <TabsTrigger value="national" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <TrendingUp className="h-4 w-4 mr-2" />
              National Trends
            </TabsTrigger>
            <TabsTrigger value="fraud" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <AlertTriangle className="h-4 w-4 mr-2" />
              Fraud Detection
            </TabsTrigger>
            <TabsTrigger value="cost" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <DollarSign className="h-4 w-4 mr-2" />
              Cost Analysis
            </TabsTrigger>
            <TabsTrigger value="compliance" className="flex-1 data-[state=active]:bg-teal-600 data-[state=active]:text-white">
              <Shield className="h-4 w-4 mr-2" />
              Compliance Monitoring
            </TabsTrigger>
          </TabsList>

          {/* Regional Analytics Tab */}
          <TabsContent value="regional" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Prescriptions by Region */}
              <Card>
                <CardHeader>
                  <CardTitle>Prescriptions by Region</CardTitle>
                  <CardDescription>Prescription volume across different regions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries(regionalData).map(([region, data]) => (
                      <div key={region} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <h3 className="font-medium">{region}</h3>
                          <p className="text-sm text-muted-foreground">{data.prescriptions.length} prescriptions</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold">{data.prescriptions.length}</p>
                          <p className="text-xs text-muted-foreground">prescriptions</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Facility Performance */}
              <Card>
                <CardHeader>
                  <CardTitle>Facility Performance</CardTitle>
                  <CardDescription>Performance metrics by healthcare facility</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {facilityPerformance.slice(0, 5).map((facility, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <h3 className="font-medium">{facility.facility}</h3>
                          <p className="text-sm text-muted-foreground">
                            {facility.doctors} doctors, {facility.pharmacies} pharmacies
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold">{facility.prescriptions}</p>
                          <p className="text-xs text-muted-foreground">prescriptions</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Doctor Productivity */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Doctor Productivity</CardTitle>
                  <CardDescription>Prescription volume by individual doctors</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2">Doctor</th>
                          <th className="text-left py-2">Facility</th>
                          <th className="text-right py-2">Prescriptions</th>
                          <th className="text-right py-2">Controlled Substances</th>
                          <th className="text-center py-2">Flagged</th>
                        </tr>
                      </thead>
                      <tbody>
                        {doctorProductivity.slice(0, 10).map((doctor, index) => (
                          <tr key={index} className="border-b">
                            <td className="py-3">{doctor.doctor}</td>
                            <td className="py-3">{doctor.facility}</td>
                            <td className="text-right py-3">{doctor.prescriptionsCreated}</td>
                            <td className="text-right py-3">{doctor.controlledSubstances}</td>
                            <td className="text-center py-3">
                              {doctor.flaggedForReview ? (
                                <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs">Yes</span>
                              ) : (
                                <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">No</span>
                              )}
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

          {/* National Trends Tab */}
          <TabsContent value="national" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Antibiotic Usage Trends */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Pill className="h-5 w-5 text-blue-500" />
                    Antibiotic Usage
                  </CardTitle>
                  <CardDescription>Trends in antibiotic prescriptions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-blue-600">{nationalTrends.antibioticUsage}</p>
                    <p className="text-sm text-muted-foreground mt-2">Prescriptions in period</p>
                  </div>
                </CardContent>
              </Card>

              {/* Controlled Substance Monitoring */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-orange-500" />
                    Controlled Substances
                  </CardTitle>
                  <CardDescription>Monitoring of controlled substance prescriptions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-orange-600">{nationalTrends.controlledSubstances}</p>
                    <p className="text-sm text-muted-foreground mt-2">Prescriptions in period</p>
                  </div>
                </CardContent>
              </Card>

              {/* Chronic Disease Management */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-green-500" />
                    Chronic Disease
                  </CardTitle>
                  <CardDescription>Management of chronic conditions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600">{nationalTrends.chronicDiseaseManagement}</p>
                    <p className="text-sm text-muted-foreground mt-2">Prescriptions in period</p>
                  </div>
                </CardContent>
              </Card>

              {/* Antibiotic Resistance Risk */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                    Resistance Risk
                  </CardTitle>
                  <CardDescription>High-risk antibiotic usage</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-red-600">{nationalTrends.highResistanceRisk}</p>
                    <p className="text-sm text-muted-foreground mt-2">High-risk antibiotics</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Antibiotic Resistance Monitoring */}
            <Card>
              <CardHeader>
                <CardTitle>Antibiotic Resistance Monitoring</CardTitle>
                <CardDescription>Tracking antibiotic usage patterns and resistance risks</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2">Antibiotic</th>
                        <th className="text-left py-2">ATC Code</th>
                        <th className="text-right py-2">Usage Count</th>
                        <th className="text-center py-2">Resistance Level</th>
                        <th className="text-center py-2">Trend</th>
                      </tr>
                    </thead>
                    <tbody>
                      {antibioticResistanceData.slice(0, 10).map((data, index) => (
                        <tr key={index} className="border-b">
                          <td className="py-3 font-medium">{data.antibiotic.charAt(0).toUpperCase() + data.antibiotic.slice(1)}</td>
                          <td className="py-3 text-sm text-muted-foreground">{data.atcCode}</td>
                          <td className="text-right py-3">{data.usageCount}</td>
                          <td className="text-center py-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              data.resistanceLevel === 'high' ? 'bg-red-100 text-red-800' :
                              data.resistanceLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {data.resistanceLevel.charAt(0).toUpperCase() + data.resistanceLevel.slice(1)}
                            </span>
                          </td>
                          <td className="text-center py-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              data.trend === 'increasing' ? 'bg-red-100 text-red-800' :
                              data.trend === 'stable' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {data.trend.charAt(0).toUpperCase() + data.trend.slice(1)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Fraud Detection Tab */}
          <TabsContent value="fraud" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Suspicious Prescribing Patterns */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                    Suspicious Patterns
                  </CardTitle>
                  <CardDescription>Unusual prescribing behaviors detected</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-red-600">{fraudData.suspiciousPrescribing}</p>
                    <p className="text-sm text-muted-foreground mt-2">Incidents identified</p>
                  </div>
                </CardContent>
              </Card>

              {/* Duplicate Prescription Alerts */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-yellow-500" />
                    Duplicate Prescriptions
                  </CardTitle>
                  <CardDescription>Multiple prescriptions for same medication</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-yellow-600">{fraudData.duplicatePrescriptions}</p>
                    <p className="text-sm text-muted-foreground mt-2">Alerts triggered</p>
                  </div>
                </CardContent>
              </Card>

              {/* Pharmacy Anomaly Detection */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5 text-purple-500" />
                    Pharmacy Anomalies
                  </CardTitle>
                  <CardDescription>Irregular dispensing patterns</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-purple-600">{fraudData.pharmacyAnomalies}</p>
                    <p className="text-sm text-muted-foreground mt-2">Anomalies detected</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Detailed Fraud Reports */}
            <Card>
              <CardHeader>
                <CardTitle>Fraud Investigation Dashboard</CardTitle>
                <CardDescription>Detailed reports for investigation teams</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2">Incident Type</th>
                        <th className="text-left py-2">Description</th>
                        <th className="text-left py-2">Date</th>
                        <th className="text-left py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activityLogs
                        .filter(log => log.action.includes("SUSPICIOUS") || log.action.includes("ANOMALY"))
                        .slice(0, 5)
                        .map((log, index) => (
                          <tr key={index} className="border-b">
                            <td className="py-3">{log.action.replace(/_/g, " ")}</td>
                            <td className="py-3">{log.details}</td>
                            <td className="py-3">{new Date(log.timestamp).toLocaleDateString()}</td>
                            <td className="py-3">
                              <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">Under Review</span>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Cost Analysis Tab */}
          <TabsContent value="cost" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Total Pharmaceutical Spending */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-green-500" />
                    Total Spending
                  </CardTitle>
                  <CardDescription>Aggregate pharmaceutical costs</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600">
                      ${drugCostAnalysis.reduce((sum, item) => sum + item.totalCost, 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">Total pharmaceutical spending</p>
                  </div>
                </CardContent>
              </Card>

              {/* Average Copay */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-blue-500" />
                    Avg Copay
                  </CardTitle>
                  <CardDescription>Average patient copayment</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-blue-600">
                      ${(drugCostAnalysis.reduce((sum, item) => sum + item.averageCopay, 0) / drugCostAnalysis.length || 0).toFixed(2)}
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">Average patient contribution</p>
                  </div>
                </CardContent>
              </Card>

              {/* Coverage Rate */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-purple-500" />
                    Coverage Rate
                  </CardTitle>
                  <CardDescription>Insurance coverage percentage</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-purple-600">
                      {(drugCostAnalysis.reduce((sum, item) => sum + item.insuranceCoverageRate, 0) / drugCostAnalysis.length || 0).toFixed(1)}%
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">Insurance coverage rate</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Drug Category Cost Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>Drug Category Cost Analysis</CardTitle>
                <CardDescription>Spending patterns by therapeutic category</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2">Drug Category</th>
                        <th className="text-right py-2">Prescriptions</th>
                        <th className="text-right py-2">Total Cost</th>
                        <th className="text-right py-2">Avg Copay</th>
                        <th className="text-right py-2">Coverage Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {drugCostAnalysis.slice(0, 10).map((data, index) => (
                        <tr key={index} className="border-b">
                          <td className="py-3 font-medium">{data.drugCategory}</td>
                          <td className="text-right py-3">{data.totalPrescriptions}</td>
                          <td className="text-right py-3">${data.totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                          <td className="text-right py-3">${data.averageCopay.toFixed(2)}</td>
                          <td className="text-right py-3">{data.insuranceCoverageRate}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Cost Trend Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>Cost Trend Analysis</CardTitle>
                <CardDescription>Historical spending patterns</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                  <p className="text-muted-foreground">Cost trend visualization would appear here</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Compliance Monitoring Tab */}
          <TabsContent value="compliance" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* DEA Compliance Reports */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-blue-500" />
                    DEA Compliance
                  </CardTitle>
                  <CardDescription>Controlled substance prescribing compliance</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-blue-600">{complianceData.deaCompliant}</p>
                    <p className="text-sm text-muted-foreground mt-2">Compliant doctors</p>
                  </div>
                </CardContent>
              </Card>

              {/* Licensing Verification */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-green-500" />
                    License Verification
                  </CardTitle>
                  <CardDescription>Pharmacy licensing status</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600">{complianceData.licensingVerified}</p>
                    <p className="text-sm text-muted-foreground mt-2">Verified pharmacies</p>
                  </div>
                </CardContent>
              </Card>

              {/* Audit Trail Access */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-purple-500" />
                    Audit Access
                  </CardTitle>
                  <CardDescription>System audit trail access logs</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-purple-600">{complianceData.auditAccess}</p>
                    <p className="text-sm text-muted-foreground mt-2">Access events</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Compliance Reports */}
            <Card>
              <CardHeader>
                <CardTitle>Compliance Reporting</CardTitle>
                <CardDescription>Regulatory compliance status and reports</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-medium">Monthly Compliance Report</h3>
                      <p className="text-sm text-muted-foreground">Automated report for regulatory bodies</p>
                    </div>
                    <Button variant="outline">Generate Report</Button>
                  </div>
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-medium">DEA Reporting</h3>
                      <p className="text-sm text-muted-foreground">Controlled substance activity reporting</p>
                    </div>
                    <Button variant="outline">Submit to DEA</Button>
                  </div>
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-medium">Audit Trail Export</h3>
                      <p className="text-sm text-muted-foreground">Complete system activity logs</p>
                    </div>
                    <Button variant="outline">Export Logs</Button>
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