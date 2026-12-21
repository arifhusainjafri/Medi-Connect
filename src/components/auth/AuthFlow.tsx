import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  ShieldCheck, 
  Lock, 
  Mail, 
  Fingerprint, 
  Scan, 
  ArrowRight, 
  Building2, 
  CheckCircle2, 
  RefreshCw,
  Sparkles,
  Stethoscope,
  Activity,
  Sun,
  Moon
} from 'lucide-react';
import { UserRole } from '../../types';
import { sounds } from '../../utils/audio';

interface AuthFlowProps {
  onLoginSuccess: (role: UserRole) => void;
  isDarkMode: boolean;
  setIsDarkMode: (dark: boolean) => void;
}

export const AuthFlow: React.FC<AuthFlowProps> = ({ onLoginSuccess, isDarkMode, setIsDarkMode }) => {
  const [step, setStep] = useState<'splash' | 'welcome' | 'login' | 'mfa' | 'forgot'>('splash');
  const [selectedRole, setSelectedRole] = useState<UserRole>('doctor');
  const [email, setEmail] = useState('louisa.callaghan@rmh.health.gov.au');
  const [password, setPassword] = useState('••••••••••••');
  const [mfaCode, setMfaCode] = useState(['4', '8', '2', '', '', '']);
  const [isScanningBiometric, setIsScanningBiometric] = useState(false);
  const [biometricSuccess, setBiometricSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [resetSent, setResetSent] = useState(false);

  // Auto transition splash to welcome
  useEffect(() => {
    const timer = setTimeout(() => {
      setStep('welcome');
    }, 2200);
    return () => clearTimeout(timer);
  }, []);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    if (role === 'doctor') {
      setEmail('louisa.callaghan@rmh.health.gov.au');
    } else if (role === 'specialist') {
      setEmail('m.vance@neuro.rmh.health.gov.au');
    } else if (role === 'nurse') {
      setEmail('e.rostova@rmh.health.gov.au');
    } else if (role === 'hospital_admin') {
      setEmail('robert.kim@rmh.health.gov.au');
    } else {
      setEmail('arthur.pendleton@mediconnect.health');
    }
    setStep('login');
  };

  const triggerFaceID = () => {
    setIsScanningBiometric(true);
    setErrorMsg('');
    sounds.playHeartbeat();

    setTimeout(() => {
      setIsScanningBiometric(false);
      setBiometricSuccess(true);
      sounds.playBiometricSuccess();

      setTimeout(() => {
        onLoginSuccess(selectedRole);
      }, 700);
    }, 1400);
  };

  const handlePasswordLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter valid credentials');
      return;
    }
    sounds.playHeartbeat();
    setStep('mfa');
  };

  const handleVerifyMfa = () => {
    sounds.playBiometricSuccess();
    onLoginSuccess(selectedRole);
  };

  return (
    <div className={`min-h-screen w-full flex flex-col items-center justify-center p-4 transition-colors duration-300 relative ${
      isDarkMode 
        ? 'bg-gradient-to-br from-[#0a1211] via-[#101e1d] to-[#1a504c]/30 text-white' 
        : 'bg-gradient-to-br from-[#1a504c] via-[#23635e] to-[#3a7d77] text-slate-800'
    }`}>
      {/* Top Floating Google Design System Mode Bar */}
      <div className="absolute top-4 left-4 right-4 max-w-4xl mx-auto flex items-center justify-between z-30">
        <div className="flex items-center gap-2 bg-white/20 dark:bg-black/30 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/20 text-white text-xs">
          <div className="w-2.5 h-2.5 rounded-full bg-[#85d5cc] animate-pulse"></div>
          <span className="font-bold tracking-tight">MediConnect Pro</span>
          <span className="text-white/60">•</span>
          <span className="text-[11px] font-mono text-[#c4ebe6]">Primary: #1a504c</span>
        </div>

        {/* Google Material 3 Dark / Light Mode Switch */}
        <div className="flex items-center bg-white/25 dark:bg-black/40 backdrop-blur-md p-1 rounded-full border border-white/20 shadow-md">
          <button
            onClick={() => setIsDarkMode(false)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
              !isDarkMode 
                ? 'bg-white text-[#1a504c] shadow-xs' 
                : 'text-white/80 hover:text-white'
            }`}
            title="Google Material Light Mode"
          >
            <Sun className="w-3.5 h-3.5" />
            <span className="text-[11px]">Light</span>
          </button>
          <button
            onClick={() => setIsDarkMode(true)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
              isDarkMode 
                ? 'bg-[#85d5cc] text-[#003734] shadow-xs' 
                : 'text-white/80 hover:text-white'
            }`}
            title="Google Material Dark Mode"
          >
            <Moon className="w-3.5 h-3.5" />
            <span className="text-[11px]">Dark</span>
          </button>
        </div>
      </div>

      {/* Background medical ambient mesh */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-[#1a504c] blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-[#85d5cc] blur-3xl animate-pulse"></div>
      </div>

      {/* iPad Frame Mockup Container */}
      <div className="relative w-full max-w-xl mx-auto z-10 my-auto">
        
        {/* Step 1: Splash Screen */}
        {step === 'splash' && (
          <div className="flex flex-col items-center justify-center py-20 px-8 text-center text-white">
            <div className="relative mb-6">
              <div className="w-28 h-28 rounded-full border-4 border-white/30 flex items-center justify-center backdrop-blur-md bg-white/10 shadow-2xl animate-pulse">
                <div className="w-20 h-20 rounded-full bg-[#1a504c]/80 flex items-center justify-center border border-white/50">
                  <Heart className="w-10 h-10 text-white animate-bounce" fill="currentColor" />
                </div>
              </div>
              <div className="absolute -inset-2 rounded-full border border-white/20 animate-ping"></div>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight mb-2 drop-shadow-md">
              MediConnect <span className="text-[#85d5cc]">Pro</span>
            </h1>
            <p className="text-white/90 text-sm font-medium tracking-wide max-w-xs mb-8">
              Google Health Enterprise Collaboration Platform
            </p>

            {/* Simulated ECG Wave */}
            <div className="w-64 h-12 flex items-center justify-center opacity-90">
              <svg className="w-full h-full text-[#85d5cc]" viewBox="0 0 300 60" fill="none">
                <path 
                  d="M0 30 H70 L85 10 L100 50 L115 15 L130 35 L145 30 H300" 
                  stroke="currentColor" 
                  strokeWidth="3" 
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="dash-animate"
                />
              </svg>
            </div>
            <span className="text-xs text-white/70 mt-2 font-mono">Initializing Google Clinical Core v4.8...</span>
          </div>
        )}

        {/* Step 2: Welcome Screen & Role Selection */}
        {step === 'welcome' && (
          <div className="bg-white/95 dark:bg-[#0e1514]/95 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/40 dark:border-[#22302e] text-[#191c1b] dark:text-[#e0e3e2]">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#1a504c] text-white shadow-lg shadow-[#1a504c]/30 mb-4">
                <Stethoscope className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight">Welcome to MediConnect Pro</h2>
              <p className="text-sm text-[#4a6360] dark:text-[#a0b0ae] mt-1">
                Select your role to enter your Google Health workspace
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {[
                { 
                  role: 'doctor' as UserRole, 
                  title: 'Doctor / Physician', 
                  desc: 'Patient records, orders, video consults', 
                  badge: 'Primary View' 
                },
                { 
                  role: 'specialist' as UserRole, 
                  title: 'Medical Specialist', 
                  desc: 'Referral reviews, DICOM imaging, second opinions', 
                  badge: 'Surgeon' 
                },
                { 
                  role: 'nurse' as UserRole, 
                  title: 'Clinical Nurse', 
                  desc: 'Vitals tracking, bed management, care tasks', 
                  badge: 'ICU CCRN' 
                },
                { 
                  role: 'hospital_admin' as UserRole, 
                  title: 'Hospital Admin', 
                  desc: 'Department audits, bed capacity, analytics', 
                  badge: 'Executive' 
                },
              ].map((item) => (
                <button
                  key={item.role}
                  onClick={() => handleRoleSelect(item.role)}
                  className={`p-4 rounded-2xl text-left border-2 transition-all flex flex-col justify-between group hover:scale-[1.02] cursor-pointer ${
                    selectedRole === item.role
                      ? 'border-[#1a504c] bg-[#c4ebe6]/50 dark:bg-[#1a504c]/30 text-[#00201e] dark:text-[#85d5cc]'
                      : 'border-[#dbe5e3] dark:border-[#2b3a38] hover:border-[#1a504c]/60 bg-white/50 dark:bg-[#151e1d]/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-sm">{item.title}</span>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-[#1a504c] text-white">
                      {item.badge}
                    </span>
                  </div>
                  <p className="text-xs text-[#4a6360] dark:text-[#a0b0ae]">{item.desc}</p>
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-[#dbe5e3] dark:border-[#2b3a38] flex justify-between items-center text-xs text-[#4a6360] dark:text-[#a0b0ae]">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#1a504c] dark:text-[#85d5cc]" />
                HIPAA / HL7 FHIR Compliant
              </span>
              <button 
                onClick={() => handleRoleSelect('super_admin')}
                className="hover:text-[#1a504c] dark:hover:text-[#85d5cc] underline font-medium"
              >
                Super Admin Portal
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Modernized Login Screen inspired by Reference Photo */}
        {step === 'login' && (
          <div className="bg-white/95 dark:bg-[#0e1514]/95 backdrop-blur-2xl rounded-3xl p-8 sm:p-10 shadow-2xl border border-white/50 dark:border-[#22302e] text-[#191c1b] dark:text-[#e0e3e2] relative overflow-hidden">
            
            {/* Top Logo Inspired by Reference "e-patient" circular emblem */}
            <div className="flex flex-col items-center justify-center mb-6 text-center">
              <div className="relative mb-3 group cursor-pointer" onClick={triggerFaceID}>
                <div className="w-20 h-20 rounded-full border-2 border-[#1a504c] dark:border-[#85d5cc] flex items-center justify-center bg-gradient-to-b from-[#edf3f2] to-[#c4ebe6] dark:from-[#151e1d] dark:to-[#1a504c]/40 shadow-md">
                  <div className="relative flex items-center justify-center">
                    <Activity className="w-8 h-8 text-[#1a504c] dark:text-[#85d5cc]" />
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white dark:border-[#0e1514]"></div>
                  </div>
                </div>
                <div className="text-[11px] font-bold text-[#1a504c] dark:text-[#85d5cc] tracking-wider uppercase mt-1">
                  MediConnect
                </div>
              </div>

              <h2 className="text-xl font-bold capitalize">
                {selectedRole.replace('_', ' ')} Sign In
              </h2>
              <p className="text-xs text-[#4a6360] dark:text-[#a0b0ae]">
                Royal Melbourne Hospital Enterprise Access
              </p>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-xl text-rose-600 dark:text-rose-400 text-xs text-center font-medium">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handlePasswordLogin} className="space-y-4">
              {/* Email Input */}
              <div className="relative">
                <label className="block text-xs font-semibold text-[#4a6360] dark:text-[#a0b0ae] mb-1 ml-1">
                  Enterprise Clinical ID / Email
                </label>
                <div className="relative flex items-center">
                  <Mail className="absolute left-3.5 w-4 h-4 text-[#4a6360]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-full border border-[#dbe5e3] dark:border-[#2b3a38] bg-[#edf3f2]/70 dark:bg-[#1a2524]/80 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a504c] transition"
                    placeholder="doctor@hospital.org"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="relative">
                <div className="flex items-center justify-between mb-1 ml-1">
                  <label className="text-xs font-semibold text-[#4a6360] dark:text-[#a0b0ae]">
                    Passcode / Security Key
                  </label>
                  <button
                    type="button"
                    onClick={() => setStep('forgot')}
                    className="text-xs text-[#1a504c] dark:text-[#85d5cc] hover:underline"
                  >
                    Forgot passcode?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <Lock className="absolute left-3.5 w-4 h-4 text-[#4a6360]" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-full border border-[#dbe5e3] dark:border-[#2b3a38] bg-[#edf3f2]/70 dark:bg-[#1a2524]/80 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a504c] transition font-mono"
                    placeholder="••••••••••••"
                  />
                </div>
              </div>

              {/* Heartbeat Line connecting inputs to login button in #1a504c */}
              <div className="py-1 flex items-center justify-center opacity-80">
                <svg className="w-full h-6 text-[#1a504c] dark:text-[#85d5cc]" viewBox="0 0 300 30" fill="none">
                  <path 
                    d="M0 15 H110 L120 5 L130 25 L140 10 L150 18 L160 15 H300" 
                    stroke="currentColor" 
                    strokeWidth="2.5" 
                    strokeLinecap="round" 
                  />
                </svg>
              </div>

              {/* Main Login Button with #1a504c */}
              <button
                type="submit"
                className="w-full py-3.5 px-6 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white font-semibold text-sm shadow-lg shadow-[#1a504c]/30 transition-all flex items-center justify-center gap-2 group cursor-pointer"
              >
                <span>Authorize & Login</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              {/* Biometric Face ID / Touch ID Button */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={triggerFaceID}
                  disabled={isScanningBiometric}
                  className="w-full py-3 px-4 rounded-full border border-[#dbe5e3] dark:border-[#2b3a38] hover:bg-[#edf3f2] dark:hover:bg-[#1a2524] font-medium text-xs flex items-center justify-center gap-2.5 transition text-[#191c1b] dark:text-[#e0e3e2] cursor-pointer"
                >
                  {isScanningBiometric ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-[#1a504c] dark:text-[#85d5cc]" />
                      <span>Scanning Apple Face ID...</span>
                    </>
                  ) : biometricSuccess ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Face ID Verified</span>
                    </>
                  ) : (
                    <>
                      <Scan className="w-4 h-4 text-[#1a504c] dark:text-[#85d5cc]" />
                      <span>Use iPad Face ID / Touch ID</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Quick Demo Persona Switcher */}
            <div className="mt-6 pt-4 border-t border-[#dbe5e3] dark:border-[#2b3a38] text-center">
              <span className="text-[11px] text-[#4a6360] dark:text-[#a0b0ae] block mb-2 font-medium">
                Quick Persona Switcher:
              </span>
              <div className="flex flex-wrap justify-center gap-1.5">
                {(['doctor', 'specialist', 'nurse', 'hospital_admin'] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => handleRoleSelect(r)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                      selectedRole === r 
                        ? 'bg-[#1a504c] text-white shadow-xs' 
                        : 'bg-[#edf3f2] dark:bg-[#1a2524] text-[#4a6360] dark:text-[#a0b0ae] hover:bg-[#dbe5e3]'
                    }`}
                  >
                    {r.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex justify-between items-center text-[11px] text-[#4a6360] dark:text-[#a0b0ae]">
              <button onClick={() => setStep('welcome')} className="hover:underline">
                ← Change Role
              </button>
              <span>Session timeout: 15 mins</span>
            </div>
          </div>
        )}

        {/* Step 4: Multi-Factor Authentication (MFA) */}
        {step === 'mfa' && (
          <div className="bg-white/95 dark:bg-[#0e1514]/95 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl border border-white/50 dark:border-[#22302e] text-[#191c1b] dark:text-[#e0e3e2] text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#c4ebe6] dark:bg-[#1a504c]/40 text-[#1a504c] dark:text-[#85d5cc] mb-4">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold mb-1">Two-Factor Authentication</h3>
            <p className="text-xs text-[#4a6360] dark:text-[#a0b0ae] mb-6">
              Enter the 6-digit authentication token sent to your registered clinical authenticator or phone ending in **909
            </p>

            <div className="flex justify-center gap-2 mb-6">
              {mfaCode.map((digit, idx) => (
                <input
                  key={idx}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => {
                    const newCode = [...mfaCode];
                    newCode[idx] = e.target.value;
                    setMfaCode(newCode);
                  }}
                  className="w-11 h-13 text-center text-lg font-bold rounded-xl border border-[#dbe5e3] dark:border-[#2b3a38] bg-[#edf3f2] dark:bg-[#1a2524] focus:ring-2 focus:ring-[#1a504c] outline-none"
                />
              ))}
            </div>

            <button
              onClick={handleVerifyMfa}
              className="w-full py-3.5 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white font-semibold text-sm shadow-lg shadow-[#1a504c]/30 transition mb-3 cursor-pointer"
            >
              Verify & Enter Workspace
            </button>

            <div className="flex justify-between items-center text-xs text-[#4a6360] dark:text-[#a0b0ae]">
              <button onClick={() => setStep('login')} className="hover:underline cursor-pointer">
                Back to credentials
              </button>
              <button onClick={() => setMfaCode(['8', '1', '9', '2', '0', '4'])} className="text-[#1a504c] dark:text-[#85d5cc] hover:underline cursor-pointer">
                Resend code
              </button>
            </div>
          </div>
        )}

        {/* Step 5: Forgot Password */}
        {step === 'forgot' && (
          <div className="bg-white/95 dark:bg-[#0e1514]/95 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl border border-white/50 dark:border-[#22302e] text-[#191c1b] dark:text-[#e0e3e2]">
            <h3 className="text-xl font-bold mb-1">Reset Clinical Credentials</h3>
            <p className="text-xs text-[#4a6360] dark:text-[#a0b0ae] mb-6">
              Hospital credential resets require validation by your enterprise health network IT security desk.
            </p>

            {resetSent ? (
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center mb-4">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                  Password reset link sent to your registered enterprise mail.
                </p>
              </div>
            ) : (
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-xs font-semibold text-[#4a6360] dark:text-[#a0b0ae] mb-1">
                    Work Email
                  </label>
                  <input
                    type="email"
                    defaultValue={email}
                    className="w-full px-4 py-3 rounded-full border border-[#dbe5e3] dark:border-[#2b3a38] bg-[#edf3f2] dark:bg-[#1a2524] text-sm focus:ring-2 focus:ring-[#1a504c] outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setResetSent(true)}
                  className="w-full py-3.5 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white font-semibold text-sm transition cursor-pointer shadow-md shadow-[#1a504c]/30"
                >
                  Send Reset Token
                </button>
              </div>
            )}

            <button
              onClick={() => {
                setResetSent(false);
                setStep('login');
              }}
              className="text-xs text-[#1a504c] dark:text-[#85d5cc] hover:underline block text-center w-full cursor-pointer"
            >
              Return to Login
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
