"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  MapPin, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Package, 
  QrCode,
  Navigation
} from "lucide-react";
import { Prescription, Facility, PharmacyResponse } from "@/lib/store";
import { useLanguage } from "@/lib/i18n";

interface ExpandedPrescriptionViewProps {
  prescription: Prescription;
  onSearchPharmacies: () => void;
  onAcceptPharmacyResponse: (prescriptionId: string) => void;
  onRejectPharmacyResponse: (prescriptionId: string) => void;
}

export function ExpandedPrescriptionView({
  prescription,
  onSearchPharmacies,
  onAcceptPharmacyResponse,
  onRejectPharmacyResponse
}: ExpandedPrescriptionViewProps) {
  const { t } = useLanguage();
  const [showPharmacyMap, setShowPharmacyMap] = useState(false);

  // Mock pharmacy responses for demonstration
  const mockPharmacyResponses: PharmacyResponse[] = [
    {
      id: "resp-1",
      prescriptionId: prescription.id,
      pharmacyId: "pharmacy-1",
      respondedAt: new Date().toISOString(),
      availableMedications: ["Amoxicillin"],
      unavailableMedications: ["Ibuprofen"],
      responseNotes: "We have Amoxicillin in stock, but Ibuprofen is currently out of stock.",
      estimatedPickupTime: "2 hours",
      totalPrice: 15.75
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "dispensed":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-orange-100 text-orange-800";
      case "sent_to_pharmacy":
        return "bg-blue-100 text-blue-800";
      case "pharmacy_responded":
        return "bg-purple-100 text-purple-800";
      case "accepted":
        return "bg-teal-100 text-teal-800";
      case "ready_for_pickup":
        return "bg-yellow-100 text-yellow-800";
      case "partially_fulfilled":
        return "bg-amber-100 text-amber-800";
      case "completed":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Card className="mt-4">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>{t("patient.prescriptionDetails")}</CardTitle>
            <CardDescription>
              {new Date(prescription.createdAt).toLocaleDateString()}
            </CardDescription>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(prescription.status)}`}>
            {t(`patient.status.${prescription.status}`)}
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h4 className="font-semibold mb-1">{t("patient.diagnosis")}</h4>
          <p className="text-sm text-muted-foreground">{prescription.diagnosis}</p>
        </div>

        {prescription.notes && (
          <div>
            <h4 className="font-semibold mb-1">{t("patient.notes")}</h4>
            <p className="text-sm text-muted-foreground">{prescription.notes}</p>
          </div>
        )}

        <div className="border-t border-gray-200 my-4"></div>

        <div>
          <h4 className="font-semibold mb-2">{t("patient.medications")}</h4>
          <div className="space-y-3">
            {prescription.medications.map((med, index) => (
              <div
                key={index}
                className="border-l-4 border-teal-600 pl-4 py-2"
              >
                <p className="font-medium">{med.name}</p>
                <div className="grid grid-cols-2 gap-2 mt-1 text-sm text-muted-foreground">
                  <p>
                    <span className="font-medium">{t("patient.dosage")}:</span> {med.dosage}
                  </p>
                  <p>
                    <span className="font-medium">{t("patient.frequency")}:</span> {med.frequency}
                  </p>
                  <p>
                    <span className="font-medium">{t("patient.duration")}:</span> {med.duration}
                  </p>
                  {med.instructions && (
                    <p className="col-span-2">
                      <span className="font-medium">{t("patient.instructions")}:</span> {med.instructions}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-gray-200 my-4"></div>

        {/* Pharmacy Response Section */}
        {prescription.status === "pharmacy_responded" && (
          <div className="bg-purple-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-3 flex items-center">
              <Package className="mr-2 h-4 w-4" />
              {t("patient.pharmacyResponse")}
            </h4>
            
            {mockPharmacyResponses.map((response) => (
              <div key={response.id} className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Pharmacy Name</span>
                  <span className="text-sm text-muted-foreground">
                    {new Date(response.respondedAt).toLocaleString()}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h5 className="font-medium text-sm mb-1">{t("patient.availableMedications")}</h5>
                    <ul className="text-sm space-y-1">
                      {response.availableMedications.map((med, idx) => (
                        <li key={idx} className="flex items-center">
                          <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
                          {med}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h5 className="font-medium text-sm mb-1">{t("patient.unavailableMedications")}</h5>
                    <ul className="text-sm space-y-1">
                      {response.unavailableMedications.map((med, idx) => (
                        <li key={idx} className="flex items-center">
                          <XCircle className="h-4 w-4 text-red-500 mr-1" />
                          {med}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                
                {response.responseNotes && (
                  <div>
                    <h5 className="font-medium text-sm mb-1">{t("patient.responseNotes")}</h5>
                    <p className="text-sm text-muted-foreground">{response.responseNotes}</p>
                  </div>
                )}
                
                {response.estimatedPickupTime && (
                  <div className="flex items-center text-sm">
                    <Clock className="h-4 w-4 mr-1" />
                    <span>{t("patient.estimatedPickup")}: {response.estimatedPickupTime}</span>
                  </div>
                )}
                
                {response.totalPrice && (
                  <div className="text-lg font-bold">
                    {t("patient.totalPrice")}: ${response.totalPrice.toFixed(2)}
                  </div>
                )}
                
                <div className="flex gap-2 pt-2">
                  <Button 
                    size="sm" 
                    onClick={() => onAcceptPharmacyResponse(prescription.id)}
                  >
                    {t("patient.acceptAndDirections")}
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => onRejectPharmacyResponse(prescription.id)}
                  >
                    {t("patient.rejectAndTryAnother")}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2">
          {prescription.status === "pending" && (
            <Button onClick={onSearchPharmacies}>
              <MapPin className="mr-2 h-4 w-4" />
              {t("patient.searchNearbyPharmacies")}
            </Button>
          )}
          
          {prescription.status === "accepted" && (
            <Button>
              <Navigation className="mr-2 h-4 w-4" />
              {t("patient.getDirections")}
            </Button>
          )}
          
          {prescription.status === "ready_for_pickup" && (
            <Button>
              <QrCode className="mr-2 h-4 w-4" />
              {t("patient.showQRCode")}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}