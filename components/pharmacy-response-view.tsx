"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Package, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Calendar,
  DollarSign
} from "lucide-react";
import { Prescription, PharmacyResponse } from "@/lib/store";
import { useLanguage } from "@/lib/i18n";

interface PharmacyResponseViewProps {
  prescription: Prescription;
  onSubmitResponse: (response: Omit<PharmacyResponse, "id" | "respondedAt">) => void;
  onCancel: () => void;
}

export function PharmacyResponseView({
  prescription,
  onSubmitResponse,
  onCancel
}: PharmacyResponseViewProps) {
  const { t } = useLanguage();
  const [availableMedications, setAvailableMedications] = useState<string[]>([]);
  const [unavailableMedications, setUnavailableMedications] = useState<string[]>([]);
  const [responseNotes, setResponseNotes] = useState("");
  const [estimatedPickupTime, setEstimatedPickupTime] = useState("");
  const [totalPrice, setTotalPrice] = useState<number | "">("");

  const toggleMedicationAvailability = (medName: string) => {
    // Toggle medication availability
    if (availableMedications.includes(medName)) {
      // Move from available to unavailable
      setAvailableMedications(availableMedications.filter(name => name !== medName));
      setUnavailableMedications([...unavailableMedications, medName]);
    } else if (unavailableMedications.includes(medName)) {
      // Move from unavailable to available
      setUnavailableMedications(unavailableMedications.filter(name => name !== medName));
      setAvailableMedications([...availableMedications, medName]);
    } else {
      // Add to available if not in either list
      setAvailableMedications([...availableMedications, medName]);
    }
  };

  const handleSubmit = () => {
    const response: Omit<PharmacyResponse, "id" | "respondedAt"> = {
      prescriptionId: prescription.id,
      pharmacyId: prescription.pharmacyId || "",
      availableMedications,
      unavailableMedications,
      responseNotes: responseNotes || undefined,
      estimatedPickupTime: estimatedPickupTime || undefined,
      totalPrice: typeof totalPrice === "number" ? totalPrice : undefined
    };
    
    onSubmitResponse(response);
  };

  const handleMarkAllAvailable = () => {
    const allMedNames = prescription.medications.map(med => med.name);
    setAvailableMedications(allMedNames);
    setUnavailableMedications([]);
  };

  const handleMarkNoneAvailable = () => {
    const allMedNames = prescription.medications.map(med => med.name);
    setUnavailableMedications(allMedNames);
    setAvailableMedications([]);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5" />
          {t("pharmacy.respondToPrescription")}
        </CardTitle>
        <CardDescription>
          {t("pharmacy.checkAvailabilityAndRespond")}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Prescription Details */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-semibold mb-2">{t("pharmacy.prescriptionDetails")}</h3>
          <div className="space-y-2 text-sm">
            <p><span className="font-medium">{t("pharmacy.patient")}:</span> Patient Name</p>
            <p><span className="font-medium">{t("pharmacy.doctor")}:</span> Doctor Name</p>
            <p><span className="font-medium">{t("pharmacy.created")}:</span> {new Date(prescription.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        {/* Medications List */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold">{t("pharmacy.medications")}</h3>
            <div className="flex gap-2">
              <Button 
                size="sm" 
                variant="outline" 
                onClick={handleMarkAllAvailable}
              >
                {t("pharmacy.markAllAvailable")}
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                onClick={handleMarkNoneAvailable}
              >
                {t("pharmacy.markNoneAvailable")}
              </Button>
            </div>
          </div>
          
          <div className="space-y-3">
            {prescription.medications.map((med, index) => {
              const isAvailable = availableMedications.includes(med.name);
              const isUnavailable = unavailableMedications.includes(med.name);
              
              return (
                <Card key={index} className="p-4">
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => toggleMedicationAvailability(med.name)}
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center mt-1 ${
                        isAvailable 
                          ? 'bg-blue-500 border-blue-500' 
                          : isUnavailable
                          ? 'bg-red-500 border-red-500'
                          : 'border-gray-300'
                      }`}
                    >
                      {isAvailable && (
                        <CheckCircle className="h-4 w-4 text-white" />
                      )}
                      {isUnavailable && (
                        <XCircle className="h-4 w-4 text-white" />
                      )}
                    </button>
                    <div className="flex-1">
                      <h4 className="font-medium">{med.name}</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-2 text-sm text-muted-foreground">
                        <p>
                          <span className="font-medium">{t("pharmacy.dosage")}:</span> {med.dosage}
                        </p>
                        <p>
                          <span className="font-medium">{t("pharmacy.frequency")}:</span> {med.frequency}
                        </p>
                        <p>
                          <span className="font-medium">{t("pharmacy.duration")}:</span> {med.duration}
                        </p>
                      </div>
                      {med.instructions && (
                        <p className="text-sm mt-1">
                          <span className="font-medium">{t("pharmacy.instructions")}:</span> {med.instructions}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-1">
                      {isAvailable && (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      )}
                      {isUnavailable && (
                        <XCircle className="h-5 w-5 text-red-500" />
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Response Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="pickup-time">{t("pharmacy.estimatedPickupTime")}</Label>
            <div className="relative">
              <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="pickup-time"
                placeholder={t("pharmacy.enterPickupTime")}
                value={estimatedPickupTime}
                onChange={(e) => setEstimatedPickupTime(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="total-price">{t("pharmacy.totalPrice")}</Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="total-price"
                type="number"
                placeholder="0.00"
                value={totalPrice}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTotalPrice(e.target.value ? parseFloat(e.target.value) : "")}
                className="pl-10"
              />
            </div>
          </div>
        </div>

        <div>
          <Label htmlFor="response-notes">{t("pharmacy.additionalNotes")}</Label>
          <Input
            id="response-notes"
            placeholder={t("pharmacy.addAnyRelevantNotes")}
            value={responseNotes}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setResponseNotes(e.target.value)}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2 pt-4">
          <Button onClick={handleSubmit}>
            {t("pharmacy.submitResponse")}
          </Button>
          <Button variant="outline" onClick={onCancel}>
            {t("pharmacy.cancel")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}