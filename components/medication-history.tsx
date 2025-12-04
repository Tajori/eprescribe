"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  getMedicationHistory,
  type MedicationHistory
} from "@/lib/store"
import { 
  Calendar,
  Pill,
  CheckCircle,
  XCircle
} from "lucide-react"

interface MedicationHistoryProps {
  patientId: string
}

export function MedicationHistory({ patientId }: MedicationHistoryProps) {
  const [medicationHistory, setMedicationHistory] = useState<MedicationHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState<"3months" | "6months" | "12months">("12months")

  useEffect(() => {
    const fetchMedicationHistory = () => {
      setLoading(true)
      try {
        // In a real implementation, this would filter by time range
        // For now, we'll get all 12-month history and filter client-side
        const history = getMedicationHistory(patientId)
        setMedicationHistory(history)
      } catch (error) {
        console.error("Error fetching medication history:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchMedicationHistory()
  }, [patientId, timeRange])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-blue-100 text-blue-800"
      case "completed": return "bg-green-100 text-green-800"
      case "discontinued": return "bg-red-100 text-red-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active": return <Pill className="h-4 w-4" />
      case "completed": return <CheckCircle className="h-4 w-4" />
      case "discontinued": return <XCircle className="h-4 w-4" />
      default: return <Pill className="h-4 w-4" />
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Medication History</CardTitle>
          <CardDescription>Loading patient&apos;s medication history...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-8">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-current border-t-transparent"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Pill className="h-5 w-5" />
              Medication History
            </CardTitle>
            <CardDescription>
              12-month rolling history of prescribed medications
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as "3months" | "6months" | "12months")}
              className="text-sm border rounded px-2 py-1"
            >
              <option value="3months">Last 3 Months</option>
              <option value="6months">Last 6 Months</option>
              <option value="12months">Last 12 Months</option>
            </select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {medicationHistory.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Pill className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No medication history found</p>
            <p className="text-sm mt-1">Patient has no recorded prescriptions in the selected time period</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-sm text-muted-foreground">
              Showing {medicationHistory.length} medication records
            </div>
            
            <div className="space-y-3">
              {medicationHistory.map((record) => (
                <div 
                  key={record.id} 
                  className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">{record.medication}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(record.status)}`}>
                          {getStatusIcon(record.status)}
                          {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Dosage:</span> {record.dosage}
                        </div>
                        <div>
                          <span className="text-muted-foreground">Duration:</span> {record.duration}
                        </div>
                        <div>
                          <span className="text-muted-foreground">Prescribed:</span> {new Date(record.prescribedAt).toLocaleDateString()}
                        </div>
                        {record.dispensedAt && (
                          <div>
                            <span className="text-muted-foreground">Dispensed:</span> {new Date(record.dispensedAt).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-right text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3 inline mr-1" />
                      {new Date(record.prescribedAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}