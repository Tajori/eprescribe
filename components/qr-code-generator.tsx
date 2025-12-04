"use client";

import { useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { QrCode, Download, Printer } from "lucide-react";
import { Prescription } from "@/lib/store";
import { useLanguage } from "@/lib/i18n";

interface QRCodeGeneratorProps {
  prescription: Prescription;
  onClose: () => void;
}

export function QRCodeGenerator({ prescription, onClose }: QRCodeGeneratorProps) {
  const { t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Generate QR code data
  const generateQRCodeData = () => {
    return JSON.stringify({
      prescriptionId: prescription.id,
      patientId: prescription.patientId,
      timestamp: new Date().toISOString(),
      verificationToken: btoa(`${prescription.id}:${prescription.patientId}:${Date.now()}`)
    });
  };

  // Draw QR code on canvas
  const drawQRCode = () => {
    if (!canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // QR code data
    const data = generateQRCodeData();
    
    // Simple QR code representation (in a real app, you'd use a library like qrcode)
    ctx.fillStyle = "#000";
    ctx.font = "16px monospace";
    ctx.fillText("QR Code Placeholder", 20, 30);
    ctx.fillText("Prescription ID:", 20, 60);
    ctx.fillText(prescription.id.substring(0, 10) + "...", 20, 80);
    ctx.fillText("Patient ID:", 20, 110);
    ctx.fillText(prescription.patientId.substring(0, 10) + "...", 20, 130);
  };

  useEffect(() => {
    drawQRCode();
  }, [prescription]);

  const handleDownload = () => {
    if (!canvasRef.current) return;
    
    const link = document.createElement("a");
    link.download = `prescription-${prescription.id}-qr.png`;
    link.href = canvasRef.current.toDataURL();
    link.click();
  };

  const handlePrint = () => {
    if (!canvasRef.current) return;
    
    const printWindow = window.open("", "", "width=600,height=600");
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>${t("patient.qrCodePrintTitle")}</title>
            <style>
              body { 
                font-family: Arial, sans-serif; 
                text-align: center;
                padding: 20px;
              }
              .header {
                margin-bottom: 20px;
              }
              .qr-container {
                display: inline-block;
                border: 1px solid #ccc;
                padding: 20px;
                margin: 20px 0;
              }
              .info {
                text-align: left;
                max-width: 300px;
                margin: 0 auto;
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>${t("patient.prescriptionPickup")}</h1>
              <p>${t("patient.showToPharmacy")}</p>
            </div>
            <div class="qr-container">
              <img src="${canvasRef.current.toDataURL()}" alt="QR Code" />
            </div>
            <div class="info">
              <p><strong>${t("patient.prescriptionId")}:</strong> ${prescription.id}</p>
              <p><strong>${t("patient.patientId")}:</strong> ${prescription.patientId}</p>
              <p><strong>${t("patient.generatedAt")}:</strong> ${new Date().toLocaleString()}</p>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            {t("patient.pickupQRCode")}
          </CardTitle>
          <CardDescription>
            {t("patient.showToPharmacist")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col items-center">
            <div className="border-4 border-gray-300 rounded-lg p-4 bg-white">
              <canvas 
                ref={canvasRef} 
                width="200" 
                height="200" 
                className="w-48 h-48"
              />
            </div>
            
            <div className="mt-4 text-center">
              <p className="font-medium">{prescription.id}</p>
              <p className="text-sm text-muted-foreground">
                {t("patient.scanAtPharmacy")}
              </p>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-2">
            <Button onClick={handleDownload}>
              <Download className="mr-2 h-4 w-4" />
              {t("patient.download")}
            </Button>
            <Button variant="outline" onClick={handlePrint}>
              <Printer className="mr-2 h-4 w-4" />
              {t("patient.print")}
            </Button>
            <Button variant="secondary" onClick={onClose}>
              {t("patient.close")}
            </Button>
          </div>
          
          <div className="text-sm text-muted-foreground bg-yellow-50 p-3 rounded-lg">
            <p>{t("patient.qrCodeWarning")}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}