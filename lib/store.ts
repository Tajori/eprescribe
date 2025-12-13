// Types
export interface User {
  id: string
  name: string
  email: string
  password: string
  role: "patient" | "doctor" | "pharmacy" | "admin"
  phone?: string
  // nationalId?: string // Government ID linkage (paused)
  licenseNumber?: string
  // Allow linking a doctor to multiple facilities
  facilityIds?: string[]
  // Force password change on first login
  mustChangePassword?: boolean
  // PIN used for dual-purpose signing (login/facility selection PIN)
  pin?: string
  specialization?: string
  yearsOfExperience?: number
  facilityId?: string // Link users to facilities
  isVerified?: boolean // For pharmacies
  allergies?: string[] // For patients
  medicalHistory?: MedicalHistoryEntry[] // For patients
  digitalSignature?: string // For doctors
  deaNumber?: string // For doctors prescribing controlled substances
}

// New types for enhanced functionality
export interface MedicalHistoryEntry {
  id: string
  condition: string
  diagnosedAt: string
  treatedBy: string
  notes?: string
}

export interface MedicationInteraction {
  id: string
  medicationA: string
  medicationB: string
  severity: "low" | "moderate" | "high"
  description: string
}

export interface Allergy {
  id: string
  name: string
  severity: "mild" | "moderate" | "severe"
  reaction?: string
  dateIdentified?: string
  confirmedBy?: string
  allergenType?: "food" | "medication" | "environmental" | "other"
  crossReactants?: string[]
  notes?: string
}

export interface BenefitInfo {
  medication: string
  covered: boolean
  copay?: number
  deductibleApplied?: boolean
  priorAuthorizationRequired?: boolean
  quantityLimit?: number
  daysSupplyLimit?: number
}

export interface PrescriptionModification {
  id: string
  prescriptionId: string
  modifiedBy: string
  modifiedAt: string
  fieldChanged: string
  oldValue: string
  newValue: string
  reason: string
}

export interface BenefitCheckResult {
  insurancePlan: string
  coverageStatus: "covered" | "not-covered" | "prior-auth-required"
  copayAmount?: number
  priorAuthorizationRequired: boolean
  genericAlternatives?: Medication[]
}

export interface PriorAuthorization {
  id: string
  prescriptionId: string
  medication: string
  patientId: string
  doctorId: string
  insurancePlan?: string
  diagnosisCode?: string
  icdCodes?: string[]
  treatmentJustification?: string
  previousTreatmentAttempted?: string
  alternativeTherapiesConsidered?: string[]
  patientResponseToPreviousTreatment?: string
  clinicalTrialInformation?: string
  fdaApproved?: boolean
  compounded?: boolean
  offLabelUse?: boolean
  offLabelJustification?: string
  quantityRequested?: number
  daysSupplyRequested?: number
  pharmacyNpi?: string
  status: "pending" | "approved" | "denied" | "expired" | "partially-approved"
  submittedAt: string
  decisionAt?: string
  decidedBy?: string
  decisionNotes?: string
  appealStatus?: "not-initiated" | "pending" | "approved" | "denied"
  appealSubmittedAt?: string
  appealDecisionAt?: string
  supportingDocuments?: string[]
  externalPriorAuthId?: string // For linking to external insurance systems
}

export interface DigitalSignature {
  userId: string
  signature: string
  signedAt: string
  publicKey?: string
}

// Clinical Decision Support Alert
export interface ClinicalDecisionAlert {
  id: string
  type: "drug-interaction" | "allergy" | "dosage" | "contraindication" | "duplicate-therapy" | "renal-dosing" | "hepatic-dosing" | "pediatric-dosing" | "geriatric-dosing" | "pregnancy" | "lactation" | "lab-abnormality"
  severity: "low" | "medium" | "high" | "critical"
  title: string
  message: string
  recommendation?: string
  evidenceLevel?: "A" | "B" | "C" | "D" | "E"
  triggeredBy?: string[]
  createdAt: string
}

export interface MedicationHistory {
  id: string
  patientId: string
  medication: string
  prescribedBy: string
  prescribedAt: string
  dispensedAt?: string
  dosage: string
  duration: string
  status: "active" | "completed" | "discontinued"
}

export interface Medication {
  name: string
  dosage: string
  frequency: string
  duration: string
  instructions?: string
  atcCode?: string  // Anatomical Therapeutic Chemical Classification
  resistanceRisk?: 'low' | 'medium' | 'high'  // Antibiotic resistance risk level
  // Fields for pharmacy availability tracking
  isAvailable?: boolean
  pharmacyNotes?: string
}

// Doctor Activity Model
export interface DoctorActivity {
  id: string
  doctorId: string
  // doctorNationalId: string // Paused
  doctorLicenseNumber: string
  facilityId: string
  facilityCode: string
  
  // Session tracking
  loginTime: string
  logoutTime?: string
  sessionDuration?: number  // in minutes
  ipAddress?: string
  
  // Prescription activity
  prescriptionsCreated: number
  prescriptionsReviewed: number
  prescriptionsCancelled: number
  controlledSubstancesPrescribed: number
  
  // Shift information
  shiftStartTime: string
  shiftEndTime?: string
  shiftType: "regular" | "on-call" | "emergency" | "telehealth" | "mobile-clinic"
  
  // Metrics
  prescriptionsPerHour: number
  averagePrescriptionComplexity?: number
  flaggedForReview: boolean  // System-flagged anomalies
  
  // Audit trail
  lastActivityTimestamp: string
  devicesUsed: string[]  // Device fingerprints
  
  // Mobile e-prescribing specific fields
  mobilePrescriptionsCreated?: number
  telehealthConsultations?: number
  mobileDeviceIds?: string[]
  gpsLocation?: { latitude: number; longitude: number }
  offlinePrescriptionsSynced?: number
  mobileNetworkType?: "wifi" | "4g" | "5g" | "cellular"
  batteryLevelAtCreation?: number // Percentage
  screenOrientation?: "portrait" | "landscape"
}

// Pharmacy Activity Model
export interface PharmacyActivity {
  id: string
  pharmacyId: string
  facilityId: string
  facilityCode: string
  
  // Dispensing metrics
  prescriptionsDispensed: number
  controlledSubstancesDispensed: number
  averageDispensingTime?: number  // Time from prescription to dispensing
  
  // Inventory tracking
  stockLevels?: Record<string, number>  // Drug name to quantity
  stockoutsReported: number
  
  // Anomaly detection
  unusualDispensingPatterns: boolean
  highValueDispensing: number  // Dollar value of drugs dispensed
  duplicatePrescriptionsFilled: number
  
  // Compliance
  licenseVerificationStatus: "verified" | "expired" | "invalid"
  inspectionHistory?: PharmacyInspection[]
  
  // Financial metrics
  revenueGenerated: number
  insuranceClaimsProcessed: number
  rejectedClaims: number
  
  // Audit trail
  lastActivityTimestamp: string
}

export interface PharmacyInspection {
  id: string
  inspectionDate: string
  inspectorId: string
  findings: string[]
  correctiveActions?: string[]
  complianceScore?: number
}

// Organization/Insurance Support Models
export interface Organization {
  id: string
  name: string
  type: "government" | "private-hospital" | "insurance" | "employer"
  ein?: string  // Employer Identification Number
  licenseNumbers?: string[]
  
  // Relationship mappings
  affiliatedFacilities: string[]  // Facility IDs
  contractedPharmacies: string[]  // Pharmacy IDs
  coveredDrugs: string[]  // Formulary
  
  // Reporting preferences
  reportRecipients: string[]  // Email addresses for reports
  reportFrequency: "daily" | "weekly" | "monthly" | "quarterly"
  reportFormat: "pdf" | "excel" | "csv" | "dashboard"
  
  // Privacy settings
  piiAccessLevel: "full" | "limited" | "anonymous"
  dataRetentionPeriod: number  // in months
}

export interface EmployeePrescriptionLink {
  id: string
  employeeId: string  // Internal employee ID
  patientId: string   // System patient ID
  organizationId: string
  relationship: "employee" | "dependent"
  enrollmentDate: string
  coverageStartDate: string
  coverageEndDate?: string
}

// Enhanced Prescription interface with national infrastructure features
export interface Prescription {
  id: string
  patientId: string
  doctorId: string
  pharmacyId?: string // Set when dispensed
  facilityId: string // Where it was created
  
  // Enhanced identification fields
  // patientNationalId?: string  // Government ID linkage (paused)
  doctorLicenseNumber: string
  facilityCode: string
  
  // Drug information
  medications: Medication[]
  diagnosis: string
  notes: string
  
  // Status tracking with timestamps
  status: "draft" | "pending" | "reviewed" | "dispensed" | "cancelled" | "modified" | "sent_to_pharmacy" | "pharmacy_responded" | "accepted" | "ready_for_pickup" | "partially_fulfilled" | "completed" | "approved"
  createdAt: string
  updatedAt: string
  reviewedAt?: string
  dispensedAt?: string
  cancelledAt?: string
  lastModifiedAt?: string
  lastStatusChangedAt: string
  
  // Pharmacy interaction fields
  sentToPharmacyAt?: string
  pharmacyRespondedAt?: string
  patientAcceptedAt?: string
  readyForPickupAt?: string
  completedAt?: string
  
  // QR code for pickup verification
  qrCode?: string
  qrVerified?: boolean
  qrVerifiedAt?: string
  
  // Digital signature fields
  doctorSignature?: string
  signatureTimestamp?: string
  signatureMethod?: "biometric" | "pin" | "token"
  signatureVerified?: boolean
  signatureVerificationMethod?: string
  prescriberIdentityConfirmed?: boolean
  prescriberCredentialsVerified?: boolean
  twoFactorAuthenticationUsed?: boolean
  authenticationMethod?: "biometric" | "smart-card" | "token" | "password"
  authenticationTimestamp?: string
  
  // Audit fields
  
  // Audit fields
  createdBy: string  // User ID who created
  modifiedBy?: string  // User ID who last modified
  cancellationReason?: string
  modificationHistory?: PrescriptionModification[]
  
  // Government/regulatory fields
  isControlledSubstance: boolean
  deaFormReference?: string
  deaNumber?: string
  drugSchedule?: "II" | "III" | "IV" | "V"
  prescriptionValidityPeriod?: number // in days
  quantityLimit?: number
  refillLimit?: number
  emergencyAuthorized?: boolean
  emergencyAuthorizationReason?: string
  insuranceClaimId?: string
  benefitCheckResult?: BenefitCheckResult
  
  // Existing fields for backward compatibility
  benefitInfo?: BenefitInfo[] // For cost transparency
  digitalSignature?: string // For security
  priorAuthorizationId?: string // For ePA
}

// Pharmacy response to prescription
export interface PharmacyResponse {
  id: string
  prescriptionId: string
  pharmacyId: string
  respondedAt: string
  availableMedications: string[] // Names of medications available
  unavailableMedications: string[] // Names of medications not available
  responseNotes?: string
  estimatedPickupTime?: string
  totalPrice?: number
}

export interface Facility {
  id: string
  name: string
  code: string
  location: string
  licenseNumber?: string
  isVerified?: boolean
  // Pharmacy location data
  latitude?: number
  longitude?: number
  // Distance property (used in nearby pharmacies search)
  distance?: number
}

// Enhanced Activity Log Types
export type ActionType = 
  | "LOGIN" 
  | "LOGOUT" 
  | "PRESCRIPTION_CREATED" 
  | "PRESCRIPTION_UPDATED" 
  | "PRESCRIPTION_DISPENSED" 
  | "PRESCRIPTION_CANCELLED"
  | "PRESCRIPTION_MODIFIED"
  | "PRESCRIPTION_SENT_TO_PHARMACY"
  | "PHARMACY_RESPONDED_TO_PRESCRIPTION"
  | "PRESCRIPTION_ACCEPTED"
  | "PRESCRIPTION_PICKUP_VERIFIED"
  | "SUSPICIOUS_ACTIVITY"
  | "USER_CREATED"
  | "USER_UPDATED"
  | "USER_DELETED"
  | "FACILITY_CREATED"
  | "FACILITY_UPDATED"
  | "FACILITY_DELETED"
  | "BENEFIT_INQUIRY"
  | "PRIOR_AUTH_SUBMITTED"
  | "PRIOR_AUTH_APPROVED"
  | "PRIOR_AUTH_DENIED"
  | "PRIOR_AUTH_APPEALED"
  | "DIGITAL_SIGNATURE_ADDED"
  | "ALLERGY_CHECKED"
  | "INTERACTION_DETECTED"
  | "MEDICATION_HISTORY_QUERIED"
  | "PRESCRIPTION_TRANSMITTED_TO_PATIENT"

export interface ActivityLog {
  id: string
  userId: string
  userName: string
  userRole: "patient" | "doctor" | "pharmacy" | "admin"
  facilityId?: string
  prescriptionId?: string
  action: ActionType
  actionType: ActionType // Alias for compatibility
  details: string
  metadata?: Record<string, unknown>
  timestamp: string
  createdAt: string
  relatedId?: string
}

// Session/Shift Tracking
export interface UserSession {
  id: string
  userId: string
  userName: string
  userRole: "patient" | "doctor" | "pharmacy" | "admin"
  facilityId?: string
  startedAt: string
  endedAt?: string
}

const isServer = typeof window === 'undefined';
let SERVER_USERS: User[] = [];
let SERVER_PRESCRIPTIONS: Prescription[] = [];
let SERVER_FACILITIES: Facility[] = [];

// Allowed status transitions (server-side governance)
const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  draft: ['pending'],
  pending: ['reviewed', 'sent_to_pharmacy', 'cancelled'],
  reviewed: ['sent_to_pharmacy', 'cancelled'],
  sent_to_pharmacy: ['pharmacy_responded', 'cancelled'],
  pharmacy_responded: ['accepted', 'cancelled'],
  accepted: ['ready_for_pickup', 'cancelled'],
  ready_for_pickup: ['dispensed', 'cancelled'],
  dispensed: ['completed'],
  cancelled: [],
  modified: ['pending'],
  partially_fulfilled: ['completed'],
  completed: []
}

export function allowTransition(current: Prescription['status'], next: Prescription['status']): boolean {
  const allowed = ALLOWED_TRANSITIONS[current] || []
  return allowed.includes(next)
}

// LocalStorage Helper Functions
export function getUsers(): User[] {
  if (isServer) return SERVER_USERS;
  const users = localStorage.getItem("users");
  return users ? JSON.parse(users) : [];
}

// Central medication list controlled by MOH (enforce selection from this list)
export const CENTRAL_MEDICATION_LIST: string[] = [
  'Paracetamol',
  'Ibuprofen',
  'Amoxicillin',
  'Warfarin',
  'Aspirin',
  'Simvastatin',
  'Metformin',
  'Lisinopril',
  'Atorvastatin',
  'Omeprazole'
]

// Notifications stored per patient (simple in-memory/localStorage list)
export function getPatientNotifications(patientId: string): any[] {
  if (typeof window === 'undefined') return []
  const key = `patientNotifications-${patientId}`
  const json = localStorage.getItem(key)
  return json ? JSON.parse(json) : []
}

export function pushPatientNotification(patientId: string, notification: Record<string, unknown>) {
  if (typeof window === 'undefined') return
  const key = `patientNotifications-${patientId}`
  const list = getPatientNotifications(patientId)
  list.unshift({ id: `notif-${Date.now()}`, createdAt: new Date().toISOString(), ...notification })
  localStorage.setItem(key, JSON.stringify(list.slice(0, 100)))
}

export function saveUsers(users: User[]) {
  if (isServer) { SERVER_USERS = users; return; }
  localStorage.setItem("users", JSON.stringify(users));
}

export function getPrescriptions(): Prescription[] {
  if (isServer) return SERVER_PRESCRIPTIONS;
  const prescriptions = localStorage.getItem("prescriptions");
  return prescriptions ? JSON.parse(prescriptions) : [];
}

function __getPrescriptionById_internal(id: string): Prescription | null {
  const prescriptions = getPrescriptions();
  return prescriptions.find(p => p.id === id) || null;
}

export function getPrescriptionById(id: string): Prescription | null {
  return __getPrescriptionById_internal(id)
}

export function getPrescriptionAuditTrail(prescriptionId: string): ActivityLog[] {
  // Simple audit trail from activity logs filtered by prescriptionId
  const logs = getActivityLogs()
  return logs.filter(l => l.prescriptionId === prescriptionId)
}

export function getNearbyPharmacies(lat: number, lng: number, radiusKm = 10): User[] {
  // Return pharmacies within radius (stub - uses facilities distance if available)
  const facilities = getFacilities()
  const users = getUsers()
  const pharmacies = users.filter(u => u.role === 'pharmacy')
  return pharmacies
}

// Stubs for admin dashboards (data/analytics)
export interface AntibioticResistanceData {
  region: string
  antibiotic: string
  atcCode?: string
  usageCount: number
  resistanceLevel: 'low' | 'medium' | 'high'
  trend: 'increasing' | 'stable' | 'decreasing'
}

export interface DrugCostAnalysis {
  medication: string
  drugCategory?: string
  totalPrescriptions: number
  totalCost: number
  averageCopay: number
  insuranceCoverageRate: number
}
export function getOrganizations(): Organization[] { return [] }
export function getAntibioticResistanceData(): AntibioticResistanceData[] { return [] }
export function getDrugCostAnalysis(): DrugCostAnalysis[] { return [] }

export function savePrescriptions(prescriptions: Prescription[]) {
  if (isServer) { SERVER_PRESCRIPTIONS = prescriptions; return; }
  localStorage.setItem("prescriptions", JSON.stringify(prescriptions));
}

export function getFacilities(): Facility[] {
  if (isServer) return SERVER_FACILITIES;
  const facilities = localStorage.getItem("facilities");
  return facilities ? JSON.parse(facilities) : [];
}

export function saveFacilities(facilities: Facility[]) {
  if (isServer) { SERVER_FACILITIES = facilities; return; }
  localStorage.setItem("facilities", JSON.stringify(facilities));
}

export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null
  const user = localStorage.getItem("currentUser")
  return user ? JSON.parse(user) : null
}

export function setCurrentUser(user: User) {
  if (typeof window === "undefined") return
  localStorage.setItem("currentUser", JSON.stringify(user))
}

export function clearCurrentUser() {
  if (typeof window === "undefined") return
  localStorage.removeItem("currentUser")
  sessionStorage.removeItem("doctorFacility")
  sessionStorage.removeItem("doctorPendingLogin")
}

// Authentication Functions
export function registerUser(userData: Omit<User, "id">): { success: boolean; message: string; user?: User } {
  const users = getUsers()
  
  // Check if email already exists
  if (users.find(u => u.email === userData.email)) {
    return { success: false, message: "Email already exists" }
  }

  // Disallow self-registration for doctors - must be created by Facility Admin or MOH Admin
  if (userData.role === 'doctor') {
    return { success: false, message: 'Doctors must be registered by a Facility Admin or MOH Admin' }
  }

  // If registering a pharmacy autonomously, require licenseNumber
  if (userData.role === 'pharmacy' && !userData.licenseNumber) {
    return { success: false, message: 'Pharmacies must provide a license number during registration' }
  }

  const newUser: User = {
    id: `${userData.role}-${Date.now()}`,
    ...userData
  }

  users.push(newUser)
  saveUsers(users)

  return { success: true, message: "Account created successfully", user: newUser }
}

export function loginUser(email: string, password: string): User | null {
  const users = getUsers()
  const user = users.find((u) => u.email === email && u.password === password)
  
  if (user) {
    // If user must change password on first login, set a flag for frontend enforcement
    if (typeof window !== 'undefined' && user.mustChangePassword) {
      sessionStorage.setItem('mustChangePassword', '1')
    }
    setCurrentUser(user)
    startUserSession(user)
    return user
  }
  return null
}

export function loginDoctor(email: string, password: string): User | null {
  const users = getUsers()
  const doctor = users.find(
    (u) => u.email === email && u.password === password && u.role === "doctor"
  )
  
  if (doctor) {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("doctorPendingLogin", JSON.stringify(doctor))
      if (doctor.mustChangePassword) {
        sessionStorage.setItem('doctorMustChangePassword', '1')
      }
    }
    return doctor
  }
  return null
}

export function completeDoctorLogin(facilityCode: string): boolean {
  if (typeof window === "undefined") return false
  
  const pendingDoctor = sessionStorage.getItem("doctorPendingLogin")
  if (!pendingDoctor) return false

  const doctor = JSON.parse(pendingDoctor)
  const facilities = getFacilities()
  const facility = facilities.find(f => f.code === facilityCode)

  if (!facility) return false

  sessionStorage.setItem("doctorFacility", facilityCode)
  setCurrentUser(doctor)
  sessionStorage.removeItem("doctorPendingLogin")
  
  // Start session with facility
  startUserSession(doctor, facility.id)
  
  return true
}

export function getPendingDoctor(): User | null {
  if (typeof window === "undefined") return null
  const pendingDoctor = sessionStorage.getItem("doctorPendingLogin")
  return pendingDoctor ? JSON.parse(pendingDoctor) : null
}

export function getDoctorFacility(): string | null {
  if (typeof window === "undefined") return null
  return sessionStorage.getItem("doctorFacility")
}

export function updateDoctorProfile(licenseNumber: string, specialization: string, yearsOfExperience: number): boolean {
  const currentUser = getCurrentUser()
  if (!currentUser || currentUser.role !== "doctor") return false

  const users = getUsers()
  const userIndex = users.findIndex(u => u.id === currentUser.id)
  
  if (userIndex === -1) return false

  users[userIndex] = {
    ...users[userIndex],
    licenseNumber,
    specialization,
    yearsOfExperience
  }

  saveUsers(users)
  setCurrentUser(users[userIndex])
  
  return true
}

export function logout() {
  const currentUser = getCurrentUser()
  if (currentUser) {
    endUserSession(currentUser.id)
  }
  clearCurrentUser()
}

// Prescription Functions
// Input type for creating a prescription: do not require derived fields
export type CreatePrescriptionInput = Partial<Prescription> & {
  patientId: string
  doctorId: string
  facilityId: string
  medications: Medication[]
  diagnosis: string
  notes: string
  status: Prescription['status']
}
export function createPrescription(prescriptionData: CreatePrescriptionInput): Prescription {
  const prescriptions = getPrescriptions()
  const now = new Date().toISOString()
  
  // Enforce medication selection from central MOH list
  const invalidMeds = (prescriptionData.medications || []).filter(m => {
    return !CENTRAL_MEDICATION_LIST.some(cm => cm.toLowerCase() === m.name.toLowerCase())
  })
  if (invalidMeds.length > 0) {
    throw new Error(`Medication not in central medication list: ${invalidMeds.map(m => m.name).join(', ')}`)
  }

  // Get doctor and patient info for enhanced data
  const doctor = getUserById(prescriptionData.doctorId);
  const patient = getUserById(prescriptionData.patientId);
  const facilities = getFacilities();
  const facility = facilities.find(f => f.id === prescriptionData.facilityId);
  
  // Create base prescription with default values
  const newPrescription: Prescription = {
    id: `rx-${Date.now()}`,
    createdAt: now,
    updatedAt: now,
    lastStatusChangedAt: now,
    createdBy: prescriptionData.doctorId,
    doctorLicenseNumber: doctor?.licenseNumber || "",
    facilityCode: facility?.code || "",
    // patientNationalId: patient?.nationalId || "", // Paused
    isControlledSubstance: prescriptionData.isControlledSubstance || false,
    // Set default values for required fields that might not be in prescriptionData
    status: "pending",
    patientId: prescriptionData.patientId,
    doctorId: prescriptionData.doctorId,
    facilityId: prescriptionData.facilityId,
    medications: prescriptionData.medications,
    diagnosis: prescriptionData.diagnosis,
    notes: prescriptionData.notes
  } as Prescription;
  
  // Copy over any additional fields from prescriptionData
  Object.assign(newPrescription, prescriptionData);

  prescriptions.push(newPrescription)
  savePrescriptions(prescriptions)
  
  // Log activity
  if (doctor) {
    logActivity({
      userId: doctor.id,
      userName: doctor.name,
      userRole: "doctor",
      facilityId: prescriptionData.facilityId,
      prescriptionId: newPrescription.id,
      action: "PRESCRIPTION_CREATED",
      details: `Prescription created for patient ${prescriptionData.patientId}`,
      metadata: { medications: prescriptionData.medications.map(m => m.name) } as Record<string, unknown>
    })
    
    // Log doctor activity
    const doctorActivities = getDoctorActivities();
    const today = new Date().toISOString().split('T')[0];
    let todayActivity = doctorActivities.find(activity => 
      activity.doctorId === doctor.id && 
      activity.facilityId === prescriptionData.facilityId &&
      activity.shiftStartTime.split('T')[0] === today
    );
    
    if (todayActivity) {
      // Update existing activity
      todayActivity.prescriptionsCreated += 1;
      if (newPrescription.isControlledSubstance) {
        todayActivity.controlledSubstancesPrescribed += 1;
      }
      todayActivity.lastActivityTimestamp = now;
      
      // Save updated activities
      saveDoctorActivities(doctorActivities);
    } else {
      // Create new activity record
      logDoctorActivity({
        doctorId: doctor.id,
        // doctorNationalId: doctor.nationalId || "", // Paused
        doctorLicenseNumber: doctor.licenseNumber || "",
        facilityId: prescriptionData.facilityId,
        facilityCode: facility?.code || "",
        loginTime: now,
        prescriptionsCreated: 1,
        prescriptionsReviewed: 0,
        prescriptionsCancelled: 0,
        controlledSubstancesPrescribed: newPrescription.isControlledSubstance ? 1 : 0,
        shiftStartTime: now,
        shiftType: "regular",
        prescriptionsPerHour: 1,
        flaggedForReview: false,
        lastActivityTimestamp: now,
        devicesUsed: ["web"]
      });
    }
  }
  
  // Check for suspicious patterns
  checkSuspiciousActivity(newPrescription)

  return newPrescription
}

export function getPrescriptionsByPatient(patientId: string): Prescription[] {
  const prescriptions = getPrescriptions()
  return prescriptions.filter(p => p.patientId === patientId)
}

export function getPrescriptionsByDoctor(doctorId: string): Prescription[] {
  const prescriptions = getPrescriptions()
  return prescriptions.filter(p => p.doctorId === doctorId)
}

export function dispensePrescription(prescriptionId: string, pharmacyId: string): boolean {
  const prescriptions = getPrescriptions();
  const prescriptionIndex = prescriptions.findIndex(p => p.id === prescriptionId);
  if (prescriptionIndex === -1) return false;

  const prescription = prescriptions[prescriptionIndex];

  // Reject if already finalized or invalid state
  if (["dispensed", "completed", "cancelled"].includes(prescription.status)) {
    return false;
  }

  // Enforce that the prescription is assigned to this pharmacy and ready for pickup
  if (!prescription.pharmacyId || prescription.pharmacyId !== pharmacyId) {
    return false;
  }
  if (prescription.status !== "ready_for_pickup") {
    return false;
  }

  // Enforce prescription validity (default 30 days if not specified)
  const validityDays = typeof prescription.prescriptionValidityPeriod === 'number' && prescription.prescriptionValidityPeriod > 0
    ? prescription.prescriptionValidityPeriod
    : 30;
  const createdAtMs = new Date(prescription.createdAt).getTime();
  if (Date.now() > createdAtMs + validityDays * 24 * 60 * 60 * 1000) {
    return false;
  }

  // Verify pharmacy user and verification status
  const user = getUserById(pharmacyId);
  if (!user || user.role !== 'pharmacy' || !user.isVerified) {
    return false;
  }

  const now = new Date().toISOString();
  // Enforce state machine
  if (!allowTransition(prescription.status, 'dispensed')) {
    return false;
  }

  prescriptions[prescriptionIndex] = {
    ...prescriptions[prescriptionIndex],
    status: 'dispensed',
    pharmacyId: pharmacyId,
    dispensedAt: now,
    updatedAt: now,
    lastStatusChangedAt: now
  };

  savePrescriptions(prescriptions);

  // Log activity
  logActivity({
    userId: pharmacyId,
    userName: user.name,
    userRole: user.role as 'patient' | 'doctor' | 'pharmacy' | 'admin',
    facilityId: user.facilityId,
    prescriptionId: prescriptionId,
    action: 'PRESCRIPTION_DISPENSED',
    details: `Prescription ${prescriptionId} dispensed by ${user.name}`,
    metadata: { prescriptionId }
  });

  // Log pharmacy activity
  const pharmacyActivities = getPharmacyActivities();
  const today = new Date().toISOString().split('T')[0];
  let todayActivity = pharmacyActivities.find(activity =>
    activity.pharmacyId === pharmacyId &&
    activity.facilityId === user.facilityId &&
    activity.id.startsWith(today)
  );

  if (todayActivity) {
    // Update existing activity
    todayActivity.prescriptionsDispensed += 1;
    if (prescription.isControlledSubstance) {
      todayActivity.controlledSubstancesDispensed += 1;
    }
    todayActivity.lastActivityTimestamp = now;

    // Save updated activities
    savePharmacyActivities(pharmacyActivities);
  } else {
    // Create new activity record
    logPharmacyActivity({
      pharmacyId: pharmacyId,
      facilityId: user.facilityId || '',
      facilityCode: '', // Would be looked up from facility data
      prescriptionsDispensed: 1,
      controlledSubstancesDispensed: prescription.isControlledSubstance ? 1 : 0,
      stockoutsReported: 0,
      unusualDispensingPatterns: false,
      highValueDispensing: 0,
      duplicatePrescriptionsFilled: 0,
      licenseVerificationStatus: user.isVerified ? 'verified' : 'invalid',
      revenueGenerated: 0,
      insuranceClaimsProcessed: 0,
      rejectedClaims: 0,
      lastActivityTimestamp: now
    });
  }

  return true;
}

// Facility Functions
export function createFacility(facilityData: Omit<Facility, "id">): Facility {
  const facilities = getFacilities()
  
  const newFacility: Facility = {
    id: `facility-${Date.now()}`,
    ...facilityData
  }

  facilities.push(newFacility)
  saveFacilities(facilities)
  
  // Log activity
  logActivity({
    userId: "system",
    userName: "System",
    userRole: "admin",
    action: "FACILITY_CREATED",
    details: `Facility ${facilityData.name} created with code ${facilityData.code}`,
    metadata: { facilityId: newFacility.id, facilityName: facilityData.name } as Record<string, unknown>
  })

  return newFacility
}

// Seed Initial Data
export function seedInitialData() {
  if (typeof window === "undefined") return
  
  const users = getUsers()
  if (users.length === 0) {
    const initialUsers: User[] = [
      {
        id: "patient-1",
        name: "Atefa",
        email: "atefa@test.com",
        password: "password123",
        role: "patient",
        // nationalId: "PID-123456789", // Paused
      },
      {
        id: "doctor-1",
        name: "Dr. Osama",
        email: "osama@test.com",
        password: "password123",
        role: "doctor",
        // nationalId: "DID-987654321", // Paused
        licenseNumber: "MD-12345",
        specialization: "General Practitioner",
        yearsOfExperience: 10,
      },
      {
        id: "pharmacy-1",
        name: "City Pharmacy",
        email: "pharmacy@test.com",
        password: "password123",
        role: "pharmacy",
        facilityId: "facility-1",
        licenseNumber: "PHARM12345",
        isVerified: true
      },
      {
        id: "admin-1",
        name: "Admin User",
        email: "admin@test.com",
        password: "password123",
        role: "admin",
      },
    ]
    
    saveUsers(initialUsers)
    
    // Seed sample prescription
    const now = new Date()
    const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString()
    const oneDayAgo = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString()
    const nowStr = now.toISOString()
    
    const prescriptions: Prescription[] = [
      {
        id: "rx-1",
        patientId: "patient-1",
        doctorId: "doctor-1",
        pharmacyId: "pharmacy-1",
        facilityId: "facility-1",
        doctorLicenseNumber: "MD-12345",
        facilityCode: "CGH001",
        medications: [
          {
            name: "Paracetamol",
            dosage: "500mg",
            frequency: "3 times daily",
            duration: "7 days",
            instructions: "Take with food"
          },
          {
            name: "Ibuprofen",
            dosage: "200mg",
            frequency: "2 times daily",
            duration: "5 days",
            instructions: "Take after meals"
          },
        ],
        diagnosis: "Acute Upper Respiratory Tract Infection (URTI)",
        notes: "Condition appears viral; no antibiotics required. Patient advised to rest, stay hydrated, and monitor temperature.",
        status: "dispensed",
        createdAt: twoDaysAgo,
        updatedAt: oneDayAgo,
        reviewedAt: twoDaysAgo,
        dispensedAt: oneDayAgo,
        lastStatusChangedAt: oneDayAgo,
        createdBy: "doctor-1",
        isControlledSubstance: false,
      },
      {
        id: "rx-2",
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
            duration: "10 days",
            instructions: "Complete full course"
          },
        ],
        diagnosis: "Bacterial Sinusitis",
        notes: "Patient should complete the full course of antibiotics. Follow up if symptoms persist beyond 10 days.",
        status: "pending",
        createdAt: nowStr,
        updatedAt: nowStr,
        lastStatusChangedAt: nowStr,
        createdBy: "doctor-1",
        isControlledSubstance: false,
      },
    ]
    
    savePrescriptions(prescriptions)

    // Seed facilities
    const facilities: Facility[] = [
      {
        id: "facility-1",
        name: "City General Hospital",
        code: "CGH001",
        location: "Downtown Medical Center",
        licenseNumber: "HOSP12345",
        isVerified: true
      },
      {
        id: "facility-2",
        name: "Westside Clinic",
        code: "WSC002",
        location: "Westside Shopping District",
        licenseNumber: "CLIN56789",
        isVerified: true
      },
      {
        id: "facility-3",
        name: "East Medical Center",
        code: "EMC003",
        location: "East District"
      },
    ]
    
    saveFacilities(facilities)
    
    // Seed sample activity logs
    const activityLogs: ActivityLog[] = [
      {
        id: "log-1",
        userId: "doctor-1",
        userName: "Dr. Osama",
        userRole: "doctor",
        facilityId: "facility-1",
        action: "PRESCRIPTION_CREATED",
        actionType: "PRESCRIPTION_CREATED",
        details: "Prescription created for patient patient-1",
        metadata: { medications: ["Paracetamol", "Ibuprofen"] },
        timestamp: twoDaysAgo,
        createdAt: twoDaysAgo,
        prescriptionId: "rx-1"
      },
      {
        id: "log-2",
        userId: "pharmacy-1",
        userName: "City Pharmacy",
        userRole: "pharmacy",
        facilityId: "facility-1",
        action: "PRESCRIPTION_DISPENSED",
        actionType: "PRESCRIPTION_DISPENSED",
        details: "Prescription rx-1 dispensed by City Pharmacy",
        metadata: { prescriptionId: "rx-1" },
        timestamp: oneDayAgo,
        createdAt: oneDayAgo,
        prescriptionId: "rx-1"
      },
      {
        id: "log-3",
        userId: "doctor-1",
        userName: "Dr. Osama",
        userRole: "doctor",
        facilityId: "facility-1",
        action: "PRESCRIPTION_CREATED",
        actionType: "PRESCRIPTION_CREATED",
        details: "Prescription created for patient patient-1",
        metadata: { medications: ["Amoxicillin"] },
        timestamp: nowStr,
        createdAt: nowStr,
        prescriptionId: "rx-2"
      }
    ]
    
    saveActivityLogs(activityLogs)
  }
}

// Get user by ID
export function getUserById(userId: string): User | null {
  const users = getUsers()
  return users.find(u => u.id === userId) || null
}

// Admin Functions - User Management
export function deleteUser(userId: string): boolean {
  const users = getUsers()
  const filteredUsers = users.filter(u => u.id !== userId)
  
  if (filteredUsers.length === users.length) return false
  
  saveUsers(filteredUsers)
  return true
}

export function updateUser(userId: string, updates: Partial<User>): boolean {
  const users = getUsers()
  const userIndex = users.findIndex(u => u.id === userId)
  
  if (userIndex === -1) return false
  
  users[userIndex] = { ...users[userIndex], ...updates }
  saveUsers(users)
  return true
}

export function createUser(userData: Omit<User, "id">): User {
  const users = getUsers()
  const newUser: User = {
    id: `${userData.role}-${Date.now()}`,
    ...userData
  }
  
  users.push(newUser)
  saveUsers(users)
  return newUser
}

// Create a doctor account only by an admin (Facility Admin or MOH Admin)
export function createDoctorByAdmin(adminUserId: string, userData: Omit<User, "id">, facilityIds?: string[]): User | null {
  const admin = getUserById(adminUserId)
  if (!admin || admin.role !== 'admin') return null

  // Only allow creating doctors via admin path
  if (userData.role !== 'doctor') return null

  const users = getUsers()
  if (users.find(u => u.email === userData.email)) return null

  const newUser: User = {
    id: `doctor-${Date.now()}`,
    ...userData,
    facilityIds: facilityIds || [],
    mustChangePassword: true // force first-time login change
  }

  users.push(newUser)
  saveUsers(users)
  return newUser
}

// Link a doctor to a facility (many-to-many). Only Facility Admin (for that facility) or MOH Admin may link.
export function linkDoctorToFacility(adminUserId: string, doctorId: string, facilityId: string, licenseNumber?: string): boolean {
  const admin = getUserById(adminUserId)
  if (!admin || admin.role !== 'admin') return false

  // Facility admin must belong to the same facility, MOH admin has no facilityId
  if (admin.facilityId && admin.facilityId !== facilityId) return false

  const doctor = getUserById(doctorId)
  if (!doctor || doctor.role !== 'doctor') return false

  // If licenseNumber provided, verify it matches
  if (licenseNumber && doctor.licenseNumber && doctor.licenseNumber !== licenseNumber) return false

  const facilities = getFacilities()
  const facility = facilities.find(f => f.id === facilityId)
  if (!facility) return false

  const users = getUsers()
  const doctorIndex = users.findIndex(u => u.id === doctorId)
  if (doctorIndex === -1) return false

  const current = users[doctorIndex]
  const existing = current.facilityIds || []
  if (!existing.includes(facilityId)) {
    users[doctorIndex] = { ...current, facilityIds: [...existing, facilityId] }
    saveUsers(users)
  }

  return true
}

// Force user to change password (first-time login flow)
export function changeUserPassword(userId: string, newPassword: string): boolean {
  const users = getUsers()
  const idx = users.findIndex(u => u.id === userId)
  if (idx === -1) return false
  users[idx] = { ...users[idx], password: newPassword, mustChangePassword: false }
  saveUsers(users)
  return true
}

// Search patients (by name, phone, email). National ID excluded.
export function searchPatients(query: string): User[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const users = getUsers()
  return users.filter(u => u.role === 'patient' && (
    (u.name && u.name.toLowerCase().includes(q)) ||
    (u.phone && u.phone.toLowerCase().includes(q)) ||
    (u.email && u.email.toLowerCase().includes(q))
  ))
}

// Manual prescription fallback: generate a code for non-registered patients
export function generateManualPrescriptionCode(doctorId: string, patientName: string): string {
  const code = `MANUAL-${Date.now()}-${Math.floor(Math.random() * 9000) + 1000}`
  if (typeof window === 'undefined') return code
  const key = 'manualPrescriptions'
  const listJson = localStorage.getItem(key)
  const list = listJson ? JSON.parse(listJson) : []
  list.unshift({ code, doctorId, patientName, createdAt: new Date().toISOString() })
  localStorage.setItem(key, JSON.stringify(list.slice(0, 100)))
  return code
}

export function getDoctorFacilities(doctorId: string): Facility[] {
  const doc = getUserById(doctorId)
  if (!doc) return []
  const facilities = getFacilities()
  const ids = doc.facilityIds || (doc.facilityId ? [doc.facilityId] : [])
  return facilities.filter(f => ids.includes(f.id))
}

// Sign a prescription using the doctor's PIN (same as login/facility selection PIN)
export function signPrescriptionWithPin(prescriptionId: string, doctorId: string, pin: string): boolean {
  const doctor = getUserById(doctorId)
  if (!doctor || doctor.role !== 'doctor') return false
  if (!doctor.pin) return false
  if (doctor.pin !== pin) return false

  const prescriptions = getPrescriptions()
  const idx = prescriptions.findIndex(p => p.id === prescriptionId)
  if (idx === -1) return false

  const prescription = prescriptions[idx]

  // Ensure doctor is linked to the prescription facility
  const linkedFacilities = doctor.facilityIds || (doctor.facilityId ? [doctor.facilityId] : [])
  if (!linkedFacilities.includes(prescription.facilityId)) return false

  const now = new Date().toISOString()
  prescriptions[idx] = {
    ...prescription,
    doctorSignature: `PIN:${doctorId}`,
    signatureTimestamp: now,
    signatureMethod: 'pin',
    signatureVerified: true,
    prescriberIdentityConfirmed: true,
    updatedAt: now,
    lastStatusChangedAt: now
  }

  savePrescriptions(prescriptions)

  // Log activity and notify patient (transmit Prescription ID to patient's dashboard)
  logActivity({
    userId: doctorId,
    userName: doctor.name,
    userRole: 'doctor',
    facilityId: prescription.facilityId,
    prescriptionId: prescriptionId,
    action: 'PRESCRIPTION_TRANSMITTED_TO_PATIENT',
    details: `Digitally signed prescription ${prescriptionId} transmitted to patient ${prescription.patientId}`,
    metadata: { prescriptionId }
  })

  pushPatientNotification(prescription.patientId, {
    type: 'prescription_transmitted',
    prescriptionId,
    message: `A digitally-signed prescription ${prescriptionId} is now available in your dashboard.`
  })

  return true
}

// Admin Functions - Facility Management
export function deleteFacility(facilityId: string): boolean {
  const facilities = getFacilities()
  const filtered = facilities.filter(f => f.id !== facilityId)
  
  if (filtered.length === facilities.length) return false
  
  saveFacilities(filtered)
  return true
}

export function updateFacility(facilityId: string, updates: Partial<Facility>): boolean {
  const facilities = getFacilities()
  const index = facilities.findIndex(f => f.id === facilityId)
  
  if (index === -1) return false
  
  facilities[index] = { ...facilities[index], ...updates }
  saveFacilities(facilities)
  return true
}



// Get pharmacy response for prescription
export function getPharmacyResponse(prescriptionId: string): PharmacyResponse | null {
  // In a real implementation, this would query a database
  // For now, we'll return null as we don't have responses stored yet
  return null
}

// Create pharmacy response to prescription
export function createPharmacyResponse(response: Omit<PharmacyResponse, 'id' | 'respondedAt'>): PharmacyResponse {
  const newResponse: PharmacyResponse = {
    id: `response-${Date.now()}`,
    respondedAt: new Date().toISOString(),
    ...response
  }
  
  // In a real implementation, this would save to a database
  // For now, we'll just return the object
  
  // Log the activity
  logActivity({
    userId: response.pharmacyId,
    userName: getUserById(response.pharmacyId)?.name || "Unknown Pharmacy",
    userRole: "pharmacy",
    action: "PHARMACY_RESPONDED_TO_PRESCRIPTION",
    details: `Pharmacy ${response.pharmacyId} responded to prescription ${response.prescriptionId}`,
    metadata: { prescriptionId: response.prescriptionId, pharmacyId: response.pharmacyId }
  })
  
  return newResponse
}

// Patient accepts pharmacy response
export function patientAcceptsPharmacyResponse(prescriptionId: string, patientId: string): boolean {
  const prescriptions = getPrescriptions()
  const prescriptionIndex = prescriptions.findIndex(p => p.id === prescriptionId)
  
  if (prescriptionIndex === -1) return false
  
  // Verify patient owns this prescription
  if (prescriptions[prescriptionIndex].patientId !== patientId) return false
  
  // Update prescription status
  prescriptions[prescriptionIndex] = {
    ...prescriptions[prescriptionIndex],
    status: "accepted",
    patientAcceptedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    lastStatusChangedAt: new Date().toISOString()
  }
  
  savePrescriptions(prescriptions)
  
  // Log the activity
  logActivity({
    userId: patientId,
    userName: getUserById(patientId)?.name || "Unknown Patient",
    userRole: "patient",
    action: "PRESCRIPTION_ACCEPTED",
    details: `Patient accepted pharmacy response for prescription ${prescriptionId}`,
    metadata: { prescriptionId, patientId }
  })
  
  return true
}

// Generate QR code for prescription pickup
export function generatePrescriptionQRCode(prescriptionId: string): string {
  // In a real implementation, this would generate an actual QR code
  // For now, we'll generate a simple string identifier
  const prescription = __getPrescriptionById_internal(prescriptionId)
  if (!prescription) return ""
  
  const qrCode = `EPRESCRIBE_PICKUP_${prescriptionId}_${Date.now()}`
  
  // Update prescription with QR code
  const prescriptions = getPrescriptions()
  const prescriptionIndex = prescriptions.findIndex(p => p.id === prescriptionId)
  
  if (prescriptionIndex !== -1) {
    prescriptions[prescriptionIndex] = {
      ...prescriptions[prescriptionIndex],
      qrCode,
      updatedAt: new Date().toISOString()
    }
    
    savePrescriptions(prescriptions)
  }
  
  return qrCode
}

// Verify QR code for prescription pickup
export function verifyPrescriptionQRCode(prescriptionId: string, qrCode: string): boolean {
  const prescription = __getPrescriptionById_internal(prescriptionId);
  if (!prescription) return false;

  // Token format: EPRESCRIBE_PICKUP_<prescriptionId>_<timestamp>
  if (!prescription.qrCode || prescription.qrCode !== qrCode) return false;
  const match = qrCode.match(/^EPRESCRIBE_PICKUP_(.+)_(\d+)$/);
  if (!match) return false;
  const tokenRxId = match[1];
  const tokenTs = parseInt(match[2], 10);
  if (tokenRxId !== prescriptionId || Number.isNaN(tokenTs)) return false;

  // Short-lived token expiry (15 minutes)
  const maxAgeMs = 15 * 60 * 1000;
  if (Date.now() - tokenTs > maxAgeMs) return false;

  // Disallow invalid states
  if (["dispensed", "completed", "cancelled"].includes(prescription.status)) return false;

  // Allow only from accepted or ready_for_pickup states; prefer ready_for_pickup
  if (!(prescription.status === 'ready_for_pickup' || prescription.status === 'accepted')) return false;

  // Enforce prescription validity (default 30 days)
  const validityDays = typeof prescription.prescriptionValidityPeriod === 'number' && prescription.prescriptionValidityPeriod > 0
    ? prescription.prescriptionValidityPeriod
    : 30;
  const createdAtMs = new Date(prescription.createdAt).getTime();
  if (Date.now() > createdAtMs + validityDays * 24 * 60 * 60 * 1000) {
    return false;
  }

  // Update status to dispensed as part of pickup verification
  const prescriptions = getPrescriptions();
  const prescriptionIndex = prescriptions.findIndex(p => p.id === prescriptionId);
  if (prescriptionIndex === -1) return false;

  const nowIso = new Date().toISOString();
  // Enforce state machine
  if (!allowTransition(prescriptions[prescriptionIndex].status, 'dispensed')) {
    return false;
  }

  prescriptions[prescriptionIndex] = {
    ...prescriptions[prescriptionIndex],
    qrVerified: true,
    qrVerifiedAt: nowIso,
    status: 'dispensed',
    dispensedAt: nowIso,
    updatedAt: nowIso,
    lastStatusChangedAt: nowIso
  };

  savePrescriptions(prescriptions);

  // Log the activity
  logActivity({
    userId: prescription.patientId,
    userName: getUserById(prescription.patientId)?.name || 'Unknown Patient',
    userRole: 'patient',
    action: 'PRESCRIPTION_PICKUP_VERIFIED',
    details: `Prescription ${prescriptionId} pickup verified with QR code`,
    metadata: { prescriptionId, qrCode }
  });

  return true;
}



// Activity Log Types (removed duplicate - using enhanced version at top)

export function getActivityLogs(): ActivityLog[] {
  if (typeof window === "undefined") return []
  const logs = localStorage.getItem("activityLogs")
  return logs ? JSON.parse(logs) : []
}

export function saveActivityLogs(logs: ActivityLog[]) {
  if (typeof window === "undefined") return
  localStorage.setItem("activityLogs", JSON.stringify(logs))
}

export function logActivity(activity: Omit<ActivityLog, "id" | "timestamp" | "createdAt" | "actionType">) {
  const logs = getActivityLogs()
  const now = new Date().toISOString()
  const newLog: ActivityLog = {
    id: `log-${Date.now()}`,
    timestamp: now,
    createdAt: now,
    actionType: activity.action,
    ...activity
  }
  logs.unshift(newLog) // Add to beginning
  saveActivityLogs(logs.slice(0, 1000)) // Keep last 1000 logs
}

// Session Management
export function getUserSessions(): UserSession[] {
  if (typeof window === "undefined") return []
  const sessions = localStorage.getItem("userSessions")
  return sessions ? JSON.parse(sessions) : []
}

export function saveUserSessions(sessions: UserSession[]) {
  if (typeof window === "undefined") return
  localStorage.setItem("userSessions", JSON.stringify(sessions))
}

export function startUserSession(user: User, facilityId?: string): UserSession {
  const sessions = getUserSessions()
  const newSession: UserSession = {
    id: `session-${Date.now()}`,
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    facilityId: facilityId || user.facilityId,
    startedAt: new Date().toISOString()
  }
  sessions.push(newSession)
  saveUserSessions(sessions)
  
  // Log the login
  logActivity({
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    facilityId: facilityId || user.facilityId,
    action: "LOGIN",
    details: `User ${user.name} logged in`,
    metadata: { sessionId: newSession.id }
  })
  
  return newSession
}

export function endUserSession(userId: string) {
  const sessions = getUserSessions()
  const activeSession = sessions.find(s => s.userId === userId && !s.endedAt)
  
  if (activeSession) {
    activeSession.endedAt = new Date().toISOString()
    saveUserSessions(sessions)
    
    // Log the logout
    logActivity({
      userId: userId,
      userName: activeSession.userName,
      userRole: activeSession.userRole,
      facilityId: activeSession.facilityId,
      action: "LOGOUT",
      details: `User ${activeSession.userName} logged out`,
      metadata: { sessionId: activeSession.id }
    })
  }
}

// AI-powered Suspicious Activity Detection
export function checkSuspiciousActivity(prescription: Prescription) {
  // Calculate overall anomaly score for this prescription
  const anomalyScore = calculatePrescriptionAnomalyScore(prescription);
  
  // Log high-risk prescriptions
  if (anomalyScore.riskLevel === 'high' || anomalyScore.riskLevel === 'critical') {
    logActivity({
      userId: prescription.doctorId,
      userName: "AI System",
      userRole: "admin",
      facilityId: prescription.facilityId,
      prescriptionId: prescription.id,
      action: "SUSPICIOUS_ACTIVITY",
      details: `High-risk prescription detected with ${anomalyScore.score} risk score (${anomalyScore.riskLevel}): ${anomalyScore.factors.join(', ')}`,
      metadata: {
        prescriptionId: prescription.id,
        patientId: prescription.patientId,
        doctorId: prescription.doctorId,
        riskScore: anomalyScore.score,
        riskLevel: anomalyScore.riskLevel,
        factors: anomalyScore.factors
      }
    });
  }
  
  // Use enhanced duplicate detection
  const mainMed = prescription.medications[0]?.name
  if (mainMed) {
    const duplicates = detectDuplicatePrescriptions(prescription.patientId, mainMed, 7);
    
    if (duplicates.length > 1) { // More than just the current prescription
      // Flag as suspicious
      logActivity({
        userId: prescription.doctorId,
        userName: "AI System",
        userRole: "admin",
        facilityId: prescription.facilityId,
        prescriptionId: prescription.id,
        action: "SUSPICIOUS_ACTIVITY",
        details: `Potential duplicate prescription detected for patient ${prescription.patientId}. Similar medication prescribed ${duplicates.length - 1} time(s) in last 7 days.`,
        metadata: {
          prescriptionId: prescription.id,
          patientId: prescription.patientId,
          medication: mainMed,
          recentCount: duplicates.length - 1,
          recentPrescriptionIds: duplicates.filter(p => p.id !== prescription.id).map(p => p.id)
        }
      });
    }
  }
  
  // Check for doctor anomalies with enhanced AI analysis
  const doctorAnomalies = detectDoctorAnomalies(prescription.doctorId, 30);
  doctorAnomalies.forEach(anomaly => {
    const severity = anomaly.score && anomaly.score > 70 ? "CRITICAL" : anomaly.score && anomaly.score > 40 ? "HIGH" : "MEDIUM";
    logActivity({
      userId: prescription.doctorId,
      userName: "AI System",
      userRole: "admin",
      facilityId: prescription.facilityId,
      prescriptionId: prescription.id,
      action: "SUSPICIOUS_ACTIVITY",
      details: `[${severity}] Doctor anomaly detected: ${anomaly.details}`,
      metadata: {
        prescriptionId: prescription.id,
        doctorId: prescription.doctorId,
        anomalyType: anomaly.anomalyType,
        details: anomaly.details,
        score: anomaly.score
      }
    });
  });
  
  // Check for pharmacy anomalies if prescription is dispensed
  if (prescription.pharmacyId) {
    const pharmacyAnomalies = detectPharmacyAnomalies(prescription.pharmacyId, 30);
    pharmacyAnomalies.forEach(anomaly => {
      const severity = anomaly.score && anomaly.score > 70 ? "CRITICAL" : anomaly.score && anomaly.score > 40 ? "HIGH" : "MEDIUM";
      logActivity({
        userId: prescription.pharmacyId || "unknown",
        userName: "AI System",
        userRole: "admin",
        facilityId: prescription.facilityId,
        prescriptionId: prescription.id,
        action: "SUSPICIOUS_ACTIVITY",
        details: `[${severity}] Pharmacy anomaly detected: ${anomaly.details}`,
        metadata: {
          prescriptionId: prescription.id,
          pharmacyId: prescription.pharmacyId,
          anomalyType: anomaly.anomalyType,
          details: anomaly.details,
          score: anomaly.score
        }
      });
    });
  }
  
  // Check for potential black market activity
  const blackMarketAnomalies = detectBlackMarketResale(prescription.patientId, 30);
  if (blackMarketAnomalies.length > 0) {
    blackMarketAnomalies.forEach(anomaly => {
      const severity = anomaly.score && anomaly.score > 70 ? "CRITICAL" : anomaly.score && anomaly.score > 40 ? "HIGH" : "MEDIUM";
      logActivity({
        userId: prescription.patientId,
        userName: "AI System",
        userRole: "admin",
        facilityId: prescription.facilityId,
        prescriptionId: prescription.id,
        action: "SUSPICIOUS_ACTIVITY",
        details: `[${severity}] Potential black market activity: ${anomaly.details}`,
        metadata: {
          prescriptionId: prescription.id,
          patientId: prescription.patientId,
          anomalyType: anomaly.anomalyType,
          details: anomaly.details,
          score: anomaly.score
        }
      });
    });
  }
}

// Cancel Prescription
export function cancelPrescription(prescriptionId: string, userId: string): boolean {
  const prescriptions = getPrescriptions()
  const prescriptionIndex = prescriptions.findIndex(p => p.id === prescriptionId)
  
  if (prescriptionIndex === -1) return false
  if (prescriptions[prescriptionIndex].status === "dispensed") {
    return false // Cannot cancel dispensed prescription
  }
  
  const now = new Date().toISOString()
  prescriptions[prescriptionIndex] = {
    ...prescriptions[prescriptionIndex],
    status: "cancelled",
    updatedAt: now,
    lastStatusChangedAt: now
  }
  
  savePrescriptions(prescriptions)
  
  // Log activity
  const user = getUserById(userId)
  if (user) {
    logActivity({
      userId: userId,
      userName: user.name,
      userRole: user.role,
      facilityId: user.facilityId,
      prescriptionId: prescriptionId,
      action: "PRESCRIPTION_CANCELLED",
      details: `Prescription ${prescriptionId} cancelled by ${user.name}`,
      metadata: { prescriptionId }
    })
  }
  
  return true
}

// New helper functions for the enhanced features

// Get medication history for a patient (12-month rolling history)
export function getMedicationHistory(patientId: string): MedicationHistory[] {
  if (typeof window === "undefined") return []
  
  // In a real implementation, this would query a database
  // For now, we'll simulate by creating history from existing prescriptions
  const prescriptions = getPrescriptions()
  const twelveMonthsAgo = new Date()
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12)
  
  const history: MedicationHistory[] = []
  
  prescriptions
    .filter(p => p.patientId === patientId && new Date(p.createdAt) > twelveMonthsAgo)
    .forEach(prescription => {
      prescription.medications.forEach(med => {
        history.push({
          id: `hist-${prescription.id}-${med.name}`,
          patientId: prescription.patientId,
          medication: med.name,
          prescribedBy: prescription.doctorId,
          prescribedAt: prescription.createdAt,
          dispensedAt: prescription.dispensedAt,
          dosage: med.dosage,
          duration: med.duration,
          status: prescription.status === "dispensed" ? "completed" : 
                  prescription.status === "cancelled" ? "discontinued" : "active"
        })
      })
    })
  
  return history
}

// Enhanced Drug Interaction Engine
export function checkDrugInteractions(medications: Medication[]): MedicationInteraction[] {
  // Enhanced interaction database with more comprehensive data
  const knownInteractions: MedicationInteraction[] = [
    {
      id: "int-1",
      medicationA: "Warfarin",
      medicationB: "Aspirin",
      severity: "high",
      description: "Increased risk of bleeding"
    },
    {
      id: "int-2",
      medicationA: "Simvastatin",
      medicationB: "Grapefruit Juice",
      severity: "moderate",
      description: "Increased statin levels, risk of myopathy"
    },
    {
      id: "int-3",
      medicationA: "Sertraline",
      medicationB: "Tramadol",
      severity: "moderate",
      description: "Increased risk of serotonin syndrome"
    },
    {
      id: "int-4",
      medicationA: "Digoxin",
      medicationB: "Verapamil",
      severity: "high",
      description: "Increased digoxin levels, risk of toxicity"
    },
    {
      id: "int-5",
      medicationA: "Lisinopril",
      medicationB: "Potassium Chloride",
      severity: "moderate",
      description: "Risk of hyperkalemia"
    },
    {
      id: "int-6",
      medicationA: "Metformin",
      medicationB: "Contrast Media",
      severity: "moderate",
      description: "Risk of lactic acidosis"
    },
    {
      id: "int-7",
      medicationA: "Amiodarone",
      medicationB: "Warfarin",
      severity: "high",
      description: "Increased warfarin levels, risk of bleeding"
    },
    {
      id: "int-8",
      medicationA: "Clarithromycin",
      medicationB: "Simvastatin",
      severity: "high",
      description: "Increased statin levels, risk of rhabdomyolysis"
    },
    {
      id: "int-9",
      medicationA: "Fluconazole",
      medicationB: "Warfarin",
      severity: "moderate",
      description: "Increased warfarin levels"
    },
    {
      id: "int-10",
      medicationA: "Allopurinol",
      medicationB: "Azathioprine",
      severity: "high",
      description: "Increased azathioprine levels, risk of myelosuppression"
    }
  ]
  
  const interactions: MedicationInteraction[] = []
  const medNames = medications.map(m => m.name.toLowerCase())
  
  // Check for direct interactions
  knownInteractions.forEach(interaction => {
    const hasMedA = medNames.includes(interaction.medicationA.toLowerCase())
    const hasMedB = medNames.includes(interaction.medicationB.toLowerCase())
    
    if (hasMedA && hasMedB) {
      interactions.push(interaction)
    }
  })
  
  // Check for therapeutic duplications (same drug class)
  const drugClasses: Record<string, string[]> = {
    "anticoagulants": ["warfarin", "heparin", "rivaroxaban", "apixaban"],
    "statins": ["simvastatin", "atorvastatin", "rosuvastatin", "pravastatin"],
    "ace-inhibitors": ["lisinopril", "enalapril", "ramipril"],
    "beta-blockers": ["metoprolol", "atenolol", "carvedilol"],
    "benzodiazepines": ["diazepam", "lorazepam", "alprazolam"]
  }
  
  // Check for duplication warnings
  Object.entries(drugClasses).forEach(([className, drugs]) => {
    const matchedDrugs = medications.filter(med => 
      drugs.some(drug => med.name.toLowerCase().includes(drug))
    )
    
    if (matchedDrugs.length > 1) {
      interactions.push({
        id: `duplication-${className}`,
        medicationA: matchedDrugs[0].name,
        medicationB: matchedDrugs[1].name,
        severity: "moderate",
        description: `Therapeutic duplication: Both medications belong to the ${className} class`
      })
    }
  })
  
  // Check for contraindications in special populations
  const patientConditions: string[] = [] // In a real system, this would come from patient data
  
  // Pregnancy contraindications
  if (patientConditions.includes("pregnant")) {
    const pregnancyContraindications = ["warfarin", "statins", "ace inhibitors"]
    medications.forEach(med => {
      if (pregnancyContraindications.some(contra => med.name.toLowerCase().includes(contra))) {
        interactions.push({
          id: `pregnancy-${med.name.toLowerCase()}`,
          medicationA: med.name,
          medicationB: "Pregnancy",
          severity: "high",
          description: `${med.name} is contraindicated during pregnancy`
        })
      }
    })
  }
  
  // Renal impairment contraindications
  if (patientConditions.includes("renal-impaired")) {
    const renalContraindications = ["metformin", "gentamicin"]
    medications.forEach(med => {
      if (renalContraindications.some(contra => med.name.toLowerCase().includes(contra))) {
        interactions.push({
          id: `renal-${med.name.toLowerCase()}`,
          medicationA: med.name,
          medicationB: "Renal Impairment",
          severity: "high",
          description: `${med.name} requires dose adjustment or is contraindicated in renal impairment`
        })
      }
    })
  }
  
  return interactions
}

// Enhanced patient allergy history integration
export function checkPatientAllergies(patientId: string, medications: Medication[]): Allergy[] {
  const patient = getUserById(patientId)
  if (!patient || !patient.allergies) return []
  
  const allergies: Allergy[] = []
  
  // In a real system, this would come from the patient's detailed allergy profile
  // For now, we'll simulate a more comprehensive allergy database
  const patientAllergyDetails: Record<string, Allergy> = {
    "penicillin": {
      id: "allergy-penicillin",
      name: "Penicillin",
      severity: "severe",
      reaction: "Anaphylaxis",
      allergenType: "medication",
      dateIdentified: "2020-05-15",
      crossReactants: ["Amoxicillin", "Ampicillin"]
    },
    "latex": {
      id: "allergy-latex",
      name: "Latex",
      severity: "moderate",
      reaction: "Skin rash and respiratory issues",
      allergenType: "environmental",
      dateIdentified: "2018-03-22"
    },
    "peanuts": {
      id: "allergy-peanuts",
      name: "Peanuts",
      severity: "severe",
      reaction: "Anaphylaxis",
      allergenType: "food",
      dateIdentified: "2015-07-10"
    }
  }
  
  // Check direct allergies
  medications.forEach(med => {
    const lowerMedName = med.name.toLowerCase()
    
    // Check for direct matches
    Object.values(patientAllergyDetails).forEach(allergy => {
      if (allergy.name.toLowerCase() === lowerMedName) {
        allergies.push(allergy)
      }
      
      // Check for cross-reactants
      if (allergy.crossReactants && allergy.crossReactants.some(cr => cr.toLowerCase() === lowerMedName)) {
        allergies.push({
          ...allergy,
          id: `${allergy.id}-cross-reactant-${med.name}`,
          reaction: `Cross-reactant warning: ${med.name} may cause reactions in patients allergic to ${allergy.name}`
        })
      }
    })
  })
  
  // Filter to only allergies this patient has
  const patientAllergies = patient.allergies.map(a => a.toLowerCase())
  const patientSpecificAllergies = allergies.filter(allergy => 
    patientAllergies.includes(allergy.name.toLowerCase()) ||
    (allergy.crossReactants && allergy.crossReactants.some(cr => patientAllergies.includes(cr.toLowerCase())))
  )
  
  return patientSpecificAllergies
}

// Get benefit information for medications
export function getBenefitInformation(medications: Medication[]): BenefitInfo[] {
  return medications.map(med => ({
    medication: med.name,
    covered: Math.random() > 0.2, // 80% chance of coverage
    copay: Math.random() > 0.5 ? parseFloat((Math.random() * 50).toFixed(2)) : undefined,
    deductibleApplied: Math.random() > 0.3,
    priorAuthorizationRequired: Math.random() > 0.8, // 20% need PA
    quantityLimit: Math.random() > 0.7 ? Math.floor(Math.random() * 90) + 10 : undefined,
    daysSupplyLimit: Math.random() > 0.7 ? Math.floor(Math.random() * 80) + 20 : undefined
  }))
}

// Add allergy to patient profile
export function addPatientAllergy(patientId: string, allergy: Omit<Allergy, 'id'>): boolean {
  const users = getUsers()
  const patientIndex = users.findIndex(u => u.id === patientId && u.role === "patient")
  
  if (patientIndex === -1) return false
  
  const patient = users[patientIndex]
  
  // Create allergy with ID
  const newAllergy: Allergy = {
    id: `allergy-${patientId}-${Date.now()}`,
    ...allergy
  }
  
  // Add to patient's allergies if not already present
  if (!patient.allergies) {
    patient.allergies = [allergy.name]
  } else if (!patient.allergies.includes(allergy.name)) {
    patient.allergies.push(allergy.name)
  }
  
  // In a real system, we would store the full allergy details
  // For now, we're just storing the allergy name in the user object
  
  saveUsers(users)
  
  // Log the activity
  logActivity({
    userId: "system",
    userName: "System",
    userRole: "admin",
    action: "ALLERGY_CHECKED",
    details: `Added allergy ${allergy.name} to patient ${patient.name}`,
    metadata: { patientId, allergyName: allergy.name }
  })
  
  return true
}

// Get patient's complete allergy history
export function getPatientAllergyHistory(patientId: string): Allergy[] {
  const patient = getUserById(patientId)
  if (!patient || patient.role !== "patient") return []
  
  // In a real system, this would return detailed allergy information
  // For now, we'll simulate with the enhanced allergy database
  const patientAllergyDetails: Record<string, Allergy> = {
    "penicillin": {
      id: "allergy-penicillin",
      name: "Penicillin",
      severity: "severe",
      reaction: "Anaphylaxis",
      allergenType: "medication",
      dateIdentified: "2020-05-15",
      crossReactants: ["Amoxicillin", "Ampicillin"]
    },
    "latex": {
      id: "allergy-latex",
      name: "Latex",
      severity: "moderate",
      reaction: "Skin rash and respiratory issues",
      allergenType: "environmental",
      dateIdentified: "2018-03-22"
    },
    "peanuts": {
      id: "allergy-peanuts",
      name: "Peanuts",
      severity: "severe",
      reaction: "Anaphylaxis",
      allergenType: "food",
      dateIdentified: "2015-07-10"
    }
  }
  
  if (!patient.allergies) return []
  
  return patient.allergies
    .map(allergyName => patientAllergyDetails[allergyName.toLowerCase()])
    .filter(Boolean) as Allergy[]
}

// Generate clinical decision support alerts
export function generateClinicalDecisionAlerts(
  patientId: string,
  medications: Medication[],
  patientAge?: number,
  patientGender?: string,
  labResults?: Record<string, number>
): ClinicalDecisionAlert[] {
  const alerts: ClinicalDecisionAlert[] = []
  const now = new Date().toISOString()
  
  // Check for drug interactions
  const interactions = checkDrugInteractions(medications)
  interactions.forEach(interaction => {
    alerts.push({
      id: `alert-${Date.now()}-${Math.random()}`,
      type: "drug-interaction",
      severity: interaction.severity === "high" ? "critical" : "high",
      title: "Drug Interaction Detected",
      message: interaction.description,
      recommendation: "Review combination therapy or consider alternatives",
      evidenceLevel: "B",
      triggeredBy: [interaction.medicationA, interaction.medicationB],
      createdAt: now
    })
  })
  
  // Check for allergies
  const allergies = checkPatientAllergies(patientId, medications)
  allergies.forEach(allergy => {
    alerts.push({
      id: `alert-${Date.now()}-${Math.random()}`,
      type: "allergy",
      severity: allergy.severity === "severe" ? "critical" : allergy.severity === "moderate" ? "high" : "medium",
      title: "Allergy Alert",
      message: `Patient has a known allergy to ${allergy.name}: ${allergy.reaction}`,
      recommendation: "Avoid this medication or closely monitor for allergic reactions",
      evidenceLevel: "A",
      triggeredBy: [allergy.name],
      createdAt: now
    })
  })
  
  // Check for dosage recommendations based on patient characteristics
  medications.forEach(med => {
    // Age-based alerts
    if (patientAge !== undefined) {
      // Pediatric dosing alerts
      if (patientAge < 18) {
        // Example: Certain medications require special consideration in pediatrics
        const pediatricMeds = ["metformin", "statins"]
        if (pediatricMeds.some(pm => med.name.toLowerCase().includes(pm))) {
          alerts.push({
            id: `alert-${Date.now()}-${Math.random()}`,
            type: "pediatric-dosing",
            severity: "medium",
            title: "Pediatric Consideration",
            message: `${med.name} requires special consideration in pediatric patients`,
            recommendation: "Verify dosing appropriateness for pediatric patient",
            evidenceLevel: "C",
            triggeredBy: [med.name],
            createdAt: now
          })
        }
      }
      
      // Geriatric dosing alerts
      if (patientAge > 65) {
        // Example: Certain medications may require dose reduction in elderly
        const geriatricMeds = ["warfarin", "digoxin", "benzodiazepines"]
        if (geriatricMeds.some(gm => med.name.toLowerCase().includes(gm))) {
          alerts.push({
            id: `alert-${Date.now()}-${Math.random()}`,
            type: "geriatric-dosing",
            severity: "medium",
            title: "Geriatric Consideration",
            message: `${med.name} may require dose adjustment in elderly patients`,
            recommendation: "Consider reduced dosing or increased monitoring",
            evidenceLevel: "B",
            triggeredBy: [med.name],
            createdAt: now
          })
        }
      }
    }
    
    // Gender-based alerts
    if (patientGender === "female") {
      // Example: Certain medications have special considerations during pregnancy/lactation
      const reproductiveMeds = ["warfarin", "statins", "ace inhibitors"]
      if (reproductiveMeds.some(rm => med.name.toLowerCase().includes(rm))) {
        alerts.push({
          id: `alert-${Date.now()}-${Math.random()}`,
          type: "pregnancy",
          severity: "high",
          title: "Reproductive Consideration",
          message: `${med.name} has potential risks during pregnancy`,
          recommendation: "Verify pregnancy status and consider alternatives if pregnant or planning pregnancy",
          evidenceLevel: "A",
          triggeredBy: [med.name],
          createdAt: now
        })
      }
    }
    
    // Lab-based alerts
    if (labResults) {
      // Example: Warfarin with elevated INR
      if (med.name.toLowerCase().includes("warfarin") && labResults.inr && labResults.inr > 3.0) {
        alerts.push({
          id: `alert-${Date.now()}-${Math.random()}`,
          type: "lab-abnormality",
          severity: "high",
          title: "Elevated INR",
          message: `INR is elevated at ${labResults.inr}. Warfarin may increase bleeding risk`,
          recommendation: "Consider dose reduction or temporary discontinuation",
          evidenceLevel: "A",
          triggeredBy: [med.name, "INR"],
          createdAt: now
        })
      }
      
      // Example: Statin with elevated liver enzymes
      if (med.name.toLowerCase().includes("statin") && 
          ((labResults.alt && labResults.alt > 3 * upperLimitOfNormal("alt")) ||
           (labResults.ast && labResults.ast > 3 * upperLimitOfNormal("ast")))) {
        alerts.push({
          id: `alert-${Date.now()}-${Math.random()}`,
          type: "lab-abnormality",
          severity: "medium",
          title: "Elevated Liver Enzymes",
          message: `Liver enzymes are elevated. Statin therapy may worsen hepatic function`,
          recommendation: "Monitor liver function tests and consider dose reduction or discontinuation",
          evidenceLevel: "B",
          triggeredBy: [med.name, "ALT", "AST"],
          createdAt: now
        })
      }
      
      // Example: ACE inhibitor with elevated creatinine
      if ((med.name.toLowerCase().includes("lisinopril") || med.name.toLowerCase().includes("enalapril")) && 
          labResults.creatinine && labResults.creatinine > 1.5) {
        alerts.push({
          id: `alert-${Date.now()}-${Math.random()}`,
          type: "lab-abnormality",
          severity: "medium",
          title: "Elevated Creatinine",
          message: `Creatinine is elevated at ${labResults.creatinine} mg/dL. ACE inhibitor may affect kidney function`,
          recommendation: "Monitor renal function and potassium levels",
          evidenceLevel: "B",
          triggeredBy: [med.name, "creatinine"],
          createdAt: now
        })
      }
    }
    
    // Dosage validation
    if (med.dosage) {
      // Example: High-dose aspirin alert
      if (med.name.toLowerCase().includes("aspirin") && 
          med.dosage.toLowerCase().includes("mg") && 
          parseInt(med.dosage) > 325) {
        alerts.push({
          id: `alert-${Date.now()}-${Math.random()}`,
          type: "dosage",
          severity: "medium",
          title: "High Aspirin Dose",
          message: `Aspirin dose of ${med.dosage} exceeds typical antiplatelet dosing`,
          recommendation: "Verify indication for high-dose aspirin therapy",
          evidenceLevel: "B",
          triggeredBy: [med.name],
          createdAt: now
        })
      }
    }
  })
  
  // Check for duplicate therapy
  const drugClasses: Record<string, string[]> = {
    "anticoagulants": ["warfarin", "heparin", "rivaroxaban", "apixaban"],
    "statins": ["simvastatin", "atorvastatin", "rosuvastatin", "pravastatin"],
    "ace-inhibitors": ["lisinopril", "enalapril", "ramipril"],
    "beta-blockers": ["metoprolol", "atenolol", "carvedilol"],
    "benzodiazepines": ["diazepam", "lorazepam", "alprazolam"]
  }
  
  Object.entries(drugClasses).forEach(([className, drugs]) => {
    const matchedDrugs = medications.filter(med => 
      drugs.some(drug => med.name.toLowerCase().includes(drug))
    )
    
    if (matchedDrugs.length > 1) {
      alerts.push({
        id: `alert-${Date.now()}-${Math.random()}`,
        type: "duplicate-therapy",
        severity: "high",
        title: "Duplicate Therapy Detected",
        message: `Multiple ${className} prescribed: ${matchedDrugs.map(d => d.name).join(", ")}`,
        recommendation: "Review for therapeutic duplication. Consider if both are necessary",
        evidenceLevel: "A",
        triggeredBy: matchedDrugs.map(d => d.name),
        createdAt: now
      })
    }
  })
  
  return alerts
}

// Helper function for lab normal limits
function upperLimitOfNormal(test: string): number {
  const limits: Record<string, number> = {
    "alt": 40, // U/L
    "ast": 40, // U/L
    "creatinine": 1.2 // mg/dL (approximate for adults)
  }
  return limits[test] || 1
}

// Helper function to get ICD code for diagnosis
function getICDCodeForDiagnosis(diagnosis: string): string {
  // In a real system, this would query a diagnosis-to-ICD mapping database
  // For now, we'll use a simplified mapping
  const diagnosisMap: Record<string, string> = {
    "hypertension": "I10",
    "diabetes": "E11.9",
    "hyperlipidemia": "E78.5",
    "asthma": "J45.909",
    "depression": "F32.9",
    "anxiety": "F41.9",
    "osteoarthritis": "M19.90",
    "rheumatoid arthritis": "M05.90",
    "chronic kidney disease": "N18.9",
    "heart failure": "I50.9",
    "coronary artery disease": "I25.9",
    "chronic obstructive pulmonary disease": "J44.9",
    "migraine": "G43.909",
    "epilepsy": "G40.909",
    "hypothyroidism": "E03.9"
  }
  
  const lowerDiagnosis = diagnosis.toLowerCase()
  for (const [key, code] of Object.entries(diagnosisMap)) {
    if (lowerDiagnosis.includes(key)) {
      return code
    }
  }
  
  return "R69" // Unknown diagnosis
}

// Helper function to parse duration string to days
function parseDurationToDays(duration: string): number {
  const lowerDuration = duration.toLowerCase()
  
  // Match patterns like "7 days", "2 weeks", "1 month"
  const dayMatch = lowerDuration.match(/(\d+)\s*days?/)
  if (dayMatch) return parseInt(dayMatch[1])
  
  const weekMatch = lowerDuration.match(/(\d+)\s*weeks?/)
  if (weekMatch) return parseInt(weekMatch[1]) * 7
  
  const monthMatch = lowerDuration.match(/(\d+)\s*months?/)
  if (monthMatch) return parseInt(monthMatch[1]) * 30
  
  // Default to 30 days if no match
  return 30
}

// Submit electronic prior authorization (ePA)
export function submitPriorAuthorization(prescriptionId: string, medication: string, patientId: string, doctorId: string, additionalInfo?: Partial<PriorAuthorization>): PriorAuthorization {
  const prescription = __getPrescriptionById_internal(prescriptionId)
  const doctor = getUserById(doctorId)
  
  const priorAuth: PriorAuthorization = {
    id: `pa-${Date.now()}`,
    prescriptionId,
    medication,
    patientId,
    doctorId,
    insurancePlan: prescription?.insuranceClaimId || "Unknown",
    diagnosisCode: prescription?.diagnosis ? getICDCodeForDiagnosis(prescription.diagnosis) : undefined,
    icdCodes: prescription?.diagnosis ? [getICDCodeForDiagnosis(prescription.diagnosis)] : undefined,
    treatmentJustification: `Prescribed for ${prescription?.diagnosis || "medical condition"}`,
    quantityRequested: prescription?.medications.find(m => m.name === medication)?.duration ? 
      parseDurationToDays(prescription.medications.find(m => m.name === medication)!.duration) : undefined,
    daysSupplyRequested: prescription?.medications.find(m => m.name === medication)?.duration ? 
      parseDurationToDays(prescription.medications.find(m => m.name === medication)!.duration) : undefined,
    status: "pending",
    submittedAt: new Date().toISOString(),
    ...additionalInfo // Allow additional information to be passed in
  }
  
  // In a real implementation, this would be saved to storage and sent to insurance
  // For now, we'll just return the object
  
  // Log the activity
  logActivity({
    userId: doctorId,
    userName: doctor?.name || "Unknown Doctor",
    userRole: "doctor",
    action: "PRIOR_AUTH_SUBMITTED",
    details: `Electronic prior authorization submitted for ${medication}`,
    metadata: { priorAuthId: priorAuth.id, prescriptionId }
  })
  
  return priorAuth
}

// Get clinical decision alerts for a prescription
export function getClinicalDecisionAlertsForPrescription(prescriptionId: string): ClinicalDecisionAlert[] {
  const prescription = __getPrescriptionById_internal(prescriptionId)
  if (!prescription) return []
  
  // In a real system, we would cache these alerts or store them with the prescription
  // For now, we'll generate them on-the-fly
  return generateClinicalDecisionAlerts(
    prescription.patientId,
    prescription.medications,
    undefined, // We don't have patient age in this context
    undefined, // We don't have patient gender in this context
    undefined  // We don't have lab results in this context
  )
}

// Approve a prior authorization
export function approvePriorAuthorization(priorAuthId: string, approverId: string, notes?: string): boolean {
  // In a real system, we would update the stored prior authorization
  // For now, we'll just log the activity
  
  const approver = getUserById(approverId)
  
  logActivity({
    userId: approverId,
    userName: approver?.name || "Unknown User",
    userRole: approver?.role || "admin",
    action: "PRIOR_AUTH_APPROVED",
    details: `Prior authorization ${priorAuthId} approved`,
    metadata: { priorAuthId, approverId, notes }
  })
  
  return true
}

// Deny a prior authorization
export function denyPriorAuthorization(priorAuthId: string, denierId: string, notes?: string): boolean {
  // In a real system, we would update the stored prior authorization
  // For now, we'll just log the activity
  
  const denier = getUserById(denierId)
  
  logActivity({
    userId: denierId,
    userName: denier?.name || "Unknown User",
    userRole: denier?.role || "admin",
    action: "PRIOR_AUTH_DENIED",
    details: `Prior authorization ${priorAuthId} denied`,
    metadata: { priorAuthId, denierId, notes }
  })
  
  return true
}

// Appeal a prior authorization decision
export function appealPriorAuthorization(priorAuthId: string, requesterId: string, appealReason: string): boolean {
  // In a real system, we would update the stored prior authorization
  // For now, we'll just log the activity
  
  const requester = getUserById(requesterId)
  
  logActivity({
    userId: requesterId,
    userName: requester?.name || "Unknown User",
    userRole: requester?.role || "doctor",
    action: "PRIOR_AUTH_APPEALED",
    details: `Prior authorization ${priorAuthId} appealed`,
    metadata: { priorAuthId, requesterId, appealReason }
  })
  
  return true
}

// Add digital signature to user
export function addDigitalSignature(userId: string, signature: string): boolean {
  const users = getUsers()
  const userIndex = users.findIndex(u => u.id === userId)
  
  if (userIndex === -1) return false
  
  users[userIndex] = {
    ...users[userIndex],
    digitalSignature: signature
  }
  
  saveUsers(users)
  
  // Log the activity
  logActivity({
    userId: userId,
    userName: users[userIndex].name,
    userRole: users[userIndex].role,
    action: "DIGITAL_SIGNATURE_ADDED",
    details: `Digital signature added for user ${users[userIndex].name}`,
    metadata: { userId }
  })
  
  return true
}

// Add digital signature to prescription for EPCS compliance
export function addDigitalSignatureToPrescription(
  prescriptionId: string, 
  doctorId: string, 
  signature: string, 
  signatureMethod: "biometric" | "pin" | "token",
  authenticationMethod?: "biometric" | "smart-card" | "token" | "password"
): boolean {
  const prescriptions = getPrescriptions()
  const prescriptionIndex = prescriptions.findIndex(p => p.id === prescriptionId)
  
  if (prescriptionIndex === -1) return false
  
  const doctor = getUserById(doctorId)
  if (!doctor) return false
  
  // Verify doctor is authorized to prescribe (has DEA number for controlled substances)
  const prescription = prescriptions[prescriptionIndex]
  if (prescription.isControlledSubstance && !doctor.deaNumber) {
    return false
  }
  
  // Update prescription with signature information
  prescriptions[prescriptionIndex] = {
    ...prescriptions[prescriptionIndex],
    doctorSignature: signature,
    signatureTimestamp: new Date().toISOString(),
    signatureMethod,
    signatureVerified: true,
    signatureVerificationMethod: "system-verified",
    prescriberIdentityConfirmed: true,
    prescriberCredentialsVerified: true,
    twoFactorAuthenticationUsed: !!authenticationMethod,
    authenticationMethod,
    authenticationTimestamp: new Date().toISOString(),
    deaNumber: doctor.deaNumber,
    updatedAt: new Date().toISOString()
  }
  
  savePrescriptions(prescriptions)
  
  // Log the activity
  logActivity({
    userId: doctorId,
    userName: doctor.name,
    userRole: "doctor",
    action: "DIGITAL_SIGNATURE_ADDED",
    details: `Digital signature added to prescription ${prescriptionId} for patient ${prescription.patientId}`,
    metadata: { prescriptionId, doctorId, signatureMethod, authenticationMethod }
  })
  
  return true
}

// Verify prescription signature for EPCS compliance
export function verifyPrescriptionSignature(prescriptionId: string): boolean {
  const prescription = __getPrescriptionById_internal(prescriptionId)
  if (!prescription) return false
  
  // Check if signature exists and is verified
  if (!prescription.doctorSignature || !prescription.signatureVerified) {
    return false
  }
  
  // For controlled substances, verify DEA number
  if (prescription.isControlledSubstance) {
    const doctor = getUserById(prescription.doctorId)
    if (!doctor || !doctor.deaNumber || doctor.deaNumber !== prescription.deaNumber) {
      return false
    }
  }
  
  return true
}

// Query real-time prescription benefit
export function queryPrescriptionBenefit(medications: Medication[]): BenefitInfo[] {
  // Log the activity
  logActivity({
    userId: "system",
    userName: "System",
    userRole: "admin",
    action: "BENEFIT_INQUIRY",
    details: `Prescription benefit inquiry for ${medications.length} medications`,
    metadata: { medicationCount: medications.length }
  })
  
  return getBenefitInformation(medications)
}

// Enhanced Prescription Modification (Cancellation and Updates)
export function modifyPrescription(prescriptionId: string, updates: Partial<Prescription>, userId: string, modificationReason?: string): boolean {
  const prescriptions = getPrescriptions()
  const prescriptionIndex = prescriptions.findIndex(p => p.id === prescriptionId)
  
  if (prescriptionIndex === -1) return false
  
  // Cannot modify dispensed prescriptions
  if (prescriptions[prescriptionIndex].status === "dispensed") return false
  
  const oldPrescription = {...prescriptions[prescriptionIndex]}
  const now = new Date().toISOString()
  
  // Handle status changes specially
  if (updates.status) {
    const currentStatus = prescriptions[prescriptionIndex].status
    const newStatus = updates.status
    if (!allowTransition(currentStatus as Prescription['status'], newStatus as Prescription['status'])) {
      return false
    }
  }
  
  // Track modification in audit trail
  const modification: PrescriptionModification = {
    id: `mod-${Date.now()}`,
    prescriptionId: prescriptionId,
    modifiedBy: userId,
    modifiedAt: now,
    fieldChanged: Object.keys(updates)[0] || "multiple",
    oldValue: "", // Would need to track old values
    newValue: "", // Would need to track new values
    reason: modificationReason || "Unspecified"
  };
  
  prescriptions[prescriptionIndex] = {
    ...prescriptions[prescriptionIndex],
    ...updates,
    updatedAt: now,
    lastStatusChangedAt: updates.status ? now : prescriptions[prescriptionIndex].lastStatusChangedAt,
    // Add modification to history if it doesn't exist yet
    modificationHistory: prescriptions[prescriptionIndex].modificationHistory 
      ? [...prescriptions[prescriptionIndex].modificationHistory!, modification]
      : [modification]
  }
  
  savePrescriptions(prescriptions)
  
  // Log activity
  const user = getUserById(userId)
  if (user) {
    const actionType = updates.status === "cancelled" ? "PRESCRIPTION_CANCELLED" : 
                      updates.status === "dispensed" ? "PRESCRIPTION_DISPENSED" : 
                      "PRESCRIPTION_MODIFIED"
                      
    logActivity({
      userId: userId,
      userName: user.name,
      userRole: user.role,
      facilityId: user.facilityId,
      prescriptionId: prescriptionId,
      action: actionType,
      details: `Prescription ${prescriptionId} ${updates.status === "cancelled" ? "cancelled" : updates.status === "dispensed" ? "dispensed" : "modified"} by ${user.name}${modificationReason ? ` - Reason: ${modificationReason}` : ""}`,
      metadata: { 
        prescriptionId,
        changes: Object.keys(updates),
        oldStatus: oldPrescription.status,
        newStatus: updates.status
      }
    })
  }
  
  return true
}

// Enhanced Prescription Cancellation with Reason
export function cancelPrescriptionWithReason(prescriptionId: string, userId: string, reason: string): boolean {
  const prescriptions = getPrescriptions();
  const index = prescriptions.findIndex(p => p.id === prescriptionId);
  if (index === -1) return false;

  const current = prescriptions[index];
  if (current.status === "dispensed") return false; // Cannot cancel dispensed

  const now = new Date().toISOString();
  // Enforce state machine where possible
  if (!allowTransition(current.status, 'cancelled')) {
    return false;
  }

  prescriptions[index] = {
    ...current,
    status: 'cancelled',
    cancellationReason: reason,
    cancelledAt: now,
    updatedAt: now,
    lastStatusChangedAt: now,
    modifiedBy: userId
  };

  savePrescriptions(prescriptions);

  const user = getUserById(userId);
  if (user) {
    logActivity({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      facilityId: user.facilityId,
      prescriptionId,
      action: 'PRESCRIPTION_CANCELLED',
      details: `Prescription ${prescriptionId} cancelled by ${user.name}${reason ? ` - Reason: ${reason}` : ''}`,
      metadata: { prescriptionId, reason }
    });
  }

  return true;
}

// Doctor Activity persistence (simple local storage implementation similar to others)
export function getDoctorActivities(): DoctorActivity[] {
  if (typeof window === 'undefined') return [];
  const v = localStorage.getItem('doctorActivities');
  return v ? JSON.parse(v) : [];
}

export function saveDoctorActivities(activities: DoctorActivity[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('doctorActivities', JSON.stringify(activities));
}

export function logDoctorActivity(activity: Omit<DoctorActivity, 'id'>) {
  const activities = getDoctorActivities();
  const id = `${new Date().toISOString().split('T')[0]}-${Date.now()}`;
  activities.push({ id, ...activity });
  saveDoctorActivities(activities);
}

// Pharmacy Activity persistence
export function getPharmacyActivities(): PharmacyActivity[] {
  if (typeof window === 'undefined') return [];
  const v = localStorage.getItem('pharmacyActivities');
  return v ? JSON.parse(v) : [];
}

export function savePharmacyActivities(activities: PharmacyActivity[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('pharmacyActivities', JSON.stringify(activities));
}

export function logPharmacyActivity(activity: Omit<PharmacyActivity, 'id'>) {
  const activities = getPharmacyActivities();
  const id = `${new Date().toISOString().split('T')[0]}-${Date.now()}`;
  activities.push({ id, ...activity });
  savePharmacyActivities(activities);
}

// Basic anomaly helpers (stubs) referenced by checkSuspiciousActivity
export function calculatePrescriptionAnomalyScore(p: Prescription): { score: number; riskLevel: 'low'|'medium'|'high'|'critical'; factors: string[] } {
  let score = 0; const factors: string[] = [];
  if (p.isControlledSubstance) { score += 30; factors.push('controlled-substance'); }
  if ((p.medications?.length || 0) > 3) { score += 10; factors.push('polypharmacy'); }
  if (p.notes && p.notes.toLowerCase().includes('emergency')) { score += 10; factors.push('emergency'); }
  const level = score >= 80 ? 'critical' : score >= 50 ? 'high' : score >= 20 ? 'medium' : 'low';
  return { score, riskLevel: level, factors };
}

export function detectDuplicatePrescriptions(patientId: string, medName: string, days: number): Prescription[] {
  const all = getPrescriptions();
  const cutoff = Date.now() - days*24*60*60*1000;
  return all.filter(p => p.patientId === patientId && new Date(p.createdAt).getTime() >= cutoff && p.medications.some(m => m.name.toLowerCase().includes(medName.toLowerCase())));
}

export function detectDoctorAnomalies(doctorId: string, days: number): { anomalyType: string; details: string; score?: number }[] {
  const activities = getDoctorActivities();
  const recent = activities.filter(a => a.doctorId === doctorId);
  if (recent.length > 20) {
    return [{ anomalyType: 'volume', details: 'High prescription volume', score: 45 }];
  }
  return [];
}

export function detectPharmacyAnomalies(pharmacyId: string, days: number): { anomalyType: string; details: string; score?: number }[] {
  const activities = getPharmacyActivities();
  const recent = activities.filter(a => a.pharmacyId === pharmacyId);
  if (recent.some(a => a.duplicatePrescriptionsFilled > 3)) {
    return [{ anomalyType: 'duplicates', details: 'Multiple duplicate fills detected', score: 55 }];
  }
  return [];
}

export function detectBlackMarketResale(patientId: string, days: number): { anomalyType: string; details: string; score?: number }[] {
  // Stub for demo
  return [];
}
