"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  Lock, 
  Shield, 
  CheckCircle,
  AlertTriangle,
  FileText
} from "lucide-react"
import { 
  getUserById
} from "@/lib/store"

interface EPCSVerificationProps {
  doctorId: string
  onVerificationComplete: (isVerified: boolean) => void
}

export function EPCSVerification({ doctorId, onVerificationComplete }: EPCSVerificationProps) {
  const [deaNumber, setDeaNumber] = useState("")
  const [showVerification, setShowVerification] = useState(false)
  const [verificationStatus, setVerificationStatus] = useState<"idle" | "verifying" | "success" | "error">("idle")

  // In a real implementation, this would check against a DEA database
  const verifyDEA = (dea: string) => {
    // Simulate API call delay
    return new Promise((resolve) => {
      setTimeout(() => {
        // Simple validation - DEA numbers are typically 2 letters followed by 6 digits and 1 check digit
        const isValid = /^[A-Z]{2}\d{6}\d$/.test(dea.toUpperCase())
        resolve(isValid)
      }, 1500)
    })
  }

  const handleVerify = async () => {
    if (!deaNumber) return
    
    setVerificationStatus("verifying")
    
    try {
      const isValid = await verifyDEA(deaNumber) as boolean
      
      if (isValid) {
        setVerificationStatus("success")
        onVerificationComplete(true)
      } else {
        setVerificationStatus("error")
        onVerificationComplete(false)
      }
    } catch (error) {
      console.error("DEA verification failed:", error)
      setVerificationStatus("error")
      onVerificationComplete(false)
    }
  }

  const doctorData = getUserById(doctorId)
  
  if (!doctorData) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          EPCS Verification
        </CardTitle>
        <CardDescription>
          Electronic Prescribing for Controlled Substances requires DEA verification
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!showVerification ? (
          <div className="text-center">
            <p className="text-muted-foreground mb-4">
              This prescription contains controlled substances and requires EPCS verification
            </p>
            <Button 
              onClick={() => setShowVerification(true)}
              className="flex items-center gap-2 mx-auto"
            >
              <Lock className="h-4 w-4" />
              Begin DEA Verification
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg">
              <FileText className="h-5 w-5 text-blue-600" />
              <div>
                <p className="font-medium text-blue-900">Doctor Information</p>
                <p className="text-sm text-blue-700">{doctorData.name}</p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="deaNumber">DEA Number</Label>
              <Input
                id="deaNumber"
                type="text"
                placeholder="Enter your DEA number (e.g., AB1234567)"
                value={deaNumber}
                onChange={(e) => setDeaNumber(e.target.value.toUpperCase())}
                className="font-mono"
              />
              <p className="text-xs text-muted-foreground">
                Format: 2 letters + 6 digits + 1 check digit
              </p>
            </div>

            <Button 
              onClick={handleVerify}
              disabled={verificationStatus === "verifying" || !deaNumber}
              className="w-full flex items-center gap-2"
            >
              {verificationStatus === "verifying" ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
                  Verifying...
                </>
              ) : (
                <>
                  <Shield className="h-4 w-4" />
                  Verify DEA Registration
                </>
              )}
            </Button>

            {verificationStatus === "success" && (
              <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg text-green-800">
                <CheckCircle className="h-5 w-5" />
                <div>
                  <p className="font-medium">Verification Successful</p>
                  <p className="text-sm">DEA number validated for controlled substance prescribing</p>
                </div>
              </div>
            )}

            {verificationStatus === "error" && (
              <div className="flex items-center gap-2 p-3 bg-red-50 rounded-lg text-red-800">
                <AlertTriangle className="h-5 w-5" />
                <div>
                  <p className="font-medium">Verification Failed</p>
                  <p className="text-sm">Please check your DEA number and try again</p>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}