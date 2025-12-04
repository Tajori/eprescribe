"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { 
  getCurrentUser, 
  getPrescriptions, 
  getUsers,
  getFacilities,
  getUserById,
  type Prescription,
  type Facility,
  type User
} from "@/lib/store"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  FileText, 
  Search,
  Filter
} from "lucide-react"
import { Header } from "@/components/layout/header"
import { AdminNav } from "../components/admin-nav"

export default function GlobalPrescriptionHistoryPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  
  // Data states
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [facilities, setFacilities] = useState<Facility[]>([])
  
  // Filters
  const [dateFrom, setDateFrom] = useState(() => {
    const date = new Date()
    date.setMonth(date.getMonth() - 1)
    return date.toISOString().split("T")[0]
  })
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().split("T")[0])
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [doctorFilter, setDoctorFilter] = useState<string>("all")
  const [facilityFilter, setFacilityFilter] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")

  const dataLoadedRef = useRef(false)

  useEffect(() => {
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
    /* eslint-enable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
  }, [router])

  // Filter prescriptions
  const filteredPrescriptions = prescriptions.filter(p => {
    // Date filter
    const createdDate = new Date(p.createdAt)
    const fromDate = new Date(dateFrom)
    const toDate = new Date(dateTo)
    toDate.setHours(23, 59, 59, 999)
    
    if (createdDate < fromDate || createdDate > toDate) return false
    
    // Status filter
    if (statusFilter !== "all" && p.status !== statusFilter) return false
    
    // Doctor filter
    if (doctorFilter !== "all" && p.doctorId !== doctorFilter) return false
    
    // Facility filter
    if (facilityFilter !== "all" && p.facilityId !== facilityFilter) return false
    
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      const patient = getUserById(p.patientId)
      const patientName = patient ? patient.name.toLowerCase() : ""
      
      if (!p.id.toLowerCase().includes(query) && !patientName.includes(query)) {
        return false
      }
    }
    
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

  if (!currentUser) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <AdminNav />
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <FileText className="h-8 w-8 text-teal-600" />
              Global Prescription History
            </h1>
            <p className="text-muted-foreground mt-1">
              Complete list of all prescriptions in the system with filtering capabilities
            </p>
          </div>

          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Filters
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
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
                  <Label>Status</Label>
                  <select
                    className="w-full px-3 py-2 border rounded-md"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="dispensed">Dispensed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <Label>Doctor</Label>
                  <select
                    className="w-full px-3 py-2 border rounded-md"
                    value={doctorFilter}
                    onChange={(e) => setDoctorFilter(e.target.value)}
                  >
                    <option value="all">All Doctors</option>
                    {users
                      .filter(u => u.role === "doctor")
                      .map(doctor => (
                        <option key={doctor.id} value={doctor.id}>
                          {doctor.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <Label>Facility</Label>
                  <select
                    className="w-full px-3 py-2 border rounded-md"
                    value={facilityFilter}
                    onChange={(e) => setFacilityFilter(e.target.value)}
                  >
                    <option value="all">All Facilities</option>
                    {facilities.map(facility => (
                      <option key={facility.id} value={facility.id}>
                        {facility.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label>Search</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Prescription ID or patient name"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-end mt-4">
                <Button onClick={() => {
                  setPrescriptions(getPrescriptions())
                  setUsers(getUsers())
                  setFacilities(getFacilities())
                }} variant="outline">
                  Apply Filters
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Prescriptions Table */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Prescription List</CardTitle>
                  <CardDescription>
                    Showing {filteredPrescriptions.length} of {prescriptions.length} prescriptions
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {/* Table Header */}
                <div className="grid grid-cols-12 gap-4 px-4 py-2 text-sm font-medium text-muted-foreground border-b">
                  <div className="col-span-1">ID</div>
                  <div className="col-span-2">Created</div>
                  <div className="col-span-1">Status</div>
                  <div className="col-span-2">Doctor</div>
                  <div className="col-span-2">Patient</div>
                  <div className="col-span-2">Facility</div>
                  <div className="col-span-1">Pharmacy</div>
                  <div className="col-span-1">Diagnosis</div>
                </div>
                
                {/* Table Rows */}
                {filteredPrescriptions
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
                          {new Date(prescription.createdAt).toLocaleDateString()}
                        </div>
                        <div className="col-span-1">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(prescription.status)}`}>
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
                          {facility?.name || "Unknown"}
                        </div>
                        <div className="col-span-1 text-sm">
                          {pharmacy ? pharmacy.name.substring(0, 10) + (pharmacy.name.length > 10 ? "..." : "") : "—"}
                        </div>
                        <div className="col-span-1 text-sm">
                          {prescription.diagnosis.substring(0, 15) + (prescription.diagnosis.length > 15 ? "..." : "")}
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
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}