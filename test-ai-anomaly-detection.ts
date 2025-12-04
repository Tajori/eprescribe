// Test AI-powered Anomaly Detection
import { 
  createPrescription, 
  getPrescriptions, 
  getActivityLogs,
  calculatePrescriptionAnomalyScore,
  detectDoctorAnomalies,
  detectPharmacyAnomalies,
  detectBlackMarketResale,
  type Prescription,
  type ActivityLog
} from './lib/store.ts';

console.log("🧪 Testing AI-powered Anomaly Detection...\n");

// Test 1: Calculate anomaly score for a normal prescription
console.log("1. Testing normal prescription anomaly scoring...");
const normalPrescription = createPrescription({
  patientId: "patient-1",
  doctorId: "doctor-1",
  facilityId: "facility-1",
  doctorLicenseNumber: "MD-12345",
  facilityCode: "CGH001",
  medications: [
    {
      name: "Amoxicillin",
      dosage: "500mg",
      frequency: "3 times daily",
      duration: "7 days",
      instructions: "Take with food"
    }
  ],
  diagnosis: "Bacterial infection",
  notes: "Standard treatment",
  status: "pending",
  isControlledSubstance: false,
  createdBy: "doctor-1"
});

const normalScore = calculatePrescriptionAnomalyScore(normalPrescription);
console.log(`✅ Normal prescription risk level: ${normalScore.riskLevel} (${normalScore.score}/100)`);
console.log(`   Factors: ${normalScore.factors.length > 0 ? normalScore.factors.join(", ") : "None"}`);

// Test 2: Calculate anomaly score for a high-risk prescription
console.log("\n2. Testing high-risk prescription anomaly scoring...");
const highRiskPrescription = createPrescription({
  patientId: "patient-1",
  doctorId: "doctor-1",
  facilityId: "facility-1",
  doctorLicenseNumber: "MD-12345",
  facilityCode: "CGH001",
  medications: [
    {
      name: "Oxycodone",
      dosage: "10mg",
      frequency: "every 6 hours",
      duration: "3 days",
      instructions: "Severe pain management"
    },
    {
      name: "Xanax",
      dosage: "1mg",
      frequency: "twice daily",
      duration: "5 days",
      instructions: "Anxiety relief"
    },
    {
      name: "Adderall",
      dosage: "20mg",
      frequency: "once daily",
      duration: "10 days",
      instructions: "ADHD treatment"
    }
  ],
  diagnosis: "Multiple conditions",
  notes: "Complex case requiring multiple medications",
  status: "pending",
  isControlledSubstance: true,
  createdBy: "doctor-1"
});

const highRiskScore = calculatePrescriptionAnomalyScore(highRiskPrescription);
console.log(`✅ High-risk prescription risk level: ${highRiskScore.riskLevel} (${highRiskScore.score}/100)`);
console.log(`   Factors: ${highRiskScore.factors.join(", ")}`);

// Test 3: Test doctor anomaly detection
console.log("\n3. Testing doctor anomaly detection...");
const doctorAnomalies = detectDoctorAnomalies("doctor-1", 30);
console.log(`✅ Doctor anomalies found: ${doctorAnomalies.length}`);
doctorAnomalies.forEach((anomaly: { anomalyType: string; details: string; score?: number }) => {
  console.log(`   - ${anomaly.anomalyType}: ${anomaly.details}${anomaly.score ? ` (Score: ${anomaly.score})` : ''}`);
});

// Test 4: Test pharmacy anomaly detection
console.log("\n4. Testing pharmacy anomaly detection...");
const pharmacyAnomalies = detectPharmacyAnomalies("pharmacy-1", 30);
console.log(`✅ Pharmacy anomalies found: ${pharmacyAnomalies.length}`);
pharmacyAnomalies.forEach((anomaly: { anomalyType: string; details: string; score?: number }) => {
  console.log(`   - ${anomaly.anomalyType}: ${anomaly.details}${anomaly.score ? ` (Score: ${anomaly.score})` : ''}`);
});

// Test 5: Test black market detection
console.log("\n5. Testing black market resale detection...");
const blackMarketAnomalies = detectBlackMarketResale("patient-1", 30);
console.log(`✅ Black market anomalies found: ${blackMarketAnomalies.length}`);
blackMarketAnomalies.forEach((anomaly: { anomalyType: string; details: string; score?: number }) => {
  console.log(`   - ${anomaly.anomalyType}: ${anomaly.details}${anomaly.score ? ` (Score: ${anomaly.score})` : ''}`);
});

// Test 6: Check activity logs for suspicious activity
console.log("\n6. Checking activity logs for suspicious detections...");
const activityLogs = getActivityLogs();
const suspiciousLogs = activityLogs.filter((log: ActivityLog) => log.action === "SUSPICIOUS_ACTIVITY");
console.log(`✅ Suspicious activity logs found: ${suspiciousLogs.length}`);
suspiciousLogs.slice(0, 3).forEach((log: ActivityLog) => {
  console.log(`   - ${log.details}`);
});

console.log("\n" + "=".repeat(60));
console.log("🎉 AI-powered Anomaly Detection Tests Completed!");
console.log("📋 Summary:");
console.log(`   • Normal prescription risk: ${normalScore.riskLevel}`);
console.log(`   • High-risk prescription risk: ${highRiskScore.riskLevel}`);
console.log(`   • Doctor anomalies detected: ${doctorAnomalies.length}`);
console.log(`   • Pharmacy anomalies detected: ${pharmacyAnomalies.length}`);
console.log(`   • Black market patterns detected: ${blackMarketAnomalies.length}`);
console.log(`   • Suspicious activities logged: ${suspiciousLogs.length}`);
console.log("=".repeat(60));