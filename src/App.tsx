import React, { useState } from 'react';
import { UserRole, Patient } from './types';
import { MOCK_PATIENTS } from './data/mockData';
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

export default function App() {
  // App Authentication & Persona State
  const [isLoggedIn, setIsLoggedIn] = useState(true); // Default logged in for immediate showcase, user can test lock screen
  const [currentRole, setCurrentRole] = useState<UserRole>('doctor');

  // Device & Environment Configuration
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('ipad');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  // Navigation State
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [selectedPatient, setSelectedPatient] = useState<Patient>(MOCK_PATIENTS[0]); // Alex Murphy AHBP009 reference!

  // Modals & Overlays
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [videoConsultPatient, setVideoConsultPatient] = useState<Patient>(MOCK_PATIENTS[0]);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiPatient, setAiPatient] = useState<Patient>(MOCK_PATIENTS[0]);

  const handleLoginSuccess = (role: UserRole) => {
    setCurrentRole(role);
    setIsLoggedIn(true);
    setActiveView('dashboard');
  };

  const handleStartVideoConsult = (patient: Patient) => {
    setVideoConsultPatient(patient);
    setIsVideoModalOpen(true);
  };

  const handleOpenAiModal = (patient: Patient) => {
    setAiPatient(patient);
    setIsAiModalOpen(true);
  };

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      {!isLoggedIn ? (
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
          onLogout={() => setIsLoggedIn(false)}
        >
          <AppLayout
            activeView={activeView}
            setActiveView={setActiveView}
            currentRole={currentRole}
            selectedPatient={selectedPatient}
            setSelectedPatient={setSelectedPatient}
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
                  setSelectedPatient(p);
                  setActiveView('patient_profile');
                }}
                onStartVideoConsult={handleStartVideoConsult}
                onOpenCollaboration={(pId) => {
                  setActiveView('collaboration');
                }}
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
                  setSelectedPatient(p);
                  setActiveView('patient_profile');
                }}
                onStartVideoConsult={handleStartVideoConsult}
                onOpenReferral={(p) => {
                  setSelectedPatient(p);
                  setActiveView('referrals');
                }}
                isDarkMode={isDarkMode}
              />
            )}

            {activeView === 'patient_profile' && (
              <PatientProfile
                patient={selectedPatient}
                currentRole={currentRole}
                onOpenDicomViewer={() => setActiveView('dicom')}
                onStartVideoConsult={handleStartVideoConsult}
                onOpenCollaboration={() => setActiveView('collaboration')}
                onOpenReferralModal={() => setActiveView('referrals')}
                onOpenAIModal={handleOpenAiModal}
                isDarkMode={isDarkMode}
              />
            )}

            {activeView === 'dicom' && (
              <DicomViewer
                onClose={() => setActiveView('patient_profile')}
                isDarkMode={isDarkMode}
              />
            )}

            {activeView === 'collaboration' && (
              <CollaborationCenter
                currentRole={currentRole}
                selectedPatientId={selectedPatient.id}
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
                  setSelectedPatient(p);
                  setActiveView('patient_profile');
                }}
                onStartVideoConsult={handleStartVideoConsult}
                isDarkMode={isDarkMode}
              />
            )}

            {activeView === 'ai' && (
              <ClinicalAIAssistant
                patient={selectedPatient}
                onClose={() => setActiveView('patient_profile')}
                isDarkMode={isDarkMode}
              />
            )}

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
            {isVideoModalOpen && (
              <VideoConsultationModal
                patient={videoConsultPatient}
                currentRole={currentRole}
                onClose={() => setIsVideoModalOpen(false)}
                isDarkMode={isDarkMode}
              />
            )}

            {/* AI Assistant Modal Overlay */}
            {isAiModalOpen && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="w-full max-w-4xl h-[85vh] bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800">
                  <ClinicalAIAssistant
                    patient={aiPatient}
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
