"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MapPin, Navigation, CheckCircle } from "lucide-react";
import { Facility } from "@/lib/store";
import { useLanguage } from "@/lib/i18n";

interface PharmacySelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (pharmacyId: string) => void;
  pharmacies: Facility[];
  selectedPharmacy: Facility | null;
  onSelectPharmacy: (pharmacy: Facility) => void;
}

export function PharmacySelectionModal({
  isOpen,
  onClose,
  onConfirm,
  pharmacies,
  selectedPharmacy,
  onSelectPharmacy
}: PharmacySelectionModalProps) {
  const { t } = useLanguage();

  const handleConfirm = () => {
    if (selectedPharmacy) {
      onConfirm(selectedPharmacy.id);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t("patient.selectPharmacy")}</DialogTitle>
          <DialogDescription>
            {t("patient.choosePharmacyToSendPrescription")}
          </DialogDescription>
        </DialogHeader>
        
        <div className="max-h-[60vh] overflow-y-auto pr-2">
          {pharmacies.map((pharmacy) => (
            <Card 
              key={pharmacy.id}
              className={`mb-3 cursor-pointer transition-all ${
                selectedPharmacy?.id === pharmacy.id 
                  ? 'border-2 border-blue-500 ring-2 ring-blue-200' 
                  : 'hover:border-gray-300'
              }`}
              onClick={() => onSelectPharmacy(pharmacy)}
            >
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">{pharmacy.name}</CardTitle>
                  {selectedPharmacy?.id === pharmacy.id && (
                    <CheckCircle className="h-5 w-5 text-blue-500" />
                  )}
                </div>
                <CardDescription>{pharmacy.location}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 mr-1" />
                  <span>{pharmacy.distance?.toFixed(1)} km away</span>
                </div>
                <div className="flex items-center mt-1 text-sm">
                  <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                  <span className="text-green-600">Open now</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t("patient.cancel")}
          </Button>
          <Button 
            onClick={handleConfirm}
            disabled={!selectedPharmacy}
          >
            <Navigation className="mr-2 h-4 w-4" />
            {t("patient.sendToPharmacy")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}