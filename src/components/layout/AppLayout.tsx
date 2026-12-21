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
  ChevronRight, 
  Plus, 
  Video, 
  Pill, 
  Layers,
  Activity,
  Heart,
  Sun,
  Moon,
  CheckCircle2
} from 'lucide-react';
import { Patient, UserRole, UserProfile } from '../../types';
import { MOCK_PATIENTS, MOCK_USERS } from '../../data/mockData';
import { DeviceMode } from './DeviceFrame';
import { sounds } from '../../utils/audio';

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
  selectedPatient: Patient;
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
  const [globalSearch, setGlobalSearch] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFabOpen, setIsFabOpen] = useState(false);
  const [isSplitView, setIsSplitView] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const currentUser: UserProfile = MOCK_USERS[currentRole] || MOCK_USERS.doctor;

  const navItems = [
    { id: 'dashboard' as ActiveView, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'patients' as ActiveView, label: 'Patients', icon: Users, badge: '5' },
    { id: 'dicom' as ActiveView, label: 'DICOM Imaging', icon: Maximize2 },
    { id: 'collaboration' as ActiveView, label: 'Collaboration', icon: MessageSquare, badge: '2' },
    { id: 'referrals' as ActiveView, label: 'Referrals', icon: Share2 },
    { id: 'appointments' as ActiveView, label: 'Appointments', icon: Calendar },
    { id: 'emergency' as ActiveView, label: 'Emergency STAT', icon: ShieldAlert, alert: true },
    { id: 'ai' as ActiveView, label: 'Clinical AI', icon: Sparkles },
    { id: 'analytics' as ActiveView, label: 'Analytics', icon: BarChart3 },
    { id: 'architecture' as ActiveView, label: 'Architecture & Specs', icon: Code2 },
  ];

  const searchResults = MOCK_PATIENTS.filter((p) => 
    p.name.toLowerCase().includes(globalSearch.toLowerCase()) ||
    p.mrn.toLowerCase().includes(globalSearch.toLowerCase()) ||
    p.diagnosis.toLowerCase().includes(globalSearch.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
      
      {/* ================= GOOGLE DESIGN SYSTEM NAVIGATION RAIL ================= */}
      {deviceMode !== 'iphone' && (
        <aside className="w-16 lg:w-56 bg-white dark:bg-[#0e1514] border-r border-[#dbe5e3] dark:border-[#22302e] flex flex-col justify-between shrink-0 select-none transition-all duration-200">
          
          {/* Top Rail Section */}
          <div className="p-3">
            
            {/* Google Health Brand Header */}
            <div className="flex items-center gap-2.5 px-2 py-3 mb-2">
              <div className="w-9 h-9 rounded-full bg-[#1a504c] text-white flex items-center justify-center shadow-md shadow-[#1a504c]/30 shrink-0">
                <Heart className="w-5 h-5 fill-current text-white" />
              </div>
              <div className="hidden lg:block">
                <span className="text-xs font-black tracking-tight text-[#191c1b] dark:text-[#e0e3e2] block">
                  MediConnect
                </span>
                <span className="text-[10px] text-[#1a504c] dark:text-[#85d5cc] font-bold uppercase tracking-wider block -mt-0.5">
                  Google Health
                </span>
              </div>
            </div>

            {/* Navigation Rail Buttons (Material 3 Navigation Rail pattern) */}
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id || (item.id === 'patients' && activeView === 'patient_profile');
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

                    {/* Badge */}
                    {item.badge && (
                      <span className={`hidden lg:inline-block ml-auto text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                        isActive ? 'bg-[#003734] text-[#c4ebe6]' : 'bg-[#dbe5e3] dark:bg-[#2b3a38] text-[#191c1b] dark:text-[#e0e3e2]'
                      }`}>
                        {item.badge}
                      </span>
                    )}

                    {item.alert && (
                      <span className="hidden lg:inline-block ml-auto w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom User Profile Section */}
          <div className="p-3 border-t border-[#dbe5e3] dark:border-[#22302e]">
            <div className="flex items-center gap-3 p-1.5 rounded-full hover:bg-[#edf3f2] dark:hover:bg-[#1a2524] transition cursor-pointer">
              <img 
                src={currentUser.avatar} 
                alt={currentUser.name} 
                className="w-8 h-8 rounded-full object-cover shrink-0 ring-2 ring-[#1a504c]/30"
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
        
        {/* Top App Bar (Google Material 3 Search Bar) */}
        <div className="h-14 bg-white/90 dark:bg-[#0e1514]/90 backdrop-blur-md border-b border-[#dbe5e3] dark:border-[#22302e] px-4 flex items-center justify-between gap-4 shrink-0">
          
          {/* Global Search Bar (Patients, MRN, Doctors) */}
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
              placeholder="Search patients, MRN (AHBP009), vitals, diagnoses..."
              className="w-full pl-10 pr-4 py-2 rounded-full text-xs bg-[#edf3f2] dark:bg-[#1a2524] border border-[#dbe5e3] dark:border-[#2b3a38] outline-none focus:ring-2 focus:ring-[#1a504c] text-[#191c1b] dark:text-[#e0e3e2]"
            />

            {/* Instant Search Dropdown Results */}
            {isSearchOpen && (
              <div className="absolute top-12 left-0 right-0 bg-white dark:bg-[#0e1514] rounded-2xl shadow-xl border border-[#dbe5e3] dark:border-[#22302e] p-2 z-50 max-h-72 overflow-y-auto">
                <div className="p-2 text-[10px] uppercase font-bold text-[#4a6360] dark:text-[#a0b0ae] border-b border-[#dbe5e3] dark:border-[#22302e]">
                  Search Results ({searchResults.length})
                </div>
                {searchResults.map((patient) => (
                  <div
                    key={patient.id}
                    onClick={() => {
                      setSelectedPatient(patient);
                      setActiveView('patient_profile');
                      setIsSearchOpen(false);
                      setGlobalSearch('');
                    }}
                    className="p-2.5 rounded-xl hover:bg-[#edf3f2] dark:hover:bg-[#1a2524] flex items-center justify-between cursor-pointer transition"
                  >
                    <div className="flex items-center gap-2.5">
                      <img src={patient.avatar} alt={patient.name} className="w-7 h-7 rounded-full object-cover" />
                      <div>
                        <span className="text-xs font-bold text-[#191c1b] dark:text-[#e0e3e2] block">{patient.name}</span>
                        <span className="text-[10px] text-[#4a6360] dark:text-[#a0b0ae]">MRN: {patient.mrn} • {patient.diagnosis}</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-[#1a504c] dark:text-[#85d5cc]">Open 360° →</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Header Icons */}
          <div className="flex items-center gap-2">
            
            {/* Google Design System Material 3 Dark / Light Mode Switch */}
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

            {/* Split View Toggle */}
            <button
              onClick={() => setIsSplitView(!isSplitView)}
              className={`p-2 rounded-full border transition cursor-pointer ${
                isSplitView ? 'bg-[#1a504c] text-white border-[#1a504c]' : 'border-[#dbe5e3] dark:border-[#2b3a38] text-[#4a6360] dark:text-[#a0b0ae] hover:bg-[#edf3f2] dark:hover:bg-[#1a2524]'
              }`}
              title="Material Split View & Scratchpad"
            >
              <SplitSquareVertical className="w-4 h-4" />
            </button>

            {/* Notifications */}
            <button
              onClick={() => { sounds.playAlertBeep(); showToast('New critical lab result received: Troponin I normal.'); }}
              className="p-2 rounded-full border border-[#dbe5e3] dark:border-[#2b3a38] text-[#4a6360] dark:text-[#a0b0ae] hover:bg-[#edf3f2] dark:hover:bg-[#1a2524] relative transition cursor-pointer"
              title="Clinical Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500"></span>
            </button>

            {/* Quick Action Video Button (Primary #1a504c) */}
            <button
              onClick={() => onStartVideoConsult(selectedPatient)}
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white text-xs font-semibold shadow-xs transition cursor-pointer"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Telehealth Room</span>
            </button>
          </div>

        </div>

        {/* Global Toast Notification */}
        {toastMessage && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 bg-[#1a504c] text-white px-4 py-2.5 rounded-full shadow-2xl border border-white/20 flex items-center gap-2 text-xs font-semibold animate-bounce">
            <CheckCircle2 className="w-4 h-4 text-[#85d5cc]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Content Viewport with Optional iPad Split View Drawer */}
        <div className="flex-1 flex overflow-hidden p-3 md:p-4 gap-4">
          
          {/* Primary View Container */}
          <div className="flex-1 h-full overflow-hidden flex flex-col">
            {children}
          </div>

          {/* iPad Split View Side Panel (Slide-Over Companion) */}
          {isSplitView && (
            <div className="w-80 h-full bg-white dark:bg-[#0e1514] rounded-2xl border border-[#dbe5e3] dark:border-[#22302e] shadow-xl flex flex-col overflow-hidden animate-slide-left shrink-0">
              <div className="p-3 border-b border-[#dbe5e3] dark:border-[#22302e] flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#191c1b] dark:text-[#e0e3e2]">
                <span className="flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-[#1a504c] dark:text-[#85d5cc]" />
                  <span>Split View: Clinical Scratchpad</span>
                </span>
                <button onClick={() => setIsSplitView(false)} className="text-slate-400 hover:text-white cursor-pointer">✕</button>
              </div>

              <div className="flex-1 p-3 overflow-y-auto space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-[#edf3f2] dark:bg-[#1a2524] border border-[#dbe5e3] dark:border-[#2b3a38]">
                  <span className="font-bold text-[#191c1b] dark:text-[#e0e3e2] block mb-1">
                    Alex Murphy (AHBP009) Vitals Live
                  </span>
                  <p className="text-[#4a6360] dark:text-[#a0b0ae] font-mono">
                    HR: 105 BPM • BP: 130/85 mmHg • Sleep: 9h 25m
                  </p>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#4a6360] dark:text-[#a0b0ae] block mb-1">
                    Doctor Side Notes (Synced to Chart):
                  </label>
                  <textarea
                    rows={6}
                    placeholder="Type quick clinical observations here..."
                    className="w-full p-2.5 rounded-xl border border-[#dbe5e3] dark:border-[#2b3a38] bg-[#edf3f2]/60 dark:bg-[#1a2524]/60 text-[#191c1b] dark:text-[#e0e3e2] text-xs outline-none focus:ring-2 focus:ring-[#1a504c]"
                  />
                </div>

                <button
                  onClick={() => { 
                    sounds.playBiometricSuccess(); 
                    showToast('Side notes committed to patient record.'); 
                  }}
                  className="w-full py-2.5 bg-[#1a504c] hover:bg-[#256661] text-white rounded-full text-xs font-semibold shadow-xs cursor-pointer transition"
                >
                  Save to EHR Chart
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

          {/* Mobile Floating Action Button (Google Material FAB in #1a504c) */}
          <div className="absolute -top-6 left-1/2 -translate-x-1/2">
            <button
              onClick={() => setIsFabOpen(!isFabOpen)}
              className="w-12 h-12 rounded-full bg-[#1a504c] text-white flex items-center justify-center shadow-lg shadow-[#1a504c]/40 ring-4 ring-white dark:ring-[#0e1514] transition hover:scale-105 cursor-pointer"
            >
              <Plus className={`w-6 h-6 transition-transform ${isFabOpen ? 'rotate-45' : ''}`} />
            </button>

            {/* FAB Popup Actions */}
            {isFabOpen && (
              <div className="absolute bottom-14 left-1/2 -translate-x-1/2 w-48 bg-white dark:bg-[#0e1514] rounded-2xl shadow-2xl border border-[#dbe5e3] dark:border-[#22302e] p-2 space-y-1 text-xs">
                <button
                  onClick={() => { setActiveView('patients'); setIsFabOpen(false); }}
                  className="w-full text-left p-2 rounded-xl hover:bg-[#edf3f2] dark:hover:bg-[#1a2524] font-semibold flex items-center gap-2"
                >
                  <Users className="w-4 h-4 text-[#1a504c] dark:text-[#85d5cc]" />
                  <span>New Patient</span>
                </button>
                <button
                  onClick={() => { onStartVideoConsult(selectedPatient); setIsFabOpen(false); }}
                  className="w-full text-left p-2 rounded-xl hover:bg-[#edf3f2] dark:hover:bg-[#1a2524] font-semibold flex items-center gap-2"
                >
                  <Video className="w-4 h-4 text-teal-600" />
                  <span>Start Telehealth</span>
                </button>
                <button
                  onClick={() => { setActiveView('referrals'); setIsFabOpen(false); }}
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
