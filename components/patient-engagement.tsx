"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  MessageSquare, 
  BookOpen, 
  Bell, 
  CheckCircle,
  Smartphone,
  Mail
} from "lucide-react"
import { 
  getUserById,
  type User
} from "@/lib/store"

interface PatientEngagementProps {
  patientId: string
}

export function PatientEngagement({ patientId }: PatientEngagementProps) {
  const [patient, setPatient] = useState<User | null>(null)
  const [notificationsSent, setNotificationsSent] = useState<number>(0)
  const [educationalMaterials] = useState<Array<{
    id: string
    title: string
    description: string
    type: string
  }>>([
    {
      id: "ed1",
      title: "Understanding Your Medications",
      description: "Learn about proper medication usage and safety",
      type: "guide"
    },
    {
      id: "ed2",
      title: "Managing Chronic Conditions",
      description: "Tips for living with chronic health conditions",
      type: "article"
    },
    {
      id: "ed3",
      title: "Healthy Lifestyle Habits",
      description: "Nutrition and exercise recommendations",
      type: "video"
    }
  ])

  const dataLoadedRef = useRef(false)

  useEffect(() => {
    /* eslint-disable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
    if (dataLoadedRef.current) return
    dataLoadedRef.current = true
    
    const patientData = getUserById(patientId)
    
    setPatient(patientData)
    /* eslint-enable react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
  }, [patientId])

  const sendSMSReminder = () => {
    // In a real implementation, this would integrate with an SMS service
    console.log(`Sending SMS to ${patient?.name} at ${patient?.email}`)
    
    // Simulate sending notification
    setNotificationsSent(prev => prev + 1)
    
    // Show success message
    alert(`SMS reminder sent to ${patient?.name}!`)
  }

  const sendEducationalMaterial = (materialId: string) => {
    const material = educationalMaterials.find(m => m.id === materialId)
    if (!material) return
    
    // In a real implementation, this would send the educational material
    console.log(`Sending ${material.title} to ${patient?.name}`)
    
    // Show success message
    alert(`${material.title} sent to ${patient?.name}!`)
  }

  if (!patient) return null

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Patient Engagement
          </CardTitle>
          <CardDescription>
            Send reminders and educational materials to improve patient outcomes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button 
              onClick={sendSMSReminder}
              className="flex items-center justify-center gap-2"
            >
              <Smartphone className="h-4 w-4" />
              Send SMS Reminder
            </Button>
            
            <Button 
              variant="outline"
              onClick={sendSMSReminder}
              className="flex items-center justify-center gap-2"
            >
              <Mail className="h-4 w-4" />
              Send Email Reminder
            </Button>
          </div>
          
          {notificationsSent > 0 && (
            <div className="flex items-center gap-2 text-sm text-green-600">
              <CheckCircle className="h-4 w-4" />
              {notificationsSent} notification(s) sent successfully
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Educational Materials
          </CardTitle>
          <CardDescription>
            Share health education resources with your patients
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {educationalMaterials.map((material) => (
              <div 
                key={material.id} 
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div>
                  <h4 className="font-semibold">{material.title}</h4>
                  <p className="text-sm text-muted-foreground">{material.description}</p>
                  <span className="inline-block mt-1 px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                    {material.type}
                  </span>
                </div>
                <Button 
                  size="sm" 
                  onClick={() => sendEducationalMaterial(material.id)}
                  className="flex items-center gap-1"
                >
                  <MessageSquare className="h-3 w-3" />
                  Send
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}