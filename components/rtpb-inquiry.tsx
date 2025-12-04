"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  queryPrescriptionBenefit,
  type BenefitInfo
} from "@/lib/store"
import { 
  RefreshCw,
  DollarSign,
  CheckCircle,
  XCircle,
  AlertTriangle
} from "lucide-react"

interface RTPBInquiryProps {
  medications: { name: string; dosage?: string }[]
  onBenefitInfo: (benefits: BenefitInfo[]) => void
}

export function RTPBInquiry({ medications, onBenefitInfo }: RTPBInquiryProps) {
  const [benefitInfo, setBenefitInfo] = useState<BenefitInfo[]>([])
  const [loading, setLoading] = useState(false)
  const [lastChecked, setLastChecked] = useState<Date | null>(null)

  const checkBenefits = async () => {
    setLoading(true)
    
    try {
      // In a real implementation, this would call an external API
      // For demo, we'll simulate the API call
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      const benefits = queryPrescriptionBenefit(medications.map(m => ({
        name: m.name,
        dosage: m.dosage || "",
        frequency: "",
        duration: "",
        instructions: ""
      })))
      
      setBenefitInfo(benefits)
      setLastChecked(new Date())
      onBenefitInfo(benefits)
    } catch (error) {
      console.error("Error checking benefits:", error)
    } finally {
      setLoading(false)
    }
  }

  const getCoverageStatus = (covered: boolean) => {
    return covered ? 
      <span className="flex items-center gap-1 text-green-600">
        <CheckCircle className="h-4 w-4" />
        Covered
      </span> :
      <span className="flex items-center gap-1 text-red-600">
        <XCircle className="h-4 w-4" />
        Not Covered
      </span>
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Real-Time Prescription Benefit
            </CardTitle>
            <CardDescription>
              Check insurance coverage and costs for prescribed medications
            </CardDescription>
          </div>
          <Button 
            onClick={checkBenefits}
            disabled={loading || medications.length === 0}
            size="sm"
            variant="outline"
          >
            {loading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent mr-2"></div>
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            {loading ? "Checking..." : "Check Benefits"}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {medications.length === 0 ? (
          <div className="text-center py-4 text-muted-foreground">
            <AlertTriangle className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>Add medications to check benefits</p>
          </div>
        ) : loading ? (
          <div className="flex items-center justify-center p-8">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-current border-t-transparent"></div>
          </div>
        ) : benefitInfo.length > 0 ? (
          <div className="space-y-4">
            <div className="text-sm text-muted-foreground flex items-center justify-between">
              <span>Last checked: {lastChecked?.toLocaleTimeString()}</span>
              <span>{benefitInfo.length} medication(s)</span>
            </div>
            
            <div className="space-y-3">
              {benefitInfo.map((benefit, index) => (
                <div 
                  key={index} 
                  className="border rounded-lg p-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold">{benefit.medication}</h4>
                      
                      <div className="mt-2 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Insurance Coverage</span>
                          {getCoverageStatus(benefit.covered)}
                        </div>
                        
                        {benefit.copay !== undefined && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Patient Copay</span>
                            <span className="font-medium">${benefit.copay.toFixed(2)}</span>
                          </div>
                        )}
                        
                        {benefit.deductibleApplied && (
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Deductible Applied</span>
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end gap-2">
                      {benefit.priorAuthorizationRequired && (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          Prior Auth Required
                        </span>
                      )}
                      
                      {(benefit.quantityLimit || benefit.daysSupplyLimit) && (
                        <div className="text-xs text-muted-foreground text-right">
                          {benefit.quantityLimit && (
                            <div>Qty Limit: {benefit.quantityLimit}</div>
                          )}
                          {benefit.daysSupplyLimit && (
                            <div>Days: {benefit.daysSupplyLimit}</div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-4 text-muted-foreground">
            <DollarSign className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>Click &quot;Check Benefits&quot; to view insurance coverage information</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}