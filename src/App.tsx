import React, { useEffect, useState } from 'react';
import { UserProfile, UserRole, Patient } from './types';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DatabaseProvider, useDatabase } from './context/DataContext';
import { AuthFlow } from './components/auth/AuthFlow';
import { DeviceFrame, DeviceMode } from './components/layout/DeviceFrame';
import { AppLayout, ActiveView } from './components/layout/AppLayout';
import { DoctorDashboard } from './components/dashboard/DoctorDashboard';
import { PatientList } from './components/patients/PatientList';
import { PatientProfile } from './components/patients/PatientProfile';
import { DicomViewer } from './components/dicom/DicomViewer';
import { CollaborationCenter } from './components/collaboration/CollaborationCenter';
import { VideoConsultationModal } from './components/collaboration/VideoConsultationModal';
import { ReferralManager } from './components/referrals/ReferralManager';
import { AppointmentCalendar } from './components/appointments/AppointmentCalendar';
import { EmergencyDashboard } from './components/emergency/EmergencyDashboard';
import { ClinicalAIAssistant } from './components/ai/ClinicalAIAssistant';
import { AnalyticsModule } from './components/analytics/AnalyticsModule';
import { ArchitectureViewer } from './components/architecture/ArchitectureViewer';
import { Users, Plus } from 'lucide-react';

function AppShell() {
  const { user, isAuthenticated, logout } = useAuth();
  const { patients, addPatientNote, updateVitals, getProfileForRole } = useDatabase();

  // App Persona State synced to JWT-authenticated user
  const [currentRole, setCurrentRole] = useState<UserRole>('doctor');

  useEffect(() => {
    if (user?.role) {
      setCurrentRole(user.role);
    }
  }, [user]);

  // Device & Environment Configuration
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('ipad');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  // Navigation State
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  // Modals & Overlays
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [videoConsultPatientId, setVideoConsultPatientId] = useState<string | null>(null);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiPatientId, setAiPatientId] = useState<string | null>(null);

  // Always resolve against live DB patient records
  const selectedPatient: Patient | null =
    patients.find((p) => p.id === selectedPatientId) || patients[0] || null;
  const videoConsultPatient: Patient | null =
    patients.find((p) => p.id === videoConsultPatientId) || selectedPatient;
  const aiPatient: Patient | null =
    patients.find((p) => p.id === aiPatientId) || selectedPatient;

  useEffect(() => {
    if (!selectedPatientId && patients.length > 0) {
      setSelectedPatientId(patients[0].id);
    } else if (selectedPatientId && patients.length > 0 && !patients.some((p) => p.id === selectedPatientId)) {
      setSelectedPatientId(patients[0].id);
    } else if (patients.length === 0 && selectedPatientId !== null) {
      setSelectedPatientId(null);
    }
  }, [patients, selectedPatientId]);

  const handleLoginSuccess = (authenticatedUser: UserProfile) => {
    setCurrentRole(authenticatedUser.role);
    setActiveView('dashboard');
  };

  const handleLogout = () => {
    logout().catch(() => {});
    setSelectedPatientId(null);
    setActiveView('dashboard');
  };

  const handleSelectPatient = (patient: Patient) => {
    setSelectedPatientId(patient.id);
  };

  const handleStartVideoConsult = (patient: Patient) => {
    setVideoConsultPatientId(patient.id);
    setIsVideoModalOpen(true);
  };

  const handleOpenAiModal = (patient: Patient) => {
    setAiPatientId(patient.id);
    setIsAiModalOpen(true);
  };

  const handleApplySoapNote = async (
    target: Patient,
    soap: { subjective: string; objective: string; assessment: string; plan: string }
  ) => {
    const profile = getProfileForRole(currentRole);
    await addPatientNote(target, {
      id: `note-${Date.now()}`,
      author: profile.name,
      authorRole: profile.title,
      authorAvatar: profile.avatar,
      timestamp: new Date().toLocaleString(),
      type: 'SOAP Note',
      subjective: soap.subjective,
      objective: soap.objective,
      assessment: soap.assessment,
      plan: soap.plan,
    });
  };

  const renderEmptyPatientState = (title: string, description: string) => (
    <div className="h-full flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white dark:bg-[#0e1514] rounded-3xl p-8 text-center border border-[#dbe5e3] dark:border-[#22302e] shadow-xs space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-[#c4ebe6] dark:bg-[#1a504c]/40 text-[#1a504c] dark:text-[#85d5cc] flex items-center justify-center mx-auto">
          <Users className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-base font-bold text-[#191c1b] dark:text-[#e0e3e2]">{title}</h3>
          <p className="text-xs text-[#4a6360] dark:text-[#a0b0ae] mt-1">{description}</p>
        </div>
        <button
          onClick={() => setActiveView('patients')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white text-xs font-semibold shadow-xs transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Go to Patients</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      {!isAuthenticated ? (
        <AuthFlow
          onLoginSuccess={handleLoginSuccess}
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
        />
      ) : (
        <DeviceFrame
          deviceMode={deviceMode}
          setDeviceMode={setDeviceMode}
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          isOffline={isOffline}
          setIsOffline={setIsOffline}
          currentRole={currentRole}
          setCurrentRole={setCurrentRole}
          onLogout={handleLogout}
        >
          <AppLayout
            activeView={activeView}
            setActiveView={setActiveView}
            currentRole={currentRole}
            selectedPatient={selectedPatient}
            setSelectedPatient={handleSelectPatient}
            deviceMode={deviceMode}
            isDarkMode={isDarkMode}
            setIsDarkMode={setIsDarkMode}
            onStartVideoConsult={handleStartVideoConsult}
          >
            {/* View Switcher Router */}
            {activeView === 'dashboard' && (
              <DoctorDashboard
                currentRole={currentRole}
                onSelectPatient={(p) => {
                  handleSelectPatient(p);
                  setActiveView('patient_profile');
                }}
                onOpenPatients={() => setActiveView('patients')}
                onStartVideoConsult={handleStartVideoConsult}
                onOpenCollaboration={() => setActiveView('collaboration')}
                onOpenReferrals={() => setActiveView('referrals')}
                onOpenDicomViewer={() => setActiveView('dicom')}
                onOpenEmergency={() => setActiveView('emergency')}
                onOpenAI={handleOpenAiModal}
                isDarkMode={isDarkMode}
              />
            )}

            {activeView === 'patients' && (
              <PatientList
                currentRole={currentRole}
                onSelectPatient={(p) => {
                  handleSelectPatient(p);
                  setActiveView('patient_profile');
                }}
                onStartVideoConsult={handleStartVideoConsult}
                onOpenReferral={(p) => {
                  handleSelectPatient(p);
                  setActiveView('referrals');
                }}
                isDarkMode={isDarkMode}
              />
            )}

            {activeView === 'patient_profile' &&
              (selectedPatient ? (
                <PatientProfile
                  patient={selectedPatient}
                  currentRole={currentRole}
                  onOpenDicomViewer={() => setActiveView('dicom')}
                  onStartVideoConsult={handleStartVideoConsult}
                  onOpenCollaboration={() => setActiveView('collaboration')}
                  onOpenReferralModal={() => setActiveView('referrals')}
                  onOpenAIModal={handleOpenAiModal}
                  onUpdateVitals={async (newVitals) => {
                    await updateVitals(selectedPatient, newVitals);
                  }}
                  onDeleted={() => {
                    setSelectedPatientId(null);
                    setActiveView('patients');
                  }}
                  isDarkMode={isDarkMode}
                />
              ) : (
                renderEmptyPatientState(
                  'No patient selected',
                  'Admit a new patient or select a patient from the directory to open their 360° clinical chart.'
                )
              ))}

            {activeView === 'dicom' && (
              <DicomViewer
                onClose={() => setActiveView(selectedPatient ? 'patient_profile' : 'dashboard')}
                isDarkMode={isDarkMode}
              />
            )}

            {activeView === 'collaboration' && (
              <CollaborationCenter
                currentRole={currentRole}
                selectedPatientId={selectedPatient?.id}
                onStartVideoConsult={handleStartVideoConsult}
                onOpenDicomViewer={() => setActiveView('dicom')}
                isDarkMode={isDarkMode}
              />
            )}

            {activeView === 'referrals' && (
              <ReferralManager
                currentRole={currentRole}
                preselectedPatient={selectedPatient}
                onClose={() => setActiveView('dashboard')}
                isDarkMode={isDarkMode}
              />
            )}

            {activeView === 'appointments' && (
              <AppointmentCalendar
                currentRole={currentRole}
                onStartVideoConsult={handleStartVideoConsult}
                isDarkMode={isDarkMode}
              />
            )}

            {activeView === 'emergency' && (
              <EmergencyDashboard
                currentRole={currentRole}
                onSelectPatient={(p) => {
                  handleSelectPatient(p);
                  setActiveView('patient_profile');
                }}
                onStartVideoConsult={handleStartVideoConsult}
                isDarkMode={isDarkMode}
              />
            )}

            {activeView === 'ai' &&
              (selectedPatient ? (
                <ClinicalAIAssistant
                  patient={selectedPatient}
                  onApplySoapNote={(soap) => handleApplySoapNote(selectedPatient, soap)}
                  onClose={() => setActiveView('patient_profile')}
                  isDarkMode={isDarkMode}
                />
              ) : (
                renderEmptyPatientState(
                  'No patient available for review',
                  'Add a patient record in Supabase first to generate a grounded clinical summary and SOAP note.'
                )
              ))}

            {activeView === 'analytics' && (
              <AnalyticsModule
                currentRole={currentRole}
                isDarkMode={isDarkMode}
              />
            )}

            {activeView === 'architecture' && (
              <ArchitectureViewer
                isDarkMode={isDarkMode}
              />
            )}

            {/* Video Consultation Modal Overlay */}
            {isVideoModalOpen && videoConsultPatient && (
              <VideoConsultationModal
                patient={videoConsultPatient}
                currentRole={currentRole}
                onClose={() => setIsVideoModalOpen(false)}
                isDarkMode={isDarkMode}
              />
            )}

            {/* AI Assistant Modal Overlay */}
            {isAiModalOpen && aiPatient && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="w-full max-w-4xl h-[85vh] bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800">
                  <ClinicalAIAssistant
                    patient={aiPatient}
                    onApplySoapNote={(soap) => handleApplySoapNote(aiPatient, soap)}
                    onClose={() => setIsAiModalOpen(false)}
                    isDarkMode={isDarkMode}
                  />
                </div>
              </div>
            )}
          </AppLayout>
        </DeviceFrame>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <DatabaseProvider>
        <AppShell />
      </DatabaseProvider>
    </AuthProvider>
  );
}
