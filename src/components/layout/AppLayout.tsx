import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Maximize2,
  MessageSquare,
  Share2,
  Calendar,
  ShieldAlert,
  Sparkles,
  BarChart3,
  Code2,
  Search,
  Bell,
  SplitSquareVertical,
  Plus,
  Video,
  Activity,
  Heart,
  Sun,
  Moon,
  CheckCircle2,
  AlertTriangle,
  Database,
  RefreshCw,
} from 'lucide-react';
import { Patient, UserRole, UserProfile } from '../../types';
import { useDatabase } from '../../context/DataContext';
import { DeviceMode } from './DeviceFrame';
import { sounds } from '../../utils/audio';
import { Avatar } from '../common/Avatar';

export type ActiveView =
  | 'dashboard'
  | 'patients'
  | 'patient_profile'
  | 'dicom'
  | 'collaboration'
  | 'referrals'
  | 'appointments'
  | 'emergency'
  | 'ai'
  | 'analytics'
  | 'architecture';

interface AppLayoutProps {
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  currentRole: UserRole;
  selectedPatient: Patient | null;
  setSelectedPatient: (patient: Patient) => void;
  deviceMode: DeviceMode;
  isDarkMode: boolean;
  setIsDarkMode?: (dark: boolean) => void;
  onStartVideoConsult: (patient: Patient) => void;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  activeView,
  setActiveView,
  currentRole,
  selectedPatient,
  setSelectedPatient,
  deviceMode,
  isDarkMode,
  setIsDarkMode,
  onStartVideoConsult,
  children,
}) => {
  const {
    isConfigured,
    isLoading,
    error,
    clearError,
    refreshAll,
    patients,
    channels,
    emergencyCases,
    getProfileForRole,
    addPatientNote,
  } = useDatabase();

  const [globalSearch, setGlobalSearch] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFabOpen, setIsFabOpen] = useState(false);
  const [isSplitView, setIsSplitView] = useState(false);
  const [scratchpadText, setScratchpadText] = useState('');
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const currentUser: UserProfile = getProfileForRole(currentRole);
  const activeEmergencyCount = emergencyCases.filter((e) => e.status === 'active').length;

  const navItems = [
    { id: 'dashboard' as ActiveView, label: 'Dashboard', icon: LayoutDashboard },
    {
      id: 'patients' as ActiveView,
      label: 'Patients',
      icon: Users,
      badge: patients.length > 0 ? String(patients.length) : undefined,
    },
    { id: 'dicom' as ActiveView, label: 'DICOM Imaging', icon: Maximize2 },
    {
      id: 'collaboration' as ActiveView,
      label: 'Collaboration',
      icon: MessageSquare,
      badge: channels.length > 0 ? String(channels.length) : undefined,
    },
    { id: 'referrals' as ActiveView, label: 'Referrals', icon: Share2 },
    { id: 'appointments' as ActiveView, label: 'Appointments', icon: Calendar },
    {
      id: 'emergency' as ActiveView,
      label: 'Emergency STAT',
      icon: ShieldAlert,
      alert: activeEmergencyCount > 0,
    },
    { id: 'ai' as ActiveView, label: 'Clinical AI', icon: Sparkles },
    { id: 'analytics' as ActiveView, label: 'Analytics', icon: BarChart3 },
    { id: 'architecture' as ActiveView, label: 'Architecture & Specs', icon: Code2 },
  ];

  const searchResults = patients.filter(
    (p) =>
      p.name.toLowerCase().includes(globalSearch.toLowerCase()) ||
      p.mrn.toLowerCase().includes(globalSearch.toLowerCase()) ||
      p.diagnosis.toLowerCase().includes(globalSearch.toLowerCase())
  );

  const handleSaveScratchpad = async () => {
    if (!selectedPatient) {
      showToast('Select a patient before saving chart notes.');
      return;
    }
    if (!scratchpadText.trim()) {
      showToast('Enter a clinical observation first.');
      return;
    }
    setIsSavingNote(true);
    try {
      await addPatientNote(selectedPatient, {
        id: `note-${Date.now()}`,
        author: currentUser.name,
        authorRole: currentUser.title,
        authorAvatar: currentUser.avatar,
        timestamp: new Date().toLocaleString(),
        type: 'Progress Note',
        text: scratchpadText.trim(),
      });
      setScratchpadText('');
      sounds.playBiometricSuccess();
      showToast(`Note saved to ${selectedPatient.name}'s chart.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save note.');
    } finally {
      setIsSavingNote(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
      {/* ================= GOOGLE DESIGN SYSTEM NAVIGATION RAIL ================= */}
      {deviceMode !== 'iphone' && (
        <aside className="w-16 lg:w-56 bg-white dark:bg-[#0e1514] border-r border-[#dbe5e3] dark:border-[#22302e] flex flex-col justify-between shrink-0 select-none transition-all duration-200">
          <div className="p-3">
            <div className="flex items-center gap-2.5 px-2 py-3 mb-2">
              <div className="w-9 h-9 rounded-full bg-[#1a504c] text-white flex items-center justify-center shadow-md shadow-[#1a504c]/30 shrink-0">
                <Heart className="w-5 h-5 fill-current text-white" />
              </div>
              <div className="hidden lg:block">
                <span className="text-xs font-black tracking-tight text-[#191c1b] dark:text-[#e0e3e2] block">
                  MediConnect
                </span>
                <span className="text-[10px] text-[#1a504c] dark:text-[#85d5cc] font-bold uppercase tracking-wider block -mt-0.5">
                  Clinical EHR
                </span>
              </div>
            </div>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  activeView === item.id ||
                  (item.id === 'patients' && activeView === 'patient_profile');
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveView(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-full text-xs font-semibold transition cursor-pointer relative ${
                      isActive
                        ? 'bg-[#1a504c] text-white shadow-xs'
                        : item.alert
                        ? 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                        : 'text-[#4a6360] dark:text-[#a0b0ae] hover:bg-[#edf3f2] dark:hover:bg-[#1a2524] hover:text-[#191c1b] dark:hover:text-white'
                    }`}
                    title={item.label}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="hidden lg:inline truncate">{item.label}</span>

                    {item.badge && (
                      <span
                        className={`hidden lg:inline-block ml-auto text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                          isActive
                            ? 'bg-[#003734] text-[#c4ebe6]'
                            : 'bg-[#dbe5e3] dark:bg-[#2b3a38] text-[#191c1b] dark:text-[#e0e3e2]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}

                    {item.alert && (
                      <span className="hidden lg:inline-block ml-auto w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-3 border-t border-[#dbe5e3] dark:border-[#22302e]">
            <div className="flex items-center gap-3 p-1.5 rounded-full hover:bg-[#edf3f2] dark:hover:bg-[#1a2524] transition cursor-pointer">
              <Avatar
                src={currentUser.avatar}
                name={currentUser.name}
                className="w-8 h-8 rounded-full shrink-0 ring-2 ring-[#1a504c]/30"
              />
              <div className="hidden lg:block truncate">
                <span className="text-xs font-bold text-[#191c1b] dark:text-[#e0e3e2] block truncate">
                  {currentUser.name}
                </span>
                <span className="text-[10px] text-[#4a6360] dark:text-[#a0b0ae] capitalize block truncate">
                  {currentUser.role.replace('_', ' ')}
                </span>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* ================= MAIN CONTENT WORKSPACE ================= */}
      <div className="flex-1 flex flex-col overflow-hidden bg-[#f6f9f8] dark:bg-[#0a1211]">
        {/* Top App Bar */}
        <div className="h-14 bg-white/90 dark:bg-[#0e1514]/90 backdrop-blur-md border-b border-[#dbe5e3] dark:border-[#22302e] px-4 flex items-center justify-between gap-4 shrink-0">
          {/* Global Search Bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-[#4a6360] dark:text-[#a0b0ae]" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => {
                setGlobalSearch(e.target.value);
                setIsSearchOpen(Boolean(e.target.value));
              }}
              onFocus={() => setIsSearchOpen(Boolean(globalSearch))}
              onBlur={() => setTimeout(() => setIsSearchOpen(false), 180)}
              placeholder="Search patients, MRN, diagnoses..."
              className="w-full pl-10 pr-4 py-2 rounded-full text-xs bg-[#edf3f2] dark:bg-[#1a2524] border border-[#dbe5e3] dark:border-[#2b3a38] outline-none focus:ring-2 focus:ring-[#1a504c] text-[#191c1b] dark:text-[#e0e3e2]"
            />

            {isSearchOpen && (
              <div className="absolute top-12 left-0 right-0 bg-white dark:bg-[#0e1514] rounded-2xl shadow-xl border border-[#dbe5e3] dark:border-[#22302e] p-2 z-50 max-h-72 overflow-y-auto">
                <div className="p-2 text-[10px] uppercase font-bold text-[#4a6360] dark:text-[#a0b0ae] border-b border-[#dbe5e3] dark:border-[#22302e]">
                  Search Results ({searchResults.length})
                </div>
                {searchResults.length === 0 ? (
                  <div className="p-3 text-xs text-[#4a6360] dark:text-[#a0b0ae]">
                    No matching patients in database.
                  </div>
                ) : (
                  searchResults.map((patient) => (
                    <div
                      key={patient.id}
                      onMouseDown={() => {
                        setSelectedPatient(patient);
                        setActiveView('patient_profile');
                        setIsSearchOpen(false);
                        setGlobalSearch('');
                      }}
                      className="p-2.5 rounded-xl hover:bg-[#edf3f2] dark:hover:bg-[#1a2524] flex items-center justify-between cursor-pointer transition"
                    >
                      <div className="flex items-center gap-2.5">
                        <Avatar src={patient.avatar} name={patient.name} className="w-7 h-7 rounded-full" />
                        <div>
                          <span className="text-xs font-bold text-[#191c1b] dark:text-[#e0e3e2] block">
                            {patient.name}
                          </span>
                          <span className="text-[10px] text-[#4a6360] dark:text-[#a0b0ae]">
                            MRN: {patient.mrn} • {patient.diagnosis}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-[#1a504c] dark:text-[#85d5cc]">
                        Open 360° →
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Right Header Icons */}
          <div className="flex items-center gap-2">
            {isConfigured && (
              <button
                onClick={() => refreshAll()}
                disabled={isLoading}
                className="p-2 rounded-full border border-[#dbe5e3] dark:border-[#2b3a38] text-[#4a6360] dark:text-[#a0b0ae] hover:bg-[#edf3f2] dark:hover:bg-[#1a2524] transition cursor-pointer disabled:opacity-50"
                title="Refresh records from Supabase"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            )}

            {setIsDarkMode && (
              <div className="flex items-center bg-[#edf3f2] dark:bg-[#1a2524] p-0.5 rounded-full border border-[#dbe5e3] dark:border-[#2b3a38]">
                <button
                  onClick={() => setIsDarkMode(false)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                    !isDarkMode
                      ? 'bg-[#1a504c] text-white shadow-xs'
                      : 'text-[#4a6360] hover:text-[#191c1b]'
                  }`}
                  title="Switch to Light Mode"
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span className="text-[10px] hidden sm:inline">Light</span>
                </button>
                <button
                  onClick={() => setIsDarkMode(true)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                    isDarkMode
                      ? 'bg-[#85d5cc] text-[#003734] shadow-xs'
                      : 'text-[#a0b0ae] hover:text-white'
                  }`}
                  title="Switch to Dark Mode"
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span className="text-[10px] hidden sm:inline">Dark</span>
                </button>
              </div>
            )}

            <button
              onClick={() => setIsSplitView(!isSplitView)}
              className={`p-2 rounded-full border transition cursor-pointer ${
                isSplitView
                  ? 'bg-[#1a504c] text-white border-[#1a504c]'
                  : 'border-[#dbe5e3] dark:border-[#2b3a38] text-[#4a6360] dark:text-[#a0b0ae] hover:bg-[#edf3f2] dark:hover:bg-[#1a2524]'
              }`}
              title="Material Split View & Scratchpad"
            >
              <SplitSquareVertical className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                sounds.playAlertBeep();
                showToast(
                  activeEmergencyCount > 0
                    ? `${activeEmergencyCount} active emergency alert(s) in queue.`
                    : 'No active emergency alerts.'
                );
              }}
              className="p-2 rounded-full border border-[#dbe5e3] dark:border-[#2b3a38] text-[#4a6360] dark:text-[#a0b0ae] hover:bg-[#edf3f2] dark:hover:bg-[#1a2524] relative transition cursor-pointer"
              title="Clinical Notifications"
            >
              <Bell className="w-4 h-4" />
              {activeEmergencyCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
              )}
            </button>

            {selectedPatient && (
              <button
                onClick={() => onStartVideoConsult(selectedPatient)}
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white text-xs font-semibold shadow-xs transition cursor-pointer"
              >
                <Video className="w-3.5 h-3.5" />
                <span>Telehealth Room</span>
              </button>
            )}
          </div>
        </div>

        {/* Supabase Setup Notice (when env vars are not set yet — no key input UI) */}
        {!isConfigured && (
          <div className="mx-3 md:mx-4 mt-3 px-4 py-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-center gap-2.5 text-xs text-amber-900 dark:text-amber-200 shrink-0">
            <Database className="w-4 h-4 shrink-0" />
            <span>
              <strong>Supabase not connected:</strong> Run <code className="font-mono font-semibold">supabase/schema.sql</code> in your Supabase project and set <code className="font-mono font-semibold">VITE_SUPABASE_URL</code> and <code className="font-mono font-semibold">VITE_SUPABASE_ANON_KEY</code> (see <code className="font-mono">.env.example</code>) to enable live database transactions.
            </span>
          </div>
        )}

        {/* Database Error Banner */}
        {error && (
          <div className="mx-3 md:mx-4 mt-3 px-4 py-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-center justify-between gap-3 text-xs text-rose-800 dark:text-rose-200 shrink-0">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => refreshAll()}
                className="font-bold underline cursor-pointer"
              >
                Retry
              </button>
              <button
                onClick={clearError}
                className="font-bold opacity-70 hover:opacity-100 cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Global Toast Notification */}
        {toastMessage && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 bg-[#1a504c] text-white px-4 py-2.5 rounded-full shadow-2xl border border-white/20 flex items-center gap-2 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4 text-[#85d5cc]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Content Viewport with Optional Split View Drawer */}
        <div className="flex-1 flex overflow-hidden p-3 md:p-4 gap-4">
          <div className="flex-1 h-full overflow-hidden flex flex-col">
            {children}
          </div>

          {isSplitView && (
            <div className="w-80 h-full bg-white dark:bg-[#0e1514] rounded-2xl border border-[#dbe5e3] dark:border-[#22302e] shadow-xl flex flex-col overflow-hidden shrink-0">
              <div className="p-3 border-b border-[#dbe5e3] dark:border-[#22302e] flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#191c1b] dark:text-[#e0e3e2]">
                <span className="flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-[#1a504c] dark:text-[#85d5cc]" />
                  <span>Split View: Clinical Scratchpad</span>
                </span>
                <button
                  onClick={() => setIsSplitView(false)}
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="flex-1 p-3 overflow-y-auto space-y-3 text-xs">
                {selectedPatient ? (
                  <div className="p-3 rounded-xl bg-[#edf3f2] dark:bg-[#1a2524] border border-[#dbe5e3] dark:border-[#2b3a38]">
                    <span className="font-bold text-[#191c1b] dark:text-[#e0e3e2] block mb-1">
                      {selectedPatient.name} ({selectedPatient.mrn})
                    </span>
                    <p className="text-[#4a6360] dark:text-[#a0b0ae] font-mono">
                      HR: {selectedPatient.vitals.heartRate} BPM • BP: {selectedPatient.vitals.bpSystolic}/{selectedPatient.vitals.bpDiastolic} • Temp: {selectedPatient.vitals.temp}°C
                    </p>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-[#edf3f2] dark:bg-[#1a2524] text-[#4a6360] dark:text-[#a0b0ae]">
                    No patient selected.
                  </div>
                )}

                <div>
                  <label className="text-[11px] font-bold text-[#4a6360] dark:text-[#a0b0ae] block mb-1">
                    Doctor Side Notes (Synced to Supabase):
                  </label>
                  <textarea
                    rows={6}
                    value={scratchpadText}
                    onChange={(e) => setScratchpadText(e.target.value)}
                    placeholder="Type quick clinical observations here..."
                    className="w-full p-2.5 rounded-xl border border-[#dbe5e3] dark:border-[#2b3a38] bg-[#edf3f2]/60 dark:bg-[#1a2524]/60 text-[#191c1b] dark:text-[#e0e3e2] text-xs outline-none focus:ring-2 focus:ring-[#1a504c]"
                  />
                </div>

                <button
                  onClick={handleSaveScratchpad}
                  disabled={isSavingNote || !selectedPatient || !isConfigured}
                  className="w-full py-2.5 bg-[#1a504c] hover:bg-[#256661] disabled:opacity-50 text-white rounded-full text-xs font-semibold shadow-xs cursor-pointer transition"
                >
                  {isSavingNote ? 'Saving...' : 'Save to EHR Chart'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ================= MOBILE BOTTOM NAVIGATION (IPHONE VIEW ONLY) ================= */}
      {deviceMode === 'iphone' && (
        <nav className="h-16 bg-white dark:bg-[#0e1514] border-t border-[#dbe5e3] dark:border-[#22302e] flex items-center justify-around px-2 shrink-0 z-40 relative">
          {[
            { id: 'dashboard' as ActiveView, label: 'Home', icon: LayoutDashboard },
            { id: 'patients' as ActiveView, label: 'Patients', icon: Users },
            { id: 'appointments' as ActiveView, label: 'Schedule', icon: Calendar },
            { id: 'referrals' as ActiveView, label: 'Referrals', icon: Share2 },
            { id: 'collaboration' as ActiveView, label: 'Chat', icon: MessageSquare },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveView(tab.id)}
                className={`flex flex-col items-center gap-1 text-[10px] font-semibold transition cursor-pointer ${
                  isActive ? 'text-[#1a504c] dark:text-[#85d5cc]' : 'text-[#4a6360] hover:text-[#191c1b]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            );
          })}

          <div className="absolute -top-6 left-1/2 -translate-x-1/2">
            <button
              onClick={() => setIsFabOpen(!isFabOpen)}
              className="w-12 h-12 rounded-full bg-[#1a504c] text-white flex items-center justify-center shadow-lg shadow-[#1a504c]/40 ring-4 ring-white dark:ring-[#0e1514] transition hover:scale-105 cursor-pointer"
            >
              <Plus className={`w-6 h-6 transition-transform ${isFabOpen ? 'rotate-45' : ''}`} />
            </button>

            {isFabOpen && (
              <div className="absolute bottom-14 left-1/2 -translate-x-1/2 w-48 bg-white dark:bg-[#0e1514] rounded-2xl shadow-2xl border border-[#dbe5e3] dark:border-[#22302e] p-2 space-y-1 text-xs">
                <button
                  onClick={() => {
                    setActiveView('patients');
                    setIsFabOpen(false);
                  }}
                  className="w-full text-left p-2 rounded-xl hover:bg-[#edf3f2] dark:hover:bg-[#1a2524] font-semibold flex items-center gap-2"
                >
                  <Users className="w-4 h-4 text-[#1a504c] dark:text-[#85d5cc]" />
                  <span>New Patient</span>
                </button>
                {selectedPatient && (
                  <button
                    onClick={() => {
                      onStartVideoConsult(selectedPatient);
                      setIsFabOpen(false);
                    }}
                    className="w-full text-left p-2 rounded-xl hover:bg-[#edf3f2] dark:hover:bg-[#1a2524] font-semibold flex items-center gap-2"
                  >
                    <Video className="w-4 h-4 text-teal-600" />
                    <span>Start Telehealth</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    setActiveView('referrals');
                    setIsFabOpen(false);
                  }}
                  className="w-full text-left p-2 rounded-xl hover:bg-[#edf3f2] dark:hover:bg-[#1a2524] font-semibold flex items-center gap-2"
                >
                  <Share2 className="w-4 h-4 text-amber-600" />
                  <span>Send Referral</span>
                </button>
              </div>
            )}
          </div>
        </nav>
      )}
    </div>
  );
};
