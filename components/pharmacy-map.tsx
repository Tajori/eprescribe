"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Navigation, Phone, Clock } from "lucide-react";
import { Facility } from "@/lib/store";
import { useLanguage } from "@/lib/i18n";

interface PharmacyMapProps {
  patientLocation: { lat: number; lng: number };
  pharmacies: Facility[];
  onSelectPharmacy: (pharmacyId: string) => void;
  onClose: () => void;
}

export function PharmacyMap({
  patientLocation,
  pharmacies,
  onSelectPharmacy,
  onClose
}: PharmacyMapProps) {
  const { t } = useLanguage();
  const [selectedPharmacy, setSelectedPharmacy] = useState<Facility | null>(null);

  // Mock patient location (in a real app, this would come from geolocation API)
  const mockPatientLocation = { lat: 40.7128, lng: -74.0060 }; // New York City
  
  // Mock pharmacies data
  const mockPharmacies: Facility[] = [
    {
      id: "pharmacy-1",
      name: "CVS Pharmacy",
      code: "CVS001",
      location: "123 Main St, New York, NY 10001",
      latitude: 40.7138,
      longitude: -74.0050,
      distance: 0.5,
      isVerified: true
    },
    {
      id: "pharmacy-2",
      name: "Walgreens",
      code: "WAL001",
      location: "456 Broadway, New York, NY 10002",
      latitude: 40.7118,
      longitude: -74.0070,
      distance: 0.8,
      isVerified: true
    },
    {
      id: "pharmacy-3",
      name: "Rite Aid",
      code: "RITE001",
      location: "789 Park Ave, New York, NY 10003",
      latitude: 40.7148,
      longitude: -74.0040,
      distance: 1.2,
      isVerified: true
    }
  ];

  const handleSelectPharmacy = (pharmacy: Facility) => {
    setSelectedPharmacy(pharmacy);
  };

  const handleConfirmSelection = () => {
    if (selectedPharmacy) {
      onSelectPharmacy(selectedPharmacy.id);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>{t("patient.nearbyPharmacies")}</CardTitle>
            <CardDescription>
              {t("patient.selectPharmacyForPrescription")}
            </CardDescription>
          </div>
          <Button variant="ghost" onClick={onClose}>
            ×
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="flex flex-col md:flex-row h-[70vh]">
            {/* Map Container */}
            <div className="flex-1 bg-gray-100 relative">
              {/* Simple map representation */}
              <div className="absolute inset-0 bg-blue-50 flex items-center justify-center">
                <div className="text-center">
                  <MapPin className="h-12 w-12 text-blue-500 mx-auto" />
                  <p className="mt-2 text-gray-600">{t("patient.mapPlaceholder")}</p>
                  <p className="text-sm text-gray-500">{t("patient.mapIntegrationNote")}</p>
                </div>
              </div>
              
              {/* Patient location marker */}
              <div 
                className="absolute w-6 h-6 bg-blue-500 rounded-full border-2 border-white shadow-lg"
                style={{ 
                  left: '50%', 
                  top: '50%',
                  transform: 'translate(-50%, -50%)'
                }}
              >
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-blue-500 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                  {t("patient.yourLocation")}
                </div>
              </div>
              
              {/* Pharmacy markers */}
              {mockPharmacies.map((pharmacy, index) => (
                <div 
                  key={pharmacy.id}
                  className={`absolute w-6 h-6 rounded-full border-2 border-white shadow-lg cursor-pointer transition-all ${
                    selectedPharmacy?.id === pharmacy.id 
                      ? 'bg-red-500 scale-125' 
                      : 'bg-green-500 hover:bg-green-600'
                  }`}
                  style={{ 
                    left: `${50 + (index - 1) * 10}%`, 
                    top: `${50 + (index - 1) * 5}%`,
                    transform: 'translate(-50%, -50%)'
                  }}
                  onClick={() => handleSelectPharmacy(pharmacy)}
                >
                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap opacity-0 hover:opacity-100 transition-opacity">
                    {pharmacy.name}
                  </div>
                </div>
              ))}
            </div>
            
            {/* Pharmacy List */}
            <div className="w-full md:w-1/3 border-l overflow-y-auto">
              <div className="p-4">
                <h3 className="font-semibold mb-4">{t("patient.pharmaciesList")}</h3>
                
                {mockPharmacies.map((pharmacy) => (
                  <Card 
                    key={pharmacy.id}
                    className={`mb-3 cursor-pointer transition-colors ${
                      selectedPharmacy?.id === pharmacy.id 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'hover:bg-gray-50'
                    }`}
                    onClick={() => handleSelectPharmacy(pharmacy)}
                  >
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium">{pharmacy.name}</h4>
                          <p className="text-sm text-muted-foreground">{pharmacy.location}</p>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center text-sm">
                            <MapPin className="h-4 w-4 mr-1" />
                            <span>{pharmacy.distance?.toFixed(1)} km</span>
                          </div>
                          <div className="flex items-center text-sm text-green-600">
                            <div className="w-2 h-2 rounded-full bg-green-500 mr-1"></div>
                            <span>{t("patient.open")}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center mt-2 text-sm text-muted-foreground">
                        <Phone className="h-4 w-4 mr-1" />
                        <span>(555) 123-4567</span>
                      </div>
                      
                      <div className="flex items-center mt-1 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4 mr-1" />
                        <span>9:00 AM - 9:00 PM</span>
                      </div>
                      
                      {selectedPharmacy?.id === pharmacy.id && (
                        <Button 
                          className="w-full mt-3"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleConfirmSelection();
                          }}
                        >
                          <Navigation className="mr-2 h-4 w-4" />
                          {t("patient.selectPharmacy")}
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))}
                
                <Button 
                  className="w-full mt-4"
                  disabled={!selectedPharmacy}
                  onClick={handleConfirmSelection}
                >
                  <Navigation className="mr-2 h-4 w-4" />
                  {t("patient.confirmPharmacySelection")}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}