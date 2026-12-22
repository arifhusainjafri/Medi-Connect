import { requireSupabase } from '../lib/supabase';
import {
  AIAssistantAnalysis,
  Appointment,
  CaseChannel,
  CaseMessage,
  ClinicalNote,
  EmergencyCase,
  Patient,
  Prescription,
  Referral,
  UserProfile,
  UserRole,
} from '../types';

type DbRow = Record<string, any>;

function handleDbError(operation: string, error: unknown): never {
  console.error(`[Supabase:${operation}]`, error);
  const message =
    typeof error === 'object' && error !== null && 'message' in error
      ? String((error as { message: unknown }).message)
      : 'Database request failed';

  if (/relation .* does not exist/i.test(message) || /could not find the table/i.test(message)) {
    throw new Error('Database tables are not initialized yet. Run supabase/schema.sql in your Supabase SQL Editor.');
  }
  if (/row-level security/i.test(message) || /permission denied/i.test(message)) {
    throw new Error('Database permission denied. Check your Supabase RLS policies.');
  }
  if (/duplicate key value/i.test(message)) {
    throw new Error('A record with that unique identifier (e.g., MRN or email) already exists.');
  }
  throw new Error(`Unable to complete ${operation}. Please try again.`);
}

export const DEFAULT_PATIENT_VITALS: Patient['vitals'] = {
  heartRate: 78,
  bpSystolic: 120,
  bpDiastolic: 80,
  temp: 36.6,
  spo2: 98,
  respiratoryRate: 16,
  caloriesBurnedToday: 0,
  caloriesBurnedYesterday: 0,
  caloriesDailyAvg: 0,
};

export const DEFAULT_SLEEP_ANALYTICS: Patient['sleepAnalytics'] = {
  totalHours: '0h 0m',
  deepHours: '0h 0m',
  lightHours: '0h 0m',
  remHours: '0h 0m',
  weeklyTrend: [],
};

export const DEFAULT_BODY_STATS: Patient['bodyStats'] = {
  lungs: 100,
  heart: 100,
  brain: 100,
  stomach: 100,
  joints: 100,
  liver: 100,
  descriptions: {
    lungs: 'No abnormal findings recorded.',
    heart: 'No abnormal findings recorded.',
    brain: 'No abnormal findings recorded.',
    stomach: 'No abnormal findings recorded.',
    joints: 'No abnormal findings recorded.',
    liver: 'No abnormal findings recorded.',
  },
};

export function createEmptyRoleProfile(role: UserRole): UserProfile {
  const meta: Record<UserRole, { name: string; title: string; department: string }> = {
    doctor: { name: 'Attending Physician', title: 'Consultant Physician', department: 'Internal Medicine' },
    specialist: { name: 'On-Call Specialist', title: 'Tertiary Specialist', department: 'Specialty Consult' },
    nurse: { name: 'Charge Nurse', title: 'Registered Nurse', department: 'Inpatient Care' },
    hospital_admin: { name: 'Hospital Administrator', title: 'Operations Director', department: 'Administration' },
    super_admin: { name: 'System Administrator', title: 'Clinical Systems Lead', department: 'IT & Compliance' },
  };
  const info = meta[role] || meta.doctor;
  return {
    id: `role-${role}`,
    name: info.name,
    email: `${role}@hospital.local`,
    role,
    title: info.title,
    department: info.department,
    hospital: 'Royal Melbourne Hospital',
    avatar: '',
    phone: '',
    status: 'available',
    biometricsEnabled: false,
    mfaEnabled: false,
  };
}

// -----------------------------------------------------------------------------
// Row Mappers (snake_case <-> camelCase)
// -----------------------------------------------------------------------------
function mapUserProfile(row: DbRow): UserProfile {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    title: row.title || '',
    department: row.department || '',
    hospital: row.hospital || '',
    avatar: row.avatar || '',
    phone: row.phone || '',
    status: row.status || 'available',
    biometricsEnabled: Boolean(row.biometrics_enabled),
    mfaEnabled: Boolean(row.mfa_enabled),
  };
}

function mapPatient(row: DbRow): Patient {
  return {
    id: row.id,
    mrn: row.mrn,
    name: row.name,
    age: Number(row.age ?? 0),
    gender: row.gender || 'Other',
    bloodGroup: row.blood_group || 'Unknown',
    dob: row.dob || '',
    phone: row.phone || '',
    email: row.email || '',
    hospital: row.hospital || 'Royal Melbourne Hospital',
    room: row.room || 'TBD',
    status: row.status || 'admitted',
    primaryDoctor: row.primary_doctor || 'Unassigned',
    primaryDoctorTitle: row.primary_doctor_title || '',
    primaryDoctorHospital: row.primary_doctor_hospital || '',
    primaryDoctorPhone: row.primary_doctor_phone || '',
    avatar: row.avatar || '',
    diagnosis: row.diagnosis || '',
    admissionDate: row.admission_date || new Date().toISOString().split('T')[0],
    vitals: { ...DEFAULT_PATIENT_VITALS, ...(row.vitals || {}) },
    vitalsHistory: Array.isArray(row.vitals_history) ? row.vitals_history : [],
    sleepAnalytics: { ...DEFAULT_SLEEP_ANALYTICS, ...(row.sleep_analytics || {}) },
    bodyStats: {
      ...DEFAULT_BODY_STATS,
      ...(row.body_stats || {}),
      descriptions: {
        ...DEFAULT_BODY_STATS.descriptions,
        ...((row.body_stats && row.body_stats.descriptions) || {}),
      },
    },
    allergies: Array.isArray(row.allergies) ? row.allergies : [],
    currentMedications: Array.isArray(row.current_medications) ? row.current_medications : [],
    diagnoses: Array.isArray(row.diagnoses) ? row.diagnoses : [],
    surgeries: Array.isArray(row.surgeries) ? row.surgeries : [],
    medicalHistory: Array.isArray(row.medical_history) ? row.medical_history : [],
    familyHistory: Array.isArray(row.family_history) ? row.family_history : [],
    notes: Array.isArray(row.notes) ? row.notes : [],
    treatmentPlans: Array.isArray(row.treatment_plans) ? row.treatment_plans : [],
    careTeam: Array.isArray(row.care_team) ? row.care_team : [],
    followUpTimeline: Array.isArray(row.follow_up_timeline) ? row.follow_up_timeline : [],
  };
}

function patientToRow(p: Partial<Patient>): DbRow {
  const row: DbRow = {};
  if (p.id !== undefined) row.id = p.id;
  if (p.mrn !== undefined) row.mrn = p.mrn;
  if (p.name !== undefined) row.name = p.name;
  if (p.age !== undefined) row.age = p.age;
  if (p.gender !== undefined) row.gender = p.gender;
  if (p.bloodGroup !== undefined) row.blood_group = p.bloodGroup;
  if (p.dob !== undefined) row.dob = p.dob;
  if (p.phone !== undefined) row.phone = p.phone;
  if (p.email !== undefined) row.email = p.email;
  if (p.hospital !== undefined) row.hospital = p.hospital;
  if (p.room !== undefined) row.room = p.room;
  if (p.status !== undefined) row.status = p.status;
  if (p.primaryDoctor !== undefined) row.primary_doctor = p.primaryDoctor;
  if (p.primaryDoctorTitle !== undefined) row.primary_doctor_title = p.primaryDoctorTitle;
  if (p.primaryDoctorHospital !== undefined) row.primary_doctor_hospital = p.primaryDoctorHospital;
  if (p.primaryDoctorPhone !== undefined) row.primary_doctor_phone = p.primaryDoctorPhone;
  if (p.avatar !== undefined) row.avatar = p.avatar;
  if (p.diagnosis !== undefined) row.diagnosis = p.diagnosis;
  if (p.admissionDate !== undefined) row.admission_date = p.admissionDate;
  if (p.vitals !== undefined) row.vitals = p.vitals;
  if (p.vitalsHistory !== undefined) row.vitals_history = p.vitalsHistory;
  if (p.sleepAnalytics !== undefined) row.sleep_analytics = p.sleepAnalytics;
  if (p.bodyStats !== undefined) row.body_stats = p.bodyStats;
  if (p.allergies !== undefined) row.allergies = p.allergies;
  if (p.currentMedications !== undefined) row.current_medications = p.currentMedications;
  if (p.diagnoses !== undefined) row.diagnoses = p.diagnoses;
  if (p.surgeries !== undefined) row.surgeries = p.surgeries;
  if (p.medicalHistory !== undefined) row.medical_history = p.medicalHistory;
  if (p.familyHistory !== undefined) row.family_history = p.familyHistory;
  if (p.notes !== undefined) row.notes = p.notes;
  if (p.treatmentPlans !== undefined) row.treatment_plans = p.treatmentPlans;
  if (p.careTeam !== undefined) row.care_team = p.careTeam;
  if (p.followUpTimeline !== undefined) row.follow_up_timeline = p.followUpTimeline;
  return row;
}

function mapReferral(row: DbRow): Referral {
  return {
    id: row.id,
    patientId: row.patient_id,
    patientName: row.patient_name,
    patientAge: Number(row.patient_age ?? 0),
    patientMrn: row.patient_mrn,
    fromDoctor: row.from_doctor,
    fromDoctorHospital: row.from_doctor_hospital || '',
    toDoctor: row.to_doctor,
    toSpecialist: row.to_specialist,
    department: row.department || '',
    hospital: row.hospital || '',
    priority: row.priority || 'normal',
    reason: row.reason,
    notes: row.notes || '',
    status: row.status || 'sent',
    date: row.date,
    attachedRecordsCount: Number(row.attached_records_count ?? 0),
  };
}

function mapAppointment(row: DbRow): Appointment {
  return {
    id: row.id,
    patientId: row.patient_id,
    patientName: row.patient_name,
    patientAvatar: row.patient_avatar || '',
    patientMrn: row.patient_mrn,
    doctorId: row.doctor_id || '',
    doctorName: row.doctor_name,
    doctorRole: row.doctor_role || '',
    date: row.date,
    time: row.time,
    duration: row.duration || '30 min',
    type: row.type || 'in_person',
    status: row.status || 'upcoming',
    diagnosis: row.diagnosis || '',
    meetingLink: row.meeting_link || undefined,
    notes: row.notes || undefined,
  };
}

function mapPrescription(row: DbRow): Prescription {
  return {
    id: row.id,
    patientId: row.patient_id,
    patientName: row.patient_name,
    patientMrn: row.patient_mrn,
    prescribedBy: row.prescribed_by,
    drugName: row.drug_name,
    dosage: row.dosage,
    route: row.route || 'Oral',
    duration: row.duration || '30 Days',
    refills: row.refills || '0',
    notes: row.notes || '',
    signatureHash: row.signature_hash || '',
    status: row.status || 'active',
    createdAt: row.created_at,
  };
}

function mapChannel(row: DbRow): CaseChannel {
  return {
    id: row.id,
    patientId: row.patient_id,
    patientName: row.patient_name,
    title: row.title,
    department: row.department || 'General',
    unreadCount: Number(row.unread_count ?? 0),
    lastMessage: row.last_message || '',
    lastMessageTime: row.last_message_time || '',
    isUrgent: Boolean(row.is_urgent),
    participants: Array.isArray(row.participants) ? row.participants : [],
  };
}

function mapMessage(row: DbRow): CaseMessage {
  return {
    id: row.id,
    channelId: row.channel_id,
    authorId: row.author_id,
    authorName: row.author_name,
    authorRole: row.author_role || '',
    authorAvatar: row.author_avatar || '',
    content: row.content,
    timestamp: row.timestamp || row.created_at || '',
    reactions: Array.isArray(row.reactions) ? row.reactions : [],
    attachments: Array.isArray(row.attachments) ? row.attachments : undefined,
    isVoiceNote: Boolean(row.is_voice_note),
    voiceDuration: row.voice_duration || undefined,
    mentions: Array.isArray(row.mentions) ? row.mentions : undefined,
  };
}

function mapEmergencyCase(row: DbRow): EmergencyCase {
  return {
    id: row.id,
    patientId: row.patient_id,
    patientName: row.patient_name,
    age: Number(row.age ?? 0),
    room: row.room || 'ED Bay 1',
    codeType: row.code_type,
    severity: row.severity || 'Critical Tier 1',
    heartRate: Number(row.heart_rate ?? 0),
    spo2: Number(row.spo2 ?? 98),
    bloodPressure: row.blood_pressure || '120/80',
    chiefComplaint: row.chief_complaint || '',
    elapsedTime: row.elapsed_time || '0m 00s',
    respondersCount: Number(row.responders_count ?? 1),
    status: row.status || 'active',
  };
}

function mapAiAnalysis(row: DbRow): AIAssistantAnalysis {
  return {
    patientId: row.patient_id,
    summary: row.summary || '',
    keyFindings: Array.isArray(row.key_findings) ? row.key_findings : [],
    riskDetections: Array.isArray(row.risk_detections) ? row.risk_detections : [],
    drugInteractions: Array.isArray(row.drug_interactions) ? row.drug_interactions : [],
    recommendedNextSteps: Array.isArray(row.recommended_next_steps) ? row.recommended_next_steps : [],
    clinicalTrialMatches: Array.isArray(row.clinical_trial_matches) ? row.clinical_trial_matches : [],
  };
}

// -----------------------------------------------------------------------------
// User Profiles
// -----------------------------------------------------------------------------
export async function fetchUserProfiles(): Promise<UserProfile[]> {
  const client = requireSupabase();
  const { data, error } = await client.from('user_profiles').select('*').order('name', { ascending: true });
  if (error) handleDbError('loading user profiles', error);
  return (data || []).map(mapUserProfile);
}

// -----------------------------------------------------------------------------
// Patients CRUD
// -----------------------------------------------------------------------------
export async function fetchPatients(): Promise<Patient[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('patients')
    .select('*')
    .order('admission_date', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) handleDbError('loading patients', error);
  return (data || []).map(mapPatient);
}

export async function createPatient(input: Omit<Patient, 'id'> & { id?: string }): Promise<Patient> {
  const client = requireSupabase();
  const payload = patientToRow(input);
  const { data, error } = await client.from('patients').insert(payload).select('*').single();
  if (error) handleDbError('creating patient', error);
  return mapPatient(data);
}

export async function updatePatient(id: string, updates: Partial<Patient>): Promise<Patient> {
  const client = requireSupabase();
  const payload = patientToRow(updates);
  delete payload.id;
  const { data, error } = await client.from('patients').update(payload).eq('id', id).select('*').single();
  if (error) handleDbError('updating patient', error);
  return mapPatient(data);
}

export async function deletePatient(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('patients').delete().eq('id', id);
  if (error) handleDbError('deleting patient', error);
}

export async function updatePatientVitals(
  patient: Patient,
  newVitals: Partial<Patient['vitals']>
): Promise<Patient> {
  const mergedVitals: Patient['vitals'] = { ...patient.vitals, ...newVitals };
  const entry = {
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    heartRate: mergedVitals.heartRate,
    bpSystolic: mergedVitals.bpSystolic,
    bpDiastolic: mergedVitals.bpDiastolic,
    temp: mergedVitals.temp,
    spo2: mergedVitals.spo2,
    respiratoryRate: mergedVitals.respiratoryRate,
  };
  const updatedHistory = [...(patient.vitalsHistory || []), entry].slice(-24);
  return updatePatient(patient.id, {
    vitals: mergedVitals,
    vitalsHistory: updatedHistory,
  });
}

export async function appendPatientNote(patient: Patient, note: ClinicalNote): Promise<Patient> {
  const updatedNotes = [note, ...(patient.notes || [])];
  return updatePatient(patient.id, { notes: updatedNotes });
}

// -----------------------------------------------------------------------------
// Referrals CRUD
// -----------------------------------------------------------------------------
export async function fetchReferrals(): Promise<Referral[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('referrals')
    .select('*')
    .order('date', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) handleDbError('loading referrals', error);
  return (data || []).map(mapReferral);
}

export async function createReferral(input: Omit<Referral, 'id'>): Promise<Referral> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('referrals')
    .insert({
      patient_id: input.patientId,
      patient_name: input.patientName,
      patient_age: input.patientAge,
      patient_mrn: input.patientMrn,
      from_doctor: input.fromDoctor,
      from_doctor_hospital: input.fromDoctorHospital,
      to_doctor: input.toDoctor,
      to_specialist: input.toSpecialist,
      department: input.department,
      hospital: input.hospital,
      priority: input.priority,
      reason: input.reason,
      notes: input.notes,
      status: input.status,
      date: input.date,
      attached_records_count: input.attachedRecordsCount,
    })
    .select('*')
    .single();
  if (error) handleDbError('creating referral', error);
  return mapReferral(data);
}

export async function updateReferralStatus(id: string, status: Referral['status']): Promise<Referral> {
  const client = requireSupabase();
  const { data, error } = await client.from('referrals').update({ status }).eq('id', id).select('*').single();
  if (error) handleDbError('updating referral', error);
  return mapReferral(data);
}

export async function deleteReferral(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('referrals').delete().eq('id', id);
  if (error) handleDbError('deleting referral', error);
}

// -----------------------------------------------------------------------------
// Appointments CRUD
// -----------------------------------------------------------------------------
export async function fetchAppointments(): Promise<Appointment[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('appointments')
    .select('*')
    .order('date', { ascending: true })
    .order('time', { ascending: true });
  if (error) handleDbError('loading appointments', error);
  return (data || []).map(mapAppointment);
}

export async function createAppointment(input: Omit<Appointment, 'id'>): Promise<Appointment> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('appointments')
    .insert({
      patient_id: input.patientId,
      patient_name: input.patientName,
      patient_avatar: input.patientAvatar,
      patient_mrn: input.patientMrn,
      doctor_id: input.doctorId,
      doctor_name: input.doctorName,
      doctor_role: input.doctorRole,
      date: input.date,
      time: input.time,
      duration: input.duration,
      type: input.type,
      status: input.status,
      diagnosis: input.diagnosis,
      meeting_link: input.meetingLink ?? null,
      notes: input.notes ?? null,
    })
    .select('*')
    .single();
  if (error) handleDbError('creating appointment', error);
  return mapAppointment(data);
}

export async function updateAppointmentStatus(id: string, status: Appointment['status']): Promise<Appointment> {
  const client = requireSupabase();
  const { data, error } = await client.from('appointments').update({ status }).eq('id', id).select('*').single();
  if (error) handleDbError('updating appointment', error);
  return mapAppointment(data);
}

export async function deleteAppointment(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('appointments').delete().eq('id', id);
  if (error) handleDbError('deleting appointment', error);
}

// -----------------------------------------------------------------------------
// Prescriptions CRUD
// -----------------------------------------------------------------------------
export async function fetchPrescriptions(): Promise<Prescription[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('prescriptions')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) handleDbError('loading prescriptions', error);
  return (data || []).map(mapPrescription);
}

export async function createPrescription(input: Omit<Prescription, 'id' | 'createdAt'>): Promise<Prescription> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('prescriptions')
    .insert({
      patient_id: input.patientId,
      patient_name: input.patientName,
      patient_mrn: input.patientMrn,
      prescribed_by: input.prescribedBy,
      drug_name: input.drugName,
      dosage: input.dosage,
      route: input.route,
      duration: input.duration,
      refills: input.refills,
      notes: input.notes,
      signature_hash: input.signatureHash,
      status: input.status,
    })
    .select('*')
    .single();
  if (error) handleDbError('creating prescription', error);
  return mapPrescription(data);
}

export async function deletePrescription(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('prescriptions').delete().eq('id', id);
  if (error) handleDbError('deleting prescription', error);
}

// -----------------------------------------------------------------------------
// Case Channels & Messages CRUD
// -----------------------------------------------------------------------------
export async function fetchCaseChannels(): Promise<CaseChannel[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('case_channels')
    .select('*')
    .order('updated_at', { ascending: false });
  if (error) handleDbError('loading case channels', error);
  return (data || []).map(mapChannel);
}

export async function createCaseChannel(input: Omit<CaseChannel, 'id'>): Promise<CaseChannel> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('case_channels')
    .insert({
      patient_id: input.patientId,
      patient_name: input.patientName,
      title: input.title,
      department: input.department,
      unread_count: input.unreadCount,
      last_message: input.lastMessage,
      last_message_time: input.lastMessageTime,
      is_urgent: Boolean(input.isUrgent),
      participants: input.participants,
    })
    .select('*')
    .single();
  if (error) handleDbError('creating channel', error);
  return mapChannel(data);
}

export async function deleteCaseChannel(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('case_channels').delete().eq('id', id);
  if (error) handleDbError('deleting channel', error);
}

export async function fetchCaseMessages(channelId: string): Promise<CaseMessage[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('case_messages')
    .select('*')
    .eq('channel_id', channelId)
    .order('created_at', { ascending: true });
  if (error) handleDbError('loading messages', error);
  return (data || []).map(mapMessage);
}

export async function createCaseMessage(input: Omit<CaseMessage, 'id'>): Promise<CaseMessage> {
  const client = requireSupabase();
  const timestamp = input.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const { data, error } = await client
    .from('case_messages')
    .insert({
      channel_id: input.channelId,
      author_id: input.authorId,
      author_name: input.authorName,
      author_role: input.authorRole,
      author_avatar: input.authorAvatar,
      content: input.content,
      timestamp,
      reactions: input.reactions || [],
      attachments: input.attachments ?? null,
      is_voice_note: Boolean(input.isVoiceNote),
      voice_duration: input.voiceDuration ?? null,
      mentions: input.mentions ?? null,
    })
    .select('*')
    .single();
  if (error) handleDbError('sending message', error);

  await client
    .from('case_channels')
    .update({ last_message: input.content, last_message_time: timestamp })
    .eq('id', input.channelId);

  return mapMessage(data);
}

export async function deleteCaseMessage(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('case_messages').delete().eq('id', id);
  if (error) handleDbError('deleting message', error);
}

// -----------------------------------------------------------------------------
// Emergency Cases CRUD
// -----------------------------------------------------------------------------
export async function fetchEmergencyCases(): Promise<EmergencyCase[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('emergency_cases')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) handleDbError('loading emergency cases', error);
  return (data || []).map(mapEmergencyCase);
}

export async function createEmergencyCase(input: Omit<EmergencyCase, 'id'>): Promise<EmergencyCase> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('emergency_cases')
    .insert({
      patient_id: input.patientId,
      patient_name: input.patientName,
      age: input.age,
      room: input.room,
      code_type: input.codeType,
      severity: input.severity,
      heart_rate: input.heartRate,
      spo2: input.spo2,
      blood_pressure: input.bloodPressure,
      chief_complaint: input.chiefComplaint,
      elapsed_time: input.elapsedTime,
      responders_count: input.respondersCount,
      status: input.status,
    })
    .select('*')
    .single();
  if (error) handleDbError('creating emergency case', error);
  return mapEmergencyCase(data);
}

export async function updateEmergencyCaseStatus(
  id: string,
  status: EmergencyCase['status']
): Promise<EmergencyCase> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('emergency_cases')
    .update({ status })
    .eq('id', id)
    .select('*')
    .single();
  if (error) handleDbError('updating emergency case', error);
  return mapEmergencyCase(data);
}

export async function deleteEmergencyCase(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('emergency_cases').delete().eq('id', id);
  if (error) handleDbError('deleting emergency case', error);
}

// -----------------------------------------------------------------------------
// AI Analyses
// -----------------------------------------------------------------------------
export async function fetchAiAnalysis(patientId: string): Promise<AIAssistantAnalysis | null> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('ai_analyses')
    .select('*')
    .eq('patient_id', patientId)
    .maybeSingle();
  if (error) handleDbError('loading AI analysis', error);
  return data ? mapAiAnalysis(data) : null;
}

export async function upsertAiAnalysis(analysis: AIAssistantAnalysis): Promise<AIAssistantAnalysis> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('ai_analyses')
    .upsert({
      patient_id: analysis.patientId,
      summary: analysis.summary,
      key_findings: analysis.keyFindings,
      risk_detections: analysis.riskDetections,
      drug_interactions: analysis.drugInteractions,
      recommended_next_steps: analysis.recommendedNextSteps,
      clinical_trial_matches: analysis.clinicalTrialMatches || [],
    })
    .select('*')
    .single();
  if (error) handleDbError('saving AI analysis', error);
  return mapAiAnalysis(data);
}
