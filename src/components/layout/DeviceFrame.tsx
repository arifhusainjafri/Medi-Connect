import React, { ReactNode } from 'react';
import { 
  Tablet, 
  Smartphone, 
  Monitor, 
  Wifi, 
  Battery, 
  Moon, 
  Sun, 
  WifiOff, 
  RefreshCw,
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { UserRole } from '../../types';

export type DeviceMode = 'ipad' | 'fullscreen' | 'iphone';

interface DeviceFrameProps {
  deviceMode: DeviceMode;
  setDeviceMode: (mode: DeviceMode) => void;
  isDarkMode: boolean;
  setIsDarkMode: (dark: boolean) => void;
  isOffline: boolean;
  setIsOffline: (offline: boolean) => void;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  onLogout: () => void;
  children: ReactNode;
}

export const DeviceFrame: React.FC<DeviceFrameProps> = ({
  deviceMode,
  setDeviceMode,
  isDarkMode,
  setIsDarkMode,
  isOffline,
  setIsOffline,
  currentRole,
  setCurrentRole,
  onLogout,
  children,
}) => {
  return (
    <div className={`min-h-screen w-full flex flex-col transition-colors duration-300 ${
      isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'
    }`}>
      
      {/* Top Device & Environment Control Bar (Google Design System App Bar) */}
      <header className="h-14 bg-white/95 dark:bg-[#0e1514]/95 backdrop-blur-md border-b border-[#dbe5e3] dark:border-[#22302e] px-4 flex items-center justify-between text-xs shrink-0 z-50">
        
        {/* Brand & Platform Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5 font-bold tracking-tight text-[#191c1b] dark:text-[#e0e3e2]">
            <div className="w-7 h-7 rounded-full bg-[#1a504c] text-white flex items-center justify-center font-black text-xs shadow-md shadow-[#1a504c]/30">
              M
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold tracking-tight text-sm leading-none">
                MediConnect <span className="text-[#1a504c] dark:text-[#85d5cc]">Pro</span>
              </span>
              <span className="text-[10px] text-[#4a6360] dark:text-[#a0b0ae] font-medium leading-tight">
                Google Health Design System
              </span>
            </div>
          </div>

          <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-[#c4ebe6] dark:bg-[#1a504c]/40 text-[#00201e] dark:text-[#85d5cc] font-mono text-[10px] font-bold border border-[#1a504c]/20">
            Primary Brand: #1a504c
          </span>
        </div>

        {/* Center: Device Frame Switcher (Google MD3 Segmented Button) */}
        <div className="flex items-center gap-1 bg-[#edf3f2] dark:bg-[#1a2524] p-1 rounded-full border border-[#dbe5e3] dark:border-[#2b3a38]">
          <button
            onClick={() => setDeviceMode('ipad')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-medium text-xs transition-all cursor-pointer ${
              deviceMode === 'ipad'
                ? 'bg-[#1a504c] text-white shadow-xs'
                : 'text-[#4a6360] dark:text-[#a0b0ae] hover:text-[#191c1b] dark:hover:text-white'
            }`}
            title="iPad Pro 12.9-inch Experience"
          >
            <Tablet className="w-3.5 h-3.5" />
            <span className="hidden md:inline font-semibold">iPad Pro 12.9"</span>
          </button>

          <button
            onClick={() => setDeviceMode('fullscreen')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-medium text-xs transition-all cursor-pointer ${
              deviceMode === 'fullscreen'
                ? 'bg-[#1a504c] text-white shadow-xs'
                : 'text-[#4a6360] dark:text-[#a0b0ae] hover:text-[#191c1b] dark:hover:text-white'
            }`}
            title="Edge-to-Edge Web Dashboard View"
          >
            <Monitor className="w-3.5 h-3.5" />
            <span className="hidden md:inline font-semibold">Full Screen</span>
          </button>

          <button
            onClick={() => setDeviceMode('iphone')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-medium text-xs transition-all cursor-pointer ${
              deviceMode === 'iphone'
                ? 'bg-[#1a504c] text-white shadow-xs'
                : 'text-[#4a6360] dark:text-[#a0b0ae] hover:text-[#191c1b] dark:hover:text-white'
            }`}
            title="iPhone / Mobile Bottom Nav View"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="hidden md:inline font-semibold">Mobile</span>
          </button>
        </div>

        {/* Right: Quick Controls with Google Material Design 3 Dark/Light Switch */}
        <div className="flex items-center gap-3">
          
          {/* Quick Role Selector */}
          <div className="hidden lg:flex items-center gap-1.5">
            <span className="text-[11px] text-[#4a6360] dark:text-[#a0b0ae] font-medium">Role:</span>
            <select
              value={currentRole}
              onChange={(e) => setCurrentRole(e.target.value as UserRole)}
              className="bg-[#edf3f2] dark:bg-[#1a2524] border border-[#dbe5e3] dark:border-[#2b3a38] text-[#191c1b] dark:text-[#e0e3e2] text-xs rounded-full px-3 py-1 font-semibold outline-none focus:ring-2 focus:ring-[#1a504c]"
            >
              <option value="doctor">Doctor</option>
              <option value="specialist">Specialist</option>
              <option value="nurse">Nurse</option>
              <option value="hospital_admin">Hospital Admin</option>
              <option value="super_admin">Super Admin</option>
            </select>
          </div>

          {/* Offline Mode Toggle */}
          <button
            onClick={() => setIsOffline(!isOffline)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold transition cursor-pointer ${
              isOffline
                ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200 border-amber-300'
                : 'border-[#dbe5e3] dark:border-[#2b3a38] text-[#4a6360] dark:text-[#a0b0ae] hover:bg-[#edf3f2] dark:hover:bg-[#1a2524]'
            }`}
            title="Toggle Offline Cache Mode"
          >
            {isOffline ? <WifiOff className="w-3.5 h-3.5 text-amber-600" /> : <Wifi className="w-3.5 h-3.5 text-emerald-600" />}
            <span className="hidden sm:inline">{isOffline ? 'Offline' : 'Online'}</span>
          </button>

          {/* Material Design 3 Google Dark/Light Mode Switcher */}
          <div className="flex items-center bg-[#edf3f2] dark:bg-[#1a2524] p-0.5 rounded-full border border-[#dbe5e3] dark:border-[#2b3a38]">
            <button
              onClick={() => setIsDarkMode(false)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                !isDarkMode
                  ? 'bg-[#1a504c] text-white shadow-xs'
                  : 'text-[#4a6360] hover:text-[#191c1b]'
              }`}
              title="Switch to Google Light Mode"
            >
              <Sun className="w-3.5 h-3.5" />
              <span className="text-[11px] font-medium hidden sm:inline">Light</span>
            </button>
            <button
              onClick={() => setIsDarkMode(true)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                isDarkMode
                  ? 'bg-[#85d5cc] text-[#003734] shadow-xs'
                  : 'text-[#a0b0ae] hover:text-white'
              }`}
              title="Switch to Google Dark Mode"
            >
              <Moon className="w-3.5 h-3.5" />
              <span className="text-[11px] font-medium hidden sm:inline">Dark</span>
            </button>
          </div>

          {/* Lock / Logout */}
          <button
            onClick={onLogout}
            className="text-xs text-rose-600 dark:text-rose-400 hover:underline font-semibold ml-1 cursor-pointer"
          >
            Lock
          </button>
        </div>

      </header>

      {/* Main Container Based on Device Mode */}
      <div className="flex-1 flex items-center justify-center p-0 md:p-3 overflow-hidden">
        
        {/* Case 1: iPad Pro 12.9" Bezel Frame */}
        {deviceMode === 'ipad' && (
          <div className="w-full max-w-[1360px] h-[calc(100vh-4rem)] max-h-[920px] bg-slate-900 p-3.5 rounded-[44px] shadow-2xl border-4 border-slate-800 flex flex-col relative overflow-hidden ring-1 ring-white/10">
            
            {/* iPad Pro Top Bezel / Camera dot */}
            <div className="h-6 w-full flex items-center justify-between px-6 shrink-0 text-white/80 text-[11px] font-semibold select-none">
              <span>9:41 AM</span>
              <div className="w-2.5 h-2.5 rounded-full bg-slate-800 border border-slate-700 shadow-inner"></div>
              <div className="flex items-center gap-2">
                <Wifi className="w-3.5 h-3.5" />
                <span>100%</span>
                <Battery className="w-4 h-4" />
              </div>
            </div>

            {/* iPad Internal Screen Canvas */}
            <div className="flex-1 rounded-[28px] overflow-hidden bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-white flex flex-col relative shadow-inner">
              {children}
            </div>

            {/* iPad Home Indicator Bar */}
            <div className="h-4 flex items-center justify-center shrink-0">
              <div className="w-32 h-1 bg-white/40 rounded-full"></div>
            </div>
          </div>
        )}

        {/* Case 2: Full Screen Fluid Dashboard */}
        {deviceMode === 'fullscreen' && (
          <div className="w-full h-[calc(100vh-3rem)] bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-white flex flex-col overflow-hidden">
            {children}
          </div>
        )}

        {/* Case 3: iPhone / Mobile View */}
        {deviceMode === 'iphone' && (
          <div className="w-[390px] h-[calc(100vh-4rem)] max-h-[820px] bg-slate-900 p-3 rounded-[48px] shadow-2xl border-4 border-slate-800 flex flex-col relative overflow-hidden ring-1 ring-white/10">
            
            {/* Dynamic Island / iPhone Notch */}
            <div className="h-7 w-full flex items-center justify-between px-6 shrink-0 text-white/80 text-[11px] font-semibold select-none">
              <span>9:41</span>
              <div className="w-24 h-4 bg-black rounded-full flex items-center justify-end px-2">
                <div className="w-2 h-2 rounded-full bg-blue-500/80"></div>
              </div>
              <div className="flex items-center gap-1.5">
                <Battery className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* iPhone Internal Screen */}
            <div className="flex-1 rounded-[36px] overflow-hidden bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-white flex flex-col relative">
              {children}
            </div>

            {/* iPhone Home Bar */}
            <div className="h-3 flex items-center justify-center shrink-0">
              <div className="w-28 h-1 bg-white/40 rounded-full"></div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
