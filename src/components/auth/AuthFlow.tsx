import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
  User as UserIcon,
  Building2,
  AlertTriangle,
  UserPlus,
  LogIn,
} from 'lucide-react';
import { UserProfile, UserRole } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { sounds } from '../../utils/audio';

interface AuthFlowProps {
  onLoginSuccess: (user: UserProfile) => void;
  isDarkMode: boolean;
  setIsDarkMode: (dark: boolean) => void;
}

export const AuthFlow: React.FC<AuthFlowProps> = ({
  onLoginSuccess,
  isDarkMode,
  setIsDarkMode,
}) => {
  const { login, register, isLoading, authStatus, checkStatus } = useAuth();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('doctor');
  const [department, setDepartment] = useState('Internal Medicine');
  const [hospital, setHospital] = useState('Royal Melbourne Hospital');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      if (mode === 'login') {
        const loggedInUser = await login(email, password);
        sounds.playBiometricSuccess();
        onLoginSuccess(loggedInUser);
      } else {
        if (password.length < 8) {
          setErrorMsg('Password must be at least 8 characters long.');
          return;
        }
        const createdUser = await register({
          email,
          password,
          name,
          role,
          department,
          hospital,
        });
        sounds.playBiometricSuccess();
        onLoginSuccess(createdUser);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed.');
    }
  };

  return (
    <div
      className={`min-h-screen w-full flex flex-col items-center justify-center p-4 transition-colors duration-300 relative ${
        isDarkMode
          ? 'bg-gradient-to-br from-[#0a1211] via-[#101e1d] to-[#1a504c]/30 text-white'
          : 'bg-gradient-to-br from-[#1a504c] via-[#23635e] to-[#3a7d77] text-slate-800'
      }`}
    >
      {/* Top Bar with Material 3 Light/Dark Switch */}
      <div className="absolute top-4 left-4 right-4 max-w-4xl mx-auto flex items-center justify-between z-30">
        <div className="flex items-center gap-2 bg-white/20 dark:bg-black/30 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/20 text-white text-xs">
          <div className="w-2.5 h-2.5 rounded-full bg-[#85d5cc]" />
          <span className="font-bold tracking-tight">MediConnect Pro</span>
        </div>

        <div className="flex items-center bg-white/25 dark:bg-black/40 backdrop-blur-md p-1 rounded-full border border-white/20 shadow-md">
          <button
            onClick={() => setIsDarkMode(false)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
              !isDarkMode ? 'bg-white text-[#1a504c] shadow-xs' : 'text-white/80 hover:text-white'
            }`}
            title="Switch to Light Mode"
          >
            <Sun className="w-3.5 h-3.5" />
            <span className="text-[11px]">Light</span>
          </button>
          <button
            onClick={() => setIsDarkMode(true)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
              isDarkMode ? 'bg-[#85d5cc] text-[#003734] shadow-xs' : 'text-white/80 hover:text-white'
            }`}
            title="Switch to Dark Mode"
          >
            <Moon className="w-3.5 h-3.5" />
            <span className="text-[11px]">Dark</span>
          </button>
        </div>
      </div>

      {/* Main Auth Card */}
      <div className="relative w-full max-w-md mx-auto z-10 my-auto mt-16">
        <div className="bg-white/95 dark:bg-[#0e1514]/95 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl border border-white/50 dark:border-[#22302e] text-[#191c1b] dark:text-[#e0e3e2]">
          <div className="flex flex-col items-center justify-center mb-6 text-center">
            <div className="w-16 h-16 rounded-full border-2 border-[#1a504c] dark:border-[#85d5cc] flex items-center justify-center bg-gradient-to-b from-[#edf3f2] to-[#c4ebe6] dark:from-[#151e1d] dark:to-[#1a504c]/40 shadow-md mb-3">
              <Activity className="w-7 h-7 text-[#1a504c] dark:text-[#85d5cc]" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">
              {mode === 'login' ? 'Clinical Sign In' : 'Create Clinical Account'}
            </h1>
            <p className="text-xs text-[#4a6360] dark:text-[#a0b0ae] mt-0.5">
              JWT session authentication backed by your Supabase <code className="font-mono">users</code> table
            </p>
          </div>

          {/* Setup warning if users table isn't created yet */}
          {authStatus.checked && !authStatus.usersTableReady && (
            <div className="mb-4 p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">Database setup required</p>
                <p>
                  {authStatus.message ||
                    'Run supabase/schema.sql in your Supabase SQL Editor to create the users table.'}
                </p>
                <button
                  type="button"
                  onClick={() => checkStatus()}
                  className="underline font-bold cursor-pointer"
                >
                  Re-check connection
                </button>
              </div>
            </div>
          )}

          {/* First-run prompt when users table is empty */}
          {authStatus.checked && authStatus.usersTableReady && authStatus.userCount === 0 && mode === 'login' && (
            <div className="mb-4 p-3 rounded-2xl bg-[#c4ebe6]/40 dark:bg-[#1a504c]/30 border border-[#1a504c]/20 text-xs text-[#00201e] dark:text-[#c4ebe6]">
              No accounts exist yet. Switch to{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMsg('');
                }}
                className="font-bold underline cursor-pointer"
              >
                Create Account
              </button>{' '}
              to register your first user.
            </div>
          )}

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#edf3f2] dark:bg-[#1a2524] mb-5 border border-[#dbe5e3] dark:border-[#2b3a38]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#1a504c] text-white shadow-xs'
                  : 'text-[#4a6360] dark:text-[#a0b0ae]'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg('');
              }}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                mode === 'register'
                  ? 'bg-[#1a504c] text-white shadow-xs'
                  : 'text-[#4a6360] dark:text-[#a0b0ae]'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Create Account</span>
            </button>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-xl text-rose-600 dark:text-rose-400 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#4a6360] dark:text-[#a0b0ae] mb-1 ml-1">
                    Full Name
                  </label>
                  <div className="relative flex items-center">
                    <UserIcon className="absolute left-3.5 w-4 h-4 text-[#4a6360]" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Dr. Jane Smith"
                      className="w-full pl-10 pr-4 py-2.5 rounded-full border border-[#dbe5e3] dark:border-[#2b3a38] bg-[#edf3f2]/70 dark:bg-[#1a2524]/80 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a504c]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#4a6360] dark:text-[#a0b0ae] mb-1 ml-1">
                      Role
                    </label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as UserRole)}
                      className="w-full px-3 py-2.5 rounded-full border border-[#dbe5e3] dark:border-[#2b3a38] bg-[#edf3f2]/70 dark:bg-[#1a2524]/80 text-xs focus:outline-none focus:ring-2 focus:ring-[#1a504c]"
                    >
                      <option value="doctor">Doctor</option>
                      <option value="specialist">Specialist</option>
                      <option value="nurse">Nurse</option>
                      <option value="hospital_admin">Hospital Admin</option>
                      {authStatus.userCount === 0 && (
                        <option value="super_admin">Super Admin (Initial)</option>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4a6360] dark:text-[#a0b0ae] mb-1 ml-1">
                      Department
                    </label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="Cardiology"
                      className="w-full px-3 py-2.5 rounded-full border border-[#dbe5e3] dark:border-[#2b3a38] bg-[#edf3f2]/70 dark:bg-[#1a2524]/80 text-xs focus:outline-none focus:ring-2 focus:ring-[#1a504c]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4a6360] dark:text-[#a0b0ae] mb-1 ml-1">
                    Hospital
                  </label>
                  <div className="relative flex items-center">
                    <Building2 className="absolute left-3.5 w-4 h-4 text-[#4a6360]" />
                    <input
                      type="text"
                      value={hospital}
                      onChange={(e) => setHospital(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-full border border-[#dbe5e3] dark:border-[#2b3a38] bg-[#edf3f2]/70 dark:bg-[#1a2524]/80 text-xs focus:outline-none focus:ring-2 focus:ring-[#1a504c]"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#4a6360] dark:text-[#a0b0ae] mb-1 ml-1">
                Work Email
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3.5 w-4 h-4 text-[#4a6360]" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@hospital.org"
                  className="w-full pl-10 pr-4 py-2.5 rounded-full border border-[#dbe5e3] dark:border-[#2b3a38] bg-[#edf3f2]/70 dark:bg-[#1a2524]/80 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a504c]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4a6360] dark:text-[#a0b0ae] mb-1 ml-1">
                Password
              </label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3.5 w-4 h-4 text-[#4a6360]" />
                <input
                  type="password"
                  required
                  minLength={mode === 'register' ? 8 : 1}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Enter password'}
                  className="w-full pl-10 pr-4 py-2.5 rounded-full border border-[#dbe5e3] dark:border-[#2b3a38] bg-[#edf3f2]/70 dark:bg-[#1a2524]/80 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a504c]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3 px-6 rounded-full bg-[#1a504c] hover:bg-[#256661] disabled:opacity-60 text-white font-semibold text-sm shadow-lg shadow-[#1a504c]/30 transition-all flex items-center justify-center gap-2 group cursor-pointer"
            >
              <span>
                {isLoading
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account & Sign In'}
              </span>
              {!isLoading && (
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              )}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-[#dbe5e3] dark:border-[#2b3a38] flex items-center justify-center gap-1.5 text-[11px] text-[#4a6360] dark:text-[#a0b0ae]">
            <ShieldCheck className="w-4 h-4 text-[#1a504c] dark:text-[#85d5cc]" />
            <span>Passwords hashed server-side • Session token kept in memory</span>
          </div>
        </div>
      </div>
    </div>
  );
};
