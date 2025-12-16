"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { 
  getCurrentUser, 
  updateFacility,
  deleteFacility,
  type Facility
} from "@/lib/store"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  Building2, 
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  ShieldCheck
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Header } from "@/components/layout/header"
import { AdminNav } from "../components/admin-nav"

export default function FacilityManagementPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [currentUser, setCurrentUser] = useState<{role: string} | null>(null)
  
  // Data states
  const [facilities, setFacilities] = useState<Facility[]>([])
  
  // Form states
  const [isAddingFacility, setIsAddingFacility] = useState(false)
  const [editingFacilityId, setEditingFacilityId] = useState<string | null>(null)
  const [facilityForm, setFacilityForm] = useState({
    name: "",
    location: "",
    licenseNumber: "",
    isVerified: false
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
    ;(async () => {
      try {
        const res = await fetch('/api/facilities', { cache: 'no-store' })
        const data = await res.json()
        if (res.ok) {
          setFacilities(data.facilities || [])
        } else {
          toast({ variant: 'destructive', title: 'Error', description: data.error || 'Failed to load facilities' })
        }
      } catch (e) {
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to load facilities' })
      }
    })()
    /* eslint-enable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
  }, [router])

  // Handle form submission for adding a facility
  const handleAddFacility = () => {
    if (!facilityForm.name || !facilityForm.location) {
      toast({ variant: "destructive", title: "Error", description: "All fields are required" })
      return
    }

    // auto-generate a facility code (kept internal, not shown in UI)
    const generatedCode = `FAC-${facilityForm.name.replace(/\s+/g, "-").toUpperCase().slice(0, 10)}-${Date.now()}`

    // Create new facility object
    const newFacility: Facility = {
      id: `facility-${Date.now()}`,
      name: facilityForm.name,
      code: generatedCode,
      location: facilityForm.location,
      licenseNumber: facilityForm.licenseNumber || undefined,
      isVerified: facilityForm.isVerified
    };

    ;(async () => {
      try {
        const res = await fetch('/api/facilities', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: facilityForm.name,
            location: facilityForm.location,
            licenseNumber: facilityForm.licenseNumber,
            isVerified: facilityForm.isVerified
          })
        })
        const data = await res.json()
        if (!res.ok) {
          toast({ variant: 'destructive', title: 'Error', description: data.error || 'Failed to create facility' })
          return
        }
        toast({ title: 'Success', description: 'Facility created successfully' })
        // Refresh list
        const refresh = await fetch('/api/facilities', { cache: 'no-store' })
        const refreshData = await refresh.json()
        if (refresh.ok) setFacilities(refreshData.facilities || [])
        setIsAddingFacility(false)
        resetForm()
      } catch (e) {
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to create facility' })
      }
    })()
  }

  // Handle form submission for editing a facility
  const handleEditFacility = (facilityId: string) => {
    updateFacility(facilityId, facilityForm)
    toast({ title: "Success", description: "Facility updated successfully" })
    setEditingFacilityId(null)
    resetForm()
  }

  // Delete a facility
  const handleDeleteFacility = (facilityId: string) => {
    if (confirm("Are you sure you want to delete this facility? This action cannot be undone.")) {
      deleteFacility(facilityId)
      toast({ title: "Success", description: "Facility deleted successfully" })
      setFacilities(getFacilities())
    }
  }

  // Reset form
  const resetForm = () => {
    setFacilityForm({
      name: "",
      location: "",
      licenseNumber: "",
      isVerified: false
    })
  }

  // Start editing a facility
  const startEditingFacility = (facility: Facility) => {
    setEditingFacilityId(facility.id)
    setFacilityForm({
      name: facility.name,
      location: facility.location,
      licenseNumber: facility.licenseNumber || "",
      isVerified: facility.isVerified || false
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
              <Building2 className="h-8 w-8 text-teal-600" />
              Facility Management
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage all healthcare facilities in the system
            </p>
          </div>

          {/* Add Facility Form */}
          {isAddingFacility && (
            <Card>
              <CardHeader>
                <CardTitle>Add New Facility</CardTitle>
                <CardDescription>Create a new healthcare facility</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Facility Name</Label>
                    <Input
                      id="name"
                      value={facilityForm.name}
                      onChange={(e) => setFacilityForm({...facilityForm, name: e.target.value})}
                      placeholder="Enter facility name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      value={facilityForm.location}
                      onChange={(e) => setFacilityForm({...facilityForm, location: e.target.value})}
                      placeholder="Enter location"
                    />
                  </div>
                  <div>
                    <Label htmlFor="licenseNumber">License Number (Optional)</Label>
                    <Input
                      id="licenseNumber"
                      value={facilityForm.licenseNumber}
                      onChange={(e) => setFacilityForm({...facilityForm, licenseNumber: e.target.value})}
                      placeholder="Enter license number"
                    />
                  </div>
                  <div className="col-span-2">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="isVerified"
                        checked={facilityForm.isVerified}
                        onChange={(e) => setFacilityForm({...facilityForm, isVerified: e.target.checked})}
                        className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                      />
                      <Label htmlFor="isVerified">Verified Facility</Label>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-2 mt-4">
                  <Button variant="outline" onClick={() => {
                    setIsAddingFacility(false)
                    resetForm()
                  }}>
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                  <Button onClick={handleAddFacility}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Facility
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Edit Facility Form */}
          {editingFacilityId && (
            <Card>
              <CardHeader>
                <CardTitle>Edit Facility</CardTitle>
                <CardDescription>Update facility information</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-name">Facility Name</Label>
                    <Input
                      id="edit-name"
                      value={facilityForm.name}
                      onChange={(e) => setFacilityForm({...facilityForm, name: e.target.value})}
                      placeholder="Enter facility name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-code">Facility Code</Label>
                    <Input
                      id="edit-code"
                      value={facilityForm.code}
                      onChange={(e) => setFacilityForm({...facilityForm, code: e.target.value.toUpperCase()})}
                      placeholder="Enter unique code"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-location">Location</Label>
                    <Input
                      id="edit-location"
                      value={facilityForm.location}
                      onChange={(e) => setFacilityForm({...facilityForm, location: e.target.value})}
                      placeholder="Enter location"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-licenseNumber">License Number (Optional)</Label>
                    <Input
                      id="edit-licenseNumber"
                      value={facilityForm.licenseNumber}
                      onChange={(e) => setFacilityForm({...facilityForm, licenseNumber: e.target.value})}
                      placeholder="Enter license number"
                    />
                  </div>
                  <div className="col-span-2">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="edit-isVerified"
                        checked={facilityForm.isVerified}
                        onChange={(e) => setFacilityForm({...facilityForm, isVerified: e.target.checked})}
                        className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                      />
                      <Label htmlFor="edit-isVerified">Verified Facility</Label>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-2 mt-4">
                  <Button variant="outline" onClick={() => {
                    setEditingFacilityId(null)
                    resetForm()
                  }}>
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                  <Button onClick={() => handleEditFacility(editingFacilityId)}>
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Facilities List */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Facility List</CardTitle>
                  <CardDescription>
                    Manage all healthcare facilities in the system
                  </CardDescription>
                </div>
                <Button onClick={() => {
                  setIsAddingFacility(true)
                  resetForm()
                }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Facility
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {/* Table Header */}
                <div className="grid grid-cols-12 gap-4 px-4 py-2 text-sm font-medium text-muted-foreground border-b">
                  <div className="col-span-4">Name</div>
                  <div className="col-span-2">Code</div>
                  <div className="col-span-3">Location</div>
                  <div className="col-span-1">License</div>
                  <div className="col-span-1">Verified</div>
                  <div className="col-span-1">Actions</div>
                </div>
                
                {/* Table Rows */}
                {facilities.map((facility) => (
                  <div 
                    key={facility.id} 
                    className="grid grid-cols-12 gap-4 px-4 py-3 border rounded-lg hover:bg-accent transition-colors"
                  >
                    <div className="col-span-4">
                      <div className="font-medium">{facility.name}</div>
                    </div>
                    <div className="col-span-2 font-mono">
                      {facility.code}
                    </div>
                    <div className="col-span-3 text-muted-foreground">
                      {facility.location}
                    </div>
                    <div className="col-span-1">
                      {facility.licenseNumber ? "Yes" : "No"}
                    </div>
                    <div className="col-span-1">
                      {facility.isVerified ? (
                        <ShieldCheck className="h-5 w-5 text-green-500" />
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </div>
                    <div className="col-span-1 flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => startEditingFacility(facility)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => router.push(`/admin/facilities/${facility.id}/doctors`)}
                      >
                        Manage Doctors
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          const email = prompt('Facility admin email')
                          if (!email) return
                          const password = prompt('Facility admin password (temporary)')
                          if (!password) return
                          try {
                            const res = await fetch('/api/users', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ name: facility.name + ' Account', email, password, role: 'facility', facilityId: facility.id })
                            })
                            const body = await res.json()
                            if (!res.ok) throw new Error(body.error || 'Failed')
                            alert('Facility account created')
                          } catch (err) {
                            alert('Failed to create facility account')
                          }
                        }}
                      >
                        Create Account
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-red-600 hover:text-red-700"
                        onClick={() => handleDeleteFacility(facility.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                
                {facilities.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    No facilities found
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