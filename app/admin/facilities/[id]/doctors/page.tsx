"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getCurrentUser } from "@/lib/store"
import { Header } from "@/components/layout/header"
import { AdminNav } from "../../../components/admin-nav"
import { useToast } from "@/hooks/use-toast"

export default function FacilityDoctorsPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const { id } = params
  const { toast } = useToast()

  const [currentUser, setCurrentUser] = useState<any>(null)
  const [doctors, setDoctors] = useState<any[]>([])
  const [newDoctor, setNewDoctor] = useState({ name: "", email: "", password: "" })
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const u = getCurrentUser()
    if (!u || u.role !== 'admin') {
      router.push('/login')
      return
    }
    setCurrentUser(u)
    fetchDoctors(u)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fetchDoctors = async (caller?: any) => {
    try {
      const headers: any = { 'cache-control': 'no-store' }
      if (caller && caller.id) headers['x-user-id'] = caller.id

      const res = await fetch(`/api/facilities/${id}/doctors`, { headers })
      const body = await res.json()
      if (!res.ok) throw new Error(body.error || 'Failed')
      setDoctors(body.doctors || [])
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: (err as any).message || 'Failed to load doctors' })
    }
  }

  const handleAdd = async () => {
    if (!newDoctor.name || !newDoctor.email || !newDoctor.password) {
      toast({ variant: 'destructive', title: 'Error', description: 'All fields required' })
      return
    }
    setIsLoading(true)
    try {
      const res = await fetch(`/api/facilities/${id}/doctors`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-user-id': currentUser?.id },
        body: JSON.stringify(newDoctor)
      })
      const body = await res.json()
      if (!res.ok) throw new Error(body.error || 'Failed')
      toast({ title: 'Success', description: 'Doctor added/linked' })
      setNewDoctor({ name: '', email: '', password: '' })
      fetchDoctors()
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: (err as any).message || 'Failed to add doctor' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleRemove = async (doctorId: string) => {
    if (!confirm('Remove doctor from this facility?')) return
    try {
      const res = await fetch(`/api/facilities/${id}/doctors`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', 'x-user-id': currentUser?.id },
        body: JSON.stringify({ doctorId })
      })
      const body = await res.json()
      if (!res.ok) throw new Error(body.error || 'Failed')
      toast({ title: 'Success', description: 'Doctor removed from facility' })
      fetchDoctors()
    } catch (err) {
      toast({ variant: 'destructive', title: 'Error', description: (err as any).message || 'Failed to remove doctor' })
    }
  }

  if (!currentUser) return null

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <AdminNav />
        <div className="max-w-4xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Manage Doctors</CardTitle>
              <CardDescription>Facility: {id}</CardDescription>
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
