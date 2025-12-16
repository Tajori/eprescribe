"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { 
  getCurrentUser, 
  updateUser,
  deleteUser,
  type User,
  type Facility
} from "@/lib/store"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  Users, 
  Plus,
  Edit,
  Trash2,
  Save,
  X
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Header } from "@/components/layout/header"
import { AdminNav } from "../components/admin-nav"

export default function UserManagementPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  
  // Data states
  const [users, setUsers] = useState<User[]>([])
  const [facilities, setFacilities] = useState<Facility[]>([])
  
  // Form states
  const [isAddingUser, setIsAddingUser] = useState(false)
  const [editingUserId, setEditingUserId] = useState<string | null>(null)
  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "patient" as "patient" | "doctor" | "pharmacy" | "admin" | "facility",
    facilityId: ""
  })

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
    // Load users and facilities from server (Mongo)
    ;(async () => {
      try {
        const [usersRes, facilitiesRes] = await Promise.all([
          fetch('/api/users', { cache: 'no-store' }),
          fetch('/api/facilities', { cache: 'no-store' })
        ])
        const usersData = await usersRes.json()
        const facilitiesData = await facilitiesRes.json()
        if (usersRes.ok) {
          setUsers(usersData.users || [])
        } else {
          toast({ variant: 'destructive', title: 'Error', description: usersData.error || 'Failed to load users' })
        }
        if (facilitiesRes.ok) {
          setFacilities(facilitiesData.facilities || [])
        } else {
          toast({ variant: 'destructive', title: 'Error', description: facilitiesData.error || 'Failed to load facilities' })
        }
      } catch (e) {
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to load users/facilities' })
      }
    })()
    /* eslint-enable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
  }, [router])

  // Handle form submission for adding a user
  const handleAddUser = async () => {
    if (!userForm.name || !userForm.email || !userForm.password) {
      toast({ variant: "destructive", title: "Error", description: "All fields are required" })
      return
    }

    const userData = {
      name: userForm.name,
      email: userForm.email,
      password: userForm.password,
      role: userForm.role,
      facilityId: userForm.facilityId || undefined
    }

    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      })
      const data = await res.json()
      if (!res.ok) {
        toast({ variant: 'destructive', title: 'Error', description: data.error || 'Failed to create user' })
        return
      }
      toast({ title: 'Success', description: 'User created successfully' })
      setIsAddingUser(false)
      resetForm()
      // Refresh users from server
      const refresh = await fetch('/api/users', { cache: 'no-store' })
      const refreshData = await refresh.json()
      if (refresh.ok) setUsers(refreshData.users || [])
    } catch (e) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to create user' })
    }
  }

  // Handle form submission for editing a user
  const handleEditUser = (userId: string) => {
    const user = users.find(u => u.id === userId)
    if (!user) return

    const updates: Partial<User> = {
      name: userForm.name,
      email: userForm.email,
      role: userForm.role,
      facilityId: userForm.facilityId || undefined
    }
    
    if (userForm.password) {
      updates.password = userForm.password
    }

    updateUser(userId, updates)
    toast({ title: "Success", description: "User updated successfully" })
    setEditingUserId(null)
    resetForm()
    setUsers(getUsers())
    setFacilities(getFacilities())
  }

  // Delete a user
  const handleDeleteUser = (userId: string) => {
    if (confirm("Are you sure you want to delete this user?")) {
      deleteUser(userId)
      toast({ title: "Success", description: "User deleted successfully" })
      setUsers(getUsers())
      setFacilities(getFacilities())
    }
  }

  // Reset form
  const resetForm = () => {
    setUserForm({
      name: "",
      email: "",
      password: "",
      role: "patient",
      facilityId: ""
    })
  }

  // Start editing a user
  const startEditingUser = (user: User) => {
    setEditingUserId(user.id)
    setUserForm({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
      facilityId: user.facilityId || ""
    })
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
              <Users className="h-8 w-8 text-teal-600" />
              User Management
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage all users in the system - create, edit, and delete accounts
            </p>
          </div>

          {/* Add User Form */}
          {isAddingUser && (
            <Card>
              <CardHeader>
                <CardTitle>Add New User</CardTitle>
                <CardDescription>Create a new user account</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={userForm.name}
                      onChange={(e) => setUserForm({...userForm, name: e.target.value})}
                      placeholder="Enter full name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={userForm.email}
                      onChange={(e) => setUserForm({...userForm, email: e.target.value})}
                      placeholder="Enter email address"
                    />
                  </div>
                  <div>
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      value={userForm.password}
                      onChange={(e) => setUserForm({...userForm, password: e.target.value})}
                      placeholder="Enter password"
                    />
                  </div>
                  <div>
                    <Label htmlFor="role">Role</Label>
                    <select
                      id="role"
                      className="w-full px-3 py-2 border rounded-md"
                      value={userForm.role}
                      onChange={(e) => setUserForm({...userForm, role: e.target.value as "patient" | "doctor" | "pharmacy" | "admin" | "facility"})}
                    >
                      <option value="patient">Patient</option>
                      <option value="doctor">Doctor</option>
                      <option value="facility">Facility</option>
                      <option value="pharmacy">Pharmacy</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  {(userForm.role === "doctor" || userForm.role === "pharmacy" || userForm.role === "facility") && (
                    <div>
                      <Label htmlFor="facility">Facility</Label>
                      <select
                        id="facility"
                        className="w-full px-3 py-2 border rounded-md"
                        value={userForm.facilityId}
                        onChange={(e) => setUserForm({...userForm, facilityId: e.target.value})}
                      >
                        <option value="">Select Facility</option>
                        {facilities.map(facility => (
                          <option key={facility.id} value={facility.id}>
                            {facility.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
                <div className="flex justify-end gap-2 mt-4">
                  <Button variant="outline" onClick={() => {
                    setIsAddingUser(false)
                    resetForm()
                  }}>
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                  <Button onClick={handleAddUser}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add User
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Edit User Form */}
          {editingUserId && (
            <Card>
              <CardHeader>
                <CardTitle>Edit User</CardTitle>
                <CardDescription>Update user information</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-name">Full Name</Label>
                    <Input
                      id="edit-name"
                      value={userForm.name}
                      onChange={(e) => setUserForm({...userForm, name: e.target.value})}
                      placeholder="Enter full name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-email">Email</Label>
                    <Input
                      id="edit-email"
                      type="email"
                      value={userForm.email}
                      onChange={(e) => setUserForm({...userForm, email: e.target.value})}
                      placeholder="Enter email address"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-password">New Password (optional)</Label>
                    <Input
                      id="edit-password"
                      type="password"
                      value={userForm.password}
                      onChange={(e) => setUserForm({...userForm, password: e.target.value})}
                      placeholder="Leave blank to keep current password"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-role">Role</Label>
                    <select
                      id="edit-role"
                      className="w-full px-3 py-2 border rounded-md"
                      value={userForm.role}
                      onChange={(e) => setUserForm({...userForm, role: e.target.value as "patient" | "doctor" | "pharmacy" | "admin" | "facility"})}
                    >
                      <option value="patient">Patient</option>
                      <option value="doctor">Doctor</option>
                      <option value="facility">Facility</option>
                      <option value="pharmacy">Pharmacy</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  {(userForm.role === "doctor" || userForm.role === "pharmacy" || userForm.role === "facility") && (
                    <div>
                      <Label htmlFor="edit-facility">Facility</Label>
                      <select
                        id="edit-facility"
                        className="w-full px-3 py-2 border rounded-md"
                        value={userForm.facilityId}
                        onChange={(e) => setUserForm({...userForm, facilityId: e.target.value})}
                      >
                        <option value="">Select Facility</option>
                        {facilities.map(facility => (
                          <option key={facility.id} value={facility.id}>
                            {facility.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
                <div className="flex justify-end gap-2 mt-4">
                  <Button variant="outline" onClick={() => {
                    setEditingUserId(null)
                    resetForm()
                  }}>
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                  <Button onClick={() => handleEditUser(editingUserId)}>
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Users List */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>User List</CardTitle>
                  <CardDescription>
                    Manage all users in the system
                  </CardDescription>
                </div>
                <Button onClick={() => {
                  setIsAddingUser(true)
                  resetForm()
                }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add User
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {/* Table Header */}
                <div className="grid grid-cols-12 gap-4 px-4 py-2 text-sm font-medium text-muted-foreground border-b">
                  <div className="col-span-3">Name</div>
                  <div className="col-span-3">Email</div>
                  <div className="col-span-2">Role</div>
                  <div className="col-span-2">Facility</div>
                  <div className="col-span-2">Actions</div>
                </div>
                
                {/* Table Rows */}
                {users.map((user) => {
                  const facility = facilities.find(f => f.id === user.facilityId)
                  
                  return (
                    <div 
                      key={user.id} 
                      className="grid grid-cols-12 gap-4 px-4 py-3 border rounded-lg hover:bg-accent transition-colors"
                    >
                      <div className="col-span-3">
                        <div className="font-medium">{user.name}</div>
                      </div>
                      <div className="col-span-3 text-muted-foreground">
                        {user.email}
                      </div>
                      <div className="col-span-2">
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-teal-100 text-teal-800">
                          {user.role}
                        </span>
                      </div>
                      <div className="col-span-2">
                        {facility ? facility.name : "—"}
                      </div>
                      <div className="col-span-2 flex gap-2">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => startEditingUser(user)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="text-red-600 hover:text-red-700"
                          onClick={() => handleDeleteUser(user.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
                
                {users.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    No users found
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