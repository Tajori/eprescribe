"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  FileText, 
  Upload,
  CheckCircle,
  AlertTriangle
} from "lucide-react"
import { 
  submitPriorAuthorization,
  type PriorAuthorization
} from "@/lib/store"

interface PriorAuthFormProps {
  prescriptionId: string
  medication: string
  patientId: string
  doctorId: string
  onSubmission: (priorAuth: PriorAuthorization) => void
}

export function PriorAuthForm({ prescriptionId, medication, patientId, doctorId, onSubmission }: PriorAuthFormProps) {
  const [clinicalNotes, setClinicalNotes] = useState("")
  const [supportingDocs, setSupportingDocs] = useState<File[]>([])
  const [submissionStatus, setSubmissionStatus] = useState<"idle" | "submitting" | "success" | "error">("idle")
  const [priorAuth, setPriorAuth] = useState<PriorAuthorization | null>(null)

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files)
      setSupportingDocs(prev => [...prev, ...files])
    }
  }

  const removeFile = (index: number) => {
    setSupportingDocs(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async () => {
    setSubmissionStatus("submitting")
    
    try {
      // In a real implementation, this would upload files and submit to insurance
      // For demo, we'll just simulate the submission
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      const newPriorAuth = submitPriorAuthorization(
        prescriptionId, 
        medication, 
        patientId, 
        doctorId
      )
      
      setPriorAuth(newPriorAuth)
      setSubmissionStatus("success")
      onSubmission(newPriorAuth)
    } catch (error) {
      console.error("Prior auth submission failed:", error)
      setSubmissionStatus("error")
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Prior Authorization Required
        </CardTitle>
        <CardDescription>
          This medication requires prior authorization from the insurance provider
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
            <div>
              <p className="font-medium text-yellow-800">Prior Authorization Needed</p>
              <p className="text-sm text-yellow-700">
                Medication <span className="font-medium">{medication}</span> requires insurance approval before dispensing
              </p>
            </div>
          </div>
        </div>

        {submissionStatus === "idle" || submissionStatus === "submitting" ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Clinical Justification</Label>
              <textarea
                placeholder="Explain the medical necessity for this medication..."
                value={clinicalNotes}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setClinicalNotes(e.target.value)}
                rows={4}
                className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <div className="space-y-2">
              <Label>Supporting Documentation</Label>
              <div className="border-2 border-dashed rounded-lg p-4 text-center">
                <Input
                  type="file"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                  <p className="text-sm text-muted-foreground mt-2">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-muted-foreground">
                    PDF, DOC, or images (max 10MB each)
                  </p>
                </label>
              </div>
              
              {supportingDocs.length > 0 && (
                <div className="mt-2 space-y-2">
                  {supportingDocs.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                      <span className="text-sm truncate">{file.name}</span>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={() => removeFile(index)}
                        className="h-6 w-6 p-0"
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Button 
              onClick={handleSubmit}
              disabled={submissionStatus === "submitting" || !clinicalNotes.trim()}
              className="w-full"
            >
              {submissionStatus === "submitting" ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent mr-2"></div>
                  Submitting Prior Auth...
                </>
              ) : (
                "Submit Prior Authorization"
              )}
            </Button>
          </div>
        ) : submissionStatus === "success" && priorAuth ? (
          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-start gap-2">
              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <p className="font-medium text-green-800">Prior Authorization Submitted</p>
                <p className="text-sm text-green-700 mt-1">
                  Reference ID: <span className="font-mono">{priorAuth.id}</span>
                </p>
                <p className="text-sm text-green-700">
                  Status: <span className="font-medium">Pending Review</span>
                </p>
                <p className="text-xs text-green-600 mt-2">
                  You will be notified when the insurance provider makes a decision
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-red-50 rounded-lg border border-red-200">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
              <div>
                <p className="font-medium text-red-800">Submission Failed</p>
                <p className="text-sm text-red-700">
                  There was an error submitting the prior authorization. Please try again.
                </p>
                <Button 
                  onClick={() => setSubmissionStatus("idle")}
                  variant="outline"
                  size="sm"
                  className="mt-2"
                >
                  Try Again
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}