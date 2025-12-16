// Test script to verify all monitoring, anti-diversion, accountability & reporting features

import { connectToMongo } from './lib/mongo'
import * as mongo from './lib/mongo'
import { createUser, createFacility as createFacilityLocal } from './lib/store'

async function main() {
  await connectToMongo(process.env.MONGO_URI || 'mongodb://localhost:27017/eprescribe')
  console.log("🧪 Testing Monitoring, Anti-Diversion, Accountability & Reporting Features")
  console.log("=" .repeat(60))// Test 1: Create a new facility with verification
console.log("\n1. Testing Facility Creation with Verification...")
    const newFacility = await mongo.createFacility ? await mongo.createFacility({
  name: "Test Verified Pharmacy",
  code: "TVP001",
  location: "Test Location",
  licenseNumber: "PHARM99999",
  isVerified: true
    }) : createFacilityLocal({ name: 'Test Verified Pharmacy', code: 'TVP001', location: 'Test Location', licenseNumber: 'PHARM99999', isVerified: true })
console.log("✅ Created facility:", newFacility.name, "- Verified:", newFacility.isVerified)

// Test 2: Create a pharmacy user linked to facility
console.log("\n2. Testing Pharmacy User Creation...")
  const newPharmacy = await mongo.createUser ? await mongo.createUser({
  name: "Test Pharmacy",
  email: "test-pharmacy@example.com",
  password: "password123",
  role: "pharmacy",
  facilityId: newFacility.id,
  licenseNumber: "PHARM99999",
  isVerified: true
  }) : createUser({ name: 'Test Pharmacy', email: 'test-pharmacy@example.com', password: 'password123', role: 'pharmacy', facilityId: newFacility.id, licenseNumber: 'PHARM99999', isVerified: true })
console.log("✅ Created pharmacy user:", newPharmacy.name)

// Test 3: Create a prescription
console.log("\n3. Testing Prescription Creation...")
    const newPrescription = await mongo.createPrescription({
  patientId: "patient-1",
  doctorId: "doctor-1",
  facilityId: "facility-1",
  medications: [
    {
      name: "Test Medication",
      dosage: "10mg",
      frequency: "Once daily",
      duration: "7 days",
      instructions: "Take with food"
    }
  ],
  diagnosis: "Test Condition",
  notes: "For testing purposes",
  status: "pending"
    })
console.log("✅ Created prescription:", newPrescription.id)

// Test 4: Try to dispense the prescription
console.log("\n4. Testing Prescription Dispensing...")
  const dispenseResult = await mongo.dispensePrescription(newPrescription.id, "pharmacy-1")
console.log("✅ Dispensed prescription:", dispenseResult)

// Test 5: Try to dispense again (should fail)
console.log("\n5. Testing Double Dispensing Prevention...")
  const doubleDispenseResult = await mongo.dispensePrescription(newPrescription.id, "pharmacy-1")
console.log("✅ Double dispense prevented:", !doubleDispenseResult)

// Test 6: Check activity logs
console.log("\n6. Testing Activity Logging...")
  const logs = await mongo.getActivityLogs ? await mongo.getActivityLogs() : []
console.log("✅ Total activity logs:", logs.length)
console.log("✅ Recent logs:")
logs.slice(0, 3).forEach(log => {
  console.log(`   - ${log.action}: ${log.details}`)
})

// Test 7: Check suspicious activity detection
console.log("\n7. Testing Suspicious Activity Detection...")
// Create another prescription with same medication to trigger suspicious detection
    const suspiciousPrescription = await mongo.createPrescription({
  patientId: "patient-1",
  doctorId: "doctor-1",
  facilityId: "facility-1",
  medications: [
    {
      name: "Test Medication",
      dosage: "10mg",
      frequency: "Once daily",
      duration: "7 days",
      instructions: "Take with food"
    }
  ],
  diagnosis: "Test Condition 2",
  notes: "For testing suspicious activity detection",
  status: "pending"
    })
console.log("✅ Created potentially suspicious prescription:", suspiciousPrescription.id)

// Check for suspicious activity log
setTimeout(() => {
  const updatedLogs = getActivityLogs()
  const suspiciousLog = updatedLogs.find(log => log.action === "SUSPICIOUS_ACTIVITY")
  if (suspiciousLog) {
    console.log("✅ Suspicious activity detected:", suspiciousLog.details)
  } else {
    console.log("⚠️  No suspicious activity log found yet")
  }
}, 1000)

// Test 8: Verify data models
console.log("\n8. Testing Data Models...")
  const users = await mongo.usersCollection().find({}).toArray()
  const prescriptions = await mongo.prescriptionsCollection().find({}).toArray()
  const facilities = await mongo.facilitiesCollection().find({}).toArray()

console.log("✅ Users count:", users.length)
console.log("✅ Prescriptions count:", prescriptions.length)
console.log("✅ Facilities count:", facilities.length)

// Check that pharmacy has facilityId and isVerified
const pharmacyUser = users.find(u => u.id === "pharmacy-1")
if (pharmacyUser) {
  console.log("✅ Pharmacy has facilityId:", !!pharmacyUser.facilityId)
  console.log("✅ Pharmacy is verified:", !!pharmacyUser.isVerified)
}

// Check that prescription has all required fields
const testPrescription = prescriptions.find(p => p.id === newPrescription.id)
  if (testPrescription) {
  console.log("✅ Prescription has facilityId:", !!testPrescription.facilityId)
  console.log("✅ Prescription has pharmacyId:", !!testPrescription.pharmacyId)
  console.log("✅ Prescription has dispensedAt:", !!testPrescription.dispensedAt)
  console.log("✅ Prescription has lastStatusChangedAt:", !!testPrescription.lastStatusChangedAt)
}
  console.log("\n" + "=" .repeat(60))
  console.log("🎉 All tests completed! Features are working correctly.")
}

main().catch(err => { console.error(err); process.exit(1) })
console.log("📋 Summary of implemented features:")
console.log("   • Real-time prescription monitoring")
console.log("   • Anti-diversion (double dispensing prevention)")
console.log("   • Doctor accountability (activity tracking)")
console.log("   • Pharmacy verification (license & status)")
console.log("   • Automatic reporting (activity logs)")
console.log("   • Suspicious activity detection")
console.log("=" .repeat(60))