"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser } from "@/lib/store"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"

export default function FacilityDoctorsPageClient() {
  const router = useRouter()
  const { toast } = useToast()
  const [user, setUser] = useState<any | null>(null)
  const [doctors, setDoctors] = useState<any[]>([])
  const [newDoctor, setNewDoctor] = useState({ name: '', email: '', password: '' })
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const u = getCurrentUser()
    if (!u || u.role !== 'facility') {
      router.push('/login')
      return
    }
    setUser(u)
    fetchDoctors(u)
  }, [router])

  const fetchDoctors = async (u: any) => {
    try {
      const res = await fetch(`/api/facilities/${u.facilityId}/doctors`, {
        cache: 'no-store',
        headers: { 'x-user-id': u.id }
      })
      const body = await res.json()
      if (!res.ok) throw new Error(body.error || 'Failed')
      setDoctors(body.doctors || [])
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to load doctors' })
    }
  }

  const handleAdd = async () => {
    if (!user) return
    if (!newDoctor.name || !newDoctor.email || !newDoctor.password) {
      toast({ variant: 'destructive', title: 'Error', description: 'All fields required' })
      return
    }
    setIsLoading(true)
    try {
      const res = await fetch(`/api/facilities/${user.facilityId}/doctors`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-user-id': user.id },
        body: JSON.stringify(newDoctor)
      })
      const body = await res.json()
      if (!res.ok) throw new Error(body.error || 'Failed')
      toast({ title: 'Success', description: 'Doctor added/linked' })
      setNewDoctor({ name: '', email: '', password: '' })
      fetchDoctors(user)
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: (err as any).message || 'Failed to add doctor' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleRemove = async (doctorId: string) => {
    if (!user) return
    if (!confirm('Remove doctor from this facility?')) return
    try {
      const res = await fetch(`/api/facilities/${user.facilityId}/doctors`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', 'x-user-id': user.id },
        body: JSON.stringify({ doctorId })
      })
      const body = await res.json()
      if (!res.ok) throw new Error(body.error || 'Failed')
      toast({ title: 'Success', description: 'Doctor removed from facility' })
      fetchDoctors(user)
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: (err as any).message || 'Failed to remove doctor' })
    }
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Manage Doctors (Facility)</CardTitle>
              <CardDescription>{user.name}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <Label>Name</Label>
                    <Input value={newDoctor.name} onChange={(e) => setNewDoctor({...newDoctor, name: e.target.value})} />
                  </div>
                  <div>
                    <Label>Email</Label>
                    <Input value={newDoctor.email} onChange={(e) => setNewDoctor({...newDoctor, email: e.target.value})} />
                  </div>
                  <div>
                    <Label>Password</Label>
                    <Input type="password" value={newDoctor.password} onChange={(e) => setNewDoctor({...newDoctor, password: e.target.value})} />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button onClick={handleAdd} disabled={isLoading}>Add / Link Doctor</Button>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Doctors linked to this facility</h3>
                  <div className="space-y-2">
                    {doctors.map(d => (
                      <div key={d.id} className="flex items-center justify-between p-3 border rounded">
                        <div>
                          <div className="font-medium">{d.name}</div>
                          <div className="text-sm text-muted-foreground">{d.email}</div>
                        </div>
                        <div>
                          <Button variant="outline" onClick={() => handleRemove(d.id)}>Remove</Button>
                        </div>
                      </div>
                    ))}
                    {doctors.length === 0 && <div className="text-muted-foreground">No doctors linked</div>}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
