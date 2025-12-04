"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { 
  getCurrentUser, 
  getActivityLogs, 
  type ActivityLog,
  type User
} from "@/lib/store"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  History, 
  Search,
  Filter
} from "lucide-react"
import { Header } from "@/components/layout/header"
import { AdminNav } from "../components/admin-nav"

export default function GlobalActivityLogPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  
  // Data states
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([])
  
  // Filters
  const [dateFrom, setDateFrom] = useState(() => {
    const date = new Date()
    date.setMonth(date.getMonth() - 1)
    return date.toISOString().split("T")[0]
  })
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().split("T")[0])
  const [roleFilter, setRoleFilter] = useState<string>("all")
  const [actionFilter, setActionFilter] = useState<string>("all")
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
    setActivityLogs(getActivityLogs())
    /* eslint-enable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
  }, [router])

  // Get unique action types
  const actionTypes = [...new Set(activityLogs.map(log => log.action))]

  // Filter activity logs
  const filteredLogs = activityLogs.filter(log => {
    // Date filter
    const logDate = new Date(log.timestamp)
    const fromDate = new Date(dateFrom)
    const toDate = new Date(dateTo)
    toDate.setHours(23, 59, 59, 999)
    
    if (logDate < fromDate || logDate > toDate) return false
    
    // Role filter
    if (roleFilter !== "all" && log.userRole !== roleFilter) return false
    
    // Action filter
    if (actionFilter !== "all" && log.action !== actionFilter) return false
    
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      if (!log.userName.toLowerCase().includes(query) && 
          !log.details.toLowerCase().includes(query)) {
        return false
      }
    }
    
    return true
  })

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
              <History className="h-8 w-8 text-teal-600" />
              Global Activity Log
            </h1>
            <p className="text-muted-foreground mt-1">
              Complete audit trail of all system activities with filtering capabilities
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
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
                  <Label>Role</Label>
                  <select
                    className="w-full px-3 py-2 border rounded-md"
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                  >
                    <option value="all">All Roles</option>
                    <option value="patient">Patient</option>
                    <option value="doctor">Doctor</option>
                    <option value="pharmacy">Pharmacy</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <Label>Action Type</Label>
                  <select
                    className="w-full px-3 py-2 border rounded-md"
                    value={actionFilter}
                    onChange={(e) => setActionFilter(e.target.value)}
                  >
                    <option value="all">All Actions</option>
                    {actionTypes.map(action => (
                      <option key={action} value={action}>
                        {action.replace(/_/g, " ")}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label>Search</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="User name or details"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-end mt-4">
                <Button onClick={() => {
                  setActivityLogs(getActivityLogs())
                }} variant="outline">
                  Apply Filters
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Activity Log Table */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Activity Log Entries</CardTitle>
                  <CardDescription>
                    Showing {filteredLogs.length} of {activityLogs.length} log entries
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {/* Table Header */}
                <div className="grid grid-cols-12 gap-4 px-4 py-2 text-sm font-medium text-muted-foreground border-b">
                  <div className="col-span-2">Timestamp</div>
                  <div className="col-span-2">User</div>
                  <div className="col-span-1">Role</div>
                  <div className="col-span-2">Action</div>
                  <div className="col-span-2">Facility</div>
                  <div className="col-span-1">Prescription</div>
                  <div className="col-span-2">Details</div>
                </div>
                
                {/* Table Rows */}
                {filteredLogs
                  .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                  .map((log) => {
                    const facility = log.facilityId ? "Facility " + log.facilityId.substring(0, 8) : "N/A"
                    
                    return (
                      <div 
                        key={log.id} 
                        className="grid grid-cols-12 gap-4 px-4 py-3 border rounded-lg hover:bg-accent transition-colors"
                      >
                        <div className="col-span-2 text-sm">
                          {new Date(log.timestamp).toLocaleString()}
                        </div>
                        <div className="col-span-2 text-sm font-medium">
                          {log.userName}
                        </div>
                        <div className="col-span-1">
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-teal-100 text-teal-800">
                            {log.userRole}
                          </span>
                        </div>
                        <div className="col-span-2 text-sm">
                          {log.action.replace(/_/g, " ")}
                        </div>
                        <div className="col-span-2 text-sm">
                          {facility}
                        </div>
                        <div className="col-span-1 text-sm font-mono text-muted-foreground">
                          {log.prescriptionId ? log.prescriptionId.split("-")[1] : "—"}
                        </div>
                        <div className="col-span-2 text-sm">
                          {log.details.substring(0, 30) + (log.details.length > 30 ? "..." : "")}
                        </div>
                      </div>
                    )
                  })}
                
                {filteredLogs.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    No activity logs match your filters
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