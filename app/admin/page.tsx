"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  getCurrentUser,
  getUsers,
  getPrescriptions,
  getFacilities,
  getActivityLogs,
  type User,
  type Facility,
  type ActivityLog,
  type Prescription,
} from "@/lib/store"
import { useLanguage } from "@/lib/i18n"
import { Header } from "@/components/layout/header"
import { Users, FileText, Building2, History, Shield, Package, Stethoscope } from 'lucide-react'
import { AdminNav } from "./components/admin-nav"
import Link from "next/link"

export default function AdminPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const [currentUser, setCurrentUser] = useState(getCurrentUser())
  
  // Data states
  const [users, setUsers] = useState<User[]>([])
  const [facilities, setFacilities] = useState<Facility[]>([])
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([])
  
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
    setUsers(getUsers())
    setFacilities(getFacilities())
    setPrescriptions(getPrescriptions())
    setActivityLogs(getActivityLogs())
    /* eslint-enable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
  }, [router])

  if (!currentUser) return null

  // Statistics
  const stats = {
    totalUsers: users.length,
    patients: users.filter(u => u.role === "patient").length,
    doctors: users.filter(u => u.role === "doctor").length,
    pharmacies: users.filter(u => u.role === "pharmacy").length,
    totalPrescriptions: prescriptions.length,
    pendingPrescriptions: prescriptions.filter(p => p.status === "pending").length,
    dispensedPrescriptions: prescriptions.filter(p => p.status === "dispensed").length,
    totalFacilities: facilities.length,
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-b from-teal-50 to-white">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">{t("admin.welcome")}</h1>
            <p className="text-muted-foreground">Comprehensive Admin Control Panel</p>
          </div>
          
          <AdminNav />
          
          {/* Quick Links Section */}
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Quick Access</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card compact className="hover:shadow-lg transition-shadow">
                <Link href="/admin/prescriptions">
                  <CardHeader>
                    <FileText className="h-8 w-8 text-teal-600 mb-2" />
                    <CardTitle>Prescription History</CardTitle>
                    <CardDescription>View all prescriptions in the system</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{stats.totalPrescriptions}</p>
                    <p className="text-sm text-muted-foreground">Total prescriptions</p>
                  </CardContent>
                </Link>
              </Card>
              
              <Card compact className="hover:shadow-lg transition-shadow">
                <Link href="/admin/activity-log">
                  <CardHeader>
                    <History className="h-8 w-8 text-teal-600 mb-2" />
                    <CardTitle>Activity Log</CardTitle>
                    <CardDescription>System audit trail and logs</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{activityLogs.length}</p>
                    <p className="text-sm text-muted-foreground">Log entries</p>
                  </CardContent>
                </Link>
              </Card>
              
              <Card compact className="hover:shadow-lg transition-shadow">
                <Link href="/admin/users">
                  <CardHeader>
                    <Users className="h-8 w-8 text-teal-600 mb-2" />
                    <CardTitle>User Management</CardTitle>
                    <CardDescription>Manage all system users</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{stats.totalUsers}</p>
                    <p className="text-sm text-muted-foreground">Total users</p>
                  </CardContent>
                </Link>
              </Card>
              
              <Card compact className="hover:shadow-lg transition-shadow">
                <Link href="/admin/facilities">
                  <CardHeader>
                    <Building2 className="h-8 w-8 text-teal-600 mb-2" />
                    <CardTitle>Facility Management</CardTitle>
                    <CardDescription>Manage healthcare facilities</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{stats.totalFacilities}</p>
                    <p className="text-sm text-muted-foreground">Total facilities</p>
                  </CardContent>
                </Link>
              </Card>
              
              <Card compact className="hover:shadow-lg transition-shadow">
                <Link href="/admin/government-dashboard">
                  <CardHeader>
                    <Shield className="h-8 w-8 text-teal-600 mb-2" />
                    <CardTitle>Government Dashboard</CardTitle>
                    <CardDescription>National oversight and monitoring</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">Regulatory compliance</p>
                  </CardContent>
                </Link>
              </Card>
              
              <Card compact className="hover:shadow-lg transition-shadow">
                <Link href="/admin/organization-dashboard">
                  <CardHeader>
                    <Building2 className="h-8 w-8 text-teal-600 mb-2" />
                    <CardTitle>Organization Dashboard</CardTitle>
                    <CardDescription>Employer/insurer analytics</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">Cost management</p>
                  </CardContent>
                </Link>
              </Card>
              
              <Card compact className="hover:shadow-lg transition-shadow">
                <Link href="/admin/hospital-dashboard">
                  <CardHeader>
                    <Building2 className="h-8 w-8 text-teal-600 mb-2" />
                    <CardTitle>Hospital Dashboard</CardTitle>
                    <CardDescription>Department performance</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">Physician analytics</p>
                  </CardContent>
                </Link>
              </Card>
              
              <Card compact className="hover:shadow-lg transition-shadow">
                <Link href="/admin/pharmacy-dashboard">
                  <CardHeader>
                    <Package className="h-8 w-8 text-teal-600 mb-2" />
                    <CardTitle>Pharmacy Dashboard</CardTitle>
                    <CardDescription>Dispensing operations</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">Inventory management</p>
                  </CardContent>
                </Link>
              </Card>
              
              <Card compact className="hover:shadow-lg transition-shadow">
                <Link href="/admin/doctor-dashboard">
                  <CardHeader>
                    <Stethoscope className="h-8 w-8 text-teal-600 mb-2" />
                    <CardTitle>Doctor Dashboard</CardTitle>
                    <CardDescription>Clinical workflow</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">Performance insights</p>
                  </CardContent>
                </Link>
              </Card>
              
              <Card compact className="hover:shadow-lg transition-shadow">
                <Link href="/admin/patient-dashboard">
                  <CardHeader>
                    <Users className="h-8 w-8 text-teal-600 mb-2" />
                    <CardTitle>Patient Dashboard</CardTitle>
                    <CardDescription>Health records</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">Wellness resources</p>
                  </CardContent>
                </Link>
              </Card>
            </div>
          </div>
          
          {/* System Overview */}
          <Card>
            <CardHeader>
              <CardTitle>System Overview</CardTitle>
              <CardDescription>Current system statistics and metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-teal-50 rounded-lg">
                  <p className="text-2xl font-bold">{stats.patients}</p>
                  <p className="text-sm text-muted-foreground">Patients</p>
                </div>
                <div className="text-center p-4 bg-teal-50 rounded-lg">
                  <p className="text-2xl font-bold">{stats.doctors}</p>
                  <p className="text-sm text-muted-foreground">Doctors</p>
                </div>
                <div className="text-center p-4 bg-teal-50 rounded-lg">
                  <p className="text-2xl font-bold">{stats.pharmacies}</p>
                  <p className="text-sm text-muted-foreground">Pharmacies</p>
                </div>
                <div className="text-center p-4 bg-teal-50 rounded-lg">
                  <p className="text-2xl font-bold">{stats.pendingPrescriptions}</p>
                  <p className="text-sm text-muted-foreground">Pending Prescriptions</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
