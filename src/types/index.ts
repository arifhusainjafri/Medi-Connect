export type UserRole = 'doctor' | 'specialist' | 'nurse' | 'hospital_admin' | 'super_admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  department: string;
  hospital: string;
  avatar: string;
  phone: string;
  status: 'available' | 'in_consultation' | 'in_surgery' | 'offline' | 'on_call';
  biometricsEnabled: boolean;
  mfaEnabled: boolean;
}

export type PatientStatus = 'critical' | 'admitted' | 'outpatient' | 'discharged';

export interface VitalSignHistory {
  timestamp: string;
  heartRate: number;
  bpSystolic: number;
  bpDiastolic: number;
  temp: number;
  spo2: number;
  respiratoryRate: number;
}

export interface SleepAnalytics {
  totalHours: string;
  deepHours: string;
  lightHours: string;
  remHours: string;
  weeklyTrend: { day: string; hours: number; efficiency: number }[];
}

export interface BodyStatistics {
  lungs: number;
  heart: number;
  brain: number;
  stomach: number;
  joints: number;
  liver: number;
  descriptions: {
    lungs: string;
    heart: string;
    brain: string;
    stomach: string;
    joints: string;
    liver: string;
  };
}

export interface Allergy {
  allergen: string;
  severity: 'mild' | 'moderate' | 'severe';
  reaction: string;
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  route: string;
  startDate: string;
  prescribedBy: string;
  status: 'active' | 'completed' | 'paused';
}

export interface ClinicalNote {
  id: string;
  author: string;
  authorRole: string;
  authorAvatar: string;
  timestamp: string;
  type: 'SOAP Note' | 'Consultation Note' | 'Progress Note' | 'Discharge Summary';
  subjective?: string;
  objective?: string;
  assessment?: string;
  plan?: string;
  text?: string;
}

export interface CareTeamMember {
  id: string;
  name: string;
  role: string;
  department: string;
  hospital: string;
  avatar: string;
  phone: string;
  email: string;
  isPrimary?: boolean;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  title: string;
  category: 'Lab Reports' | 'Radiology' | 'Prescriptions' | 'Clinical Notes' | 'Discharge Summary';
  subType: 'blood' | 'urine' | 'pathology' | 'xray' | 'mri' | 'ct' | 'ultrasound' | 'rx' | 'notes';
  date: string;
  doctor: string;
  status: 'final' | 'preliminary' | 'urgent';
  fileFormat: 'DICOM' | 'PDF' | 'IMAGE';
  summary: string;
  findings: string;
  impression: string;
  dicomModality?: 'MRI' | 'CT' | 'CR' | 'US';
  sliceCount?: number;
  images?: string[];
  annotationsCount?: number;
}

export interface Patient {
  id: string;
  mrn: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup: string;
  dob: string;
  phone: string;
  email: string;
  hospital: string;
  room: string;
  status: PatientStatus;
  primaryDoctor: string;
  primaryDoctorTitle: string;
  primaryDoctorHospital: string;
  primaryDoctorPhone: string;
  avatar: string;
  diagnosis: string;
  admissionDate: string;
  vitals: {
    heartRate: number;
    bpSystolic: number;
    bpDiastolic: number;
    temp: number;
    spo2: number;
    respiratoryRate: number;
    caloriesBurnedToday: number;
    caloriesBurnedYesterday: number;
    caloriesDailyAvg: number;
  };
  vitalsHistory: VitalSignHistory[];
  sleepAnalytics: SleepAnalytics;
  bodyStats: BodyStatistics;
  allergies: Allergy[];
  currentMedications: Medication[];
  diagnoses: string[];
  surgeries: string[];
  medicalHistory: string[];
  familyHistory: string[];
  notes: ClinicalNote[];
  treatmentPlans: {
    id: string;
    goal: string;
    status: 'in_progress' | 'achieved' | 'pending';
    targetDate: string;
  }[];
  careTeam: CareTeamMember[];
  followUpTimeline: {
    date: string;
    event: string;
    doctor: string;
    completed: boolean;
  }[];
}

export interface Referral {
  id: string;
  patientId: string;
  patientName: string;
  patientAge: number;
  patientMrn: string;
  fromDoctor: string;
  fromDoctorHospital: string;
  toDoctor: string;
  toSpecialist: string;
  department: string;
  hospital: string;
  priority: 'normal' | 'urgent' | 'emergency';
  reason: string;
  notes: string;
  status: 'sent' | 'accepted' | 'rejected' | 'completed';
  date: string;
  attachedRecordsCount: number;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientAvatar: string;
  patientMrn: string;
  doctorId: string;
  doctorName: string;
  doctorRole: string;
  date: string;
  time: string;
  duration: string;
  type: 'video' | 'in_person' | 'emergency_review';
  status: 'upcoming' | 'in_progress' | 'completed' | 'cancelled';
  diagnosis: string;
  meetingLink?: string;
  notes?: string;
}

export interface CaseMessage {
  id: string;
  channelId: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  authorAvatar: string;
  content: string;
  timestamp: string;
  reactions: { emoji: string; count: number; users: string[] }[];
  attachments?: {
    id: string;
    name: string;
    type: 'dicom' | 'pdf' | 'audio' | 'image';
    size: string;
  }[];
  isVoiceNote?: boolean;
  voiceDuration?: string;
  mentions?: string[];
}

export interface CaseChannel {
  id: string;
  patientId: string;
  patientName: string;
  title: string;
  department: string;
  unreadCount: number;
  lastMessage: string;
  lastMessageTime: string;
  isUrgent?: boolean;
  participants: CareTeamMember[];
}

export interface CareTask {
  id: string;
  patientId: string;
  patientName: string;
  title: string;
  category: 'Assessment' | 'Lab Order' | 'Follow-Up' | 'Nurse Task' | 'Medication Admin';
  assignedTo: string;
  assignedToRole: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'in_progress' | 'completed';
  dueDate: string;
}

export interface EmergencyCase {
  id: string;
  patientId: string;
  patientName: string;
  age: number;
  room: string;
  codeType: 'Code Blue' | 'Trauma Alert' | 'Telemetry Critical' | 'Stroke Code';
  severity: 'Critical Tier 1' | 'Critical Tier 2';
  heartRate: number;
  spo2: number;
  bloodPressure: string;
  chiefComplaint: string;
  elapsedTime: string;
  respondersCount: number;
  status: 'active' | 'stabilized' | 'escalated';
}

export interface AIAssistantAnalysis {
  patientId: string;
  summary: string;
  keyFindings: string[];
  riskDetections: {
    risk: string;
    level: 'Low' | 'Moderate' | 'High' | 'Critical';
    evidence: string;
  }[];
  drugInteractions: {
    pair: string;
    severity: 'Mild' | 'Moderate' | 'Severe';
    recommendation: string;
  }[];
  recommendedNextSteps: string[];
  clinicalTrialMatches?: string[];
}

export interface Prescription {
  id: string;
  patientId: string;
  patientName: string;
  patientMrn: string;
  prescribedBy: string;
  drugName: string;
  dosage: string;
  route: string;
  duration: string;
  refills: string;
  notes: string;
  signatureHash: string;
  status: 'active' | 'completed' | 'cancelled';
  createdAt?: string;
}

