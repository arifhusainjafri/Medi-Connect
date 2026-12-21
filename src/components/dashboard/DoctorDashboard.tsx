import React from 'react';
import { 
  Users, 
  Calendar, 
  AlertTriangle, 
  FileText, 
  MessageSquare, 
  Share2, 
  Activity, 
  Video, 
  Sparkles, 
  Bell, 
  ArrowUpRight, 
  Clock, 
  CheckCircle2, 
  UserCheck, 
  ChevronRight,
  ShieldAlert,
  Flame,
  Stethoscope,
  Maximize2,
  TrendingUp,
  Heart
} from 'lucide-react';
import { Patient, UserRole, UserProfile } from '../../types';
import { MOCK_PATIENTS, MOCK_APPOINTMENTS, MOCK_REFERRALS, MOCK_CHANNELS, MOCK_USERS } from '../../data/mockData';
import { sounds } from '../../utils/audio';

interface DoctorDashboardProps {
  currentRole: UserRole;
  onSelectPatient: (patient: Patient) => void;
  onStartVideoConsult: (patient: Patient) => void;
  onOpenCollaboration: (patientId?: string) => void;
  onOpenReferrals: () => void;
  onOpenDicomViewer: (recordId?: string) => void;
  onOpenEmergency: () => void;
  onOpenAI: (patient: Patient) => void;
  isDarkMode: boolean;
}

export const DoctorDashboard: React.FC<DoctorDashboardProps> = ({
  currentRole,
  onSelectPatient,
  onStartVideoConsult,
  onOpenCollaboration,
  onOpenReferrals,
  onOpenDicomViewer,
  onOpenEmergency,
  onOpenAI,
  isDarkMode,
}) => {
  const currentUser: UserProfile = MOCK_USERS[currentRole] || MOCK_USERS.doctor;
  const alexMurphy = MOCK_PATIENTS[0]; // Reference patient AHBP009!

  return (
    <div className="h-full flex flex-col space-y-4 overflow-y-auto pr-1">
      
      {/* Top Hero Banner with Active Role & Enterprise Shift (Google Health Theme #1a504c) */}
      <div className="bg-gradient-to-r from-[#1a504c] via-[#246660] to-[#327871] rounded-3xl p-6 text-white shadow-xl shadow-[#1a504c]/20 relative overflow-hidden">
        {/* Subtle background ambient pulse */}
        <div className="absolute right-0 top-0 bottom-0 w-96 opacity-15 pointer-events-none flex items-center justify-center">
          <svg className="w-full h-full text-white" viewBox="0 0 400 120" fill="none">
            <path d="M0 60 H140 L160 20 L180 100 L200 40 L220 70 L240 60 H400" stroke="currentColor" strokeWidth="6" />
          </svg>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img 
              src={currentUser.avatar} 
              alt={currentUser.name}
              className="w-16 h-16 rounded-full object-cover ring-4 ring-white/30 shadow-md"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-extrabold tracking-widest px-3 py-0.5 rounded-full bg-white/20 backdrop-blur-xs text-white">
                  {currentUser.hospital}
                </span>
                <span className="text-xs text-[#c4ebe6] flex items-center gap-1.5 font-medium">
                  <span className="w-2 h-2 rounded-full bg-[#85d5cc] animate-pulse"></span>
                  Active Clinical Shift
                </span>
              </div>
              <h1 className="text-2xl font-black tracking-tight mt-1">
                Good Morning, {currentUser.name}
              </h1>
              <p className="text-xs text-[#dbe5e3] mt-0.5 font-medium">
                {currentUser.title} • {currentUser.department}
              </p>
            </div>
          </div>

          {/* Quick Shift Emergency Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenEmergency}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md shadow-rose-900/30 transition cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4 animate-bounce" />
              <span>Emergency Code Board</span>
            </button>

            <button
              onClick={() => onSelectPatient(alexMurphy)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white text-[#1a504c] hover:bg-[#edf3f2] text-xs font-bold shadow-md transition cursor-pointer"
            >
              <Activity className="w-4 h-4 text-[#1a504c]" />
              <span>Review Alex Murphy (AHBP009)</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Today's Inpatients", val: '18', sub: '4 Critical Care', icon: Users, color: 'text-[#1a504c] dark:text-[#85d5cc]', bg: 'bg-[#1a504c]/10 dark:bg-[#1a504c]/20' },
          { label: 'Upcoming Consults', val: '6', sub: '2 Telehealth HD', icon: Calendar, color: 'text-[#236560] dark:text-[#85d5cc]', bg: 'bg-[#236560]/10 dark:bg-[#236560]/20' },
          { label: 'Urgent Telemetry', val: '2', sub: 'Alex M. & Elena G.', icon: AlertTriangle, color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-950/40' },
          { label: 'Pending PACS/DICOM', val: '5', sub: '3 Brain MRIs', icon: FileText, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-950/40' },
          { label: 'Case Discussions', val: '8', sub: '3 Unread Threads', icon: MessageSquare, color: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-950/40' },
          { label: 'Network Referrals', val: '12', sub: '7 Inbound, 5 Out', icon: Share2, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-950/40' },
        ].map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div 
              key={idx}
              className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {kpi.label}
                </span>
                <div className={`p-2 rounded-xl ${kpi.bg} ${kpi.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div>
                <span className="text-2xl font-black font-mono text-slate-900 dark:text-white block">
                  {kpi.val}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                  {kpi.sub}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Grid: Urgent Telemetry Cases & Reference Patient Spotlight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Left Column (8 cols): Today's Active Patients & Reference Case */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* Spotlight Widget: Alex Murphy (Honoring Reference Image with Google Health #1a504c branding) */}
          <div className="bg-white dark:bg-[#0e1514] rounded-2xl p-5 shadow-xs border-2 border-[#1a504c]/30 dark:border-[#85d5cc]/30 relative overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1a504c] dark:bg-[#85d5cc] animate-ping"></span>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1a504c] dark:text-[#85d5cc]">
                  Featured Case from Inpatient Ward 4B
                </h3>
              </div>
              <button
                onClick={() => onSelectPatient(alexMurphy)}
                className="text-xs font-bold text-[#1a504c] dark:text-[#85d5cc] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Open 360° Profile</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <img 
                  src={alexMurphy.avatar} 
                  alt={alexMurphy.name} 
                  className="w-14 h-14 rounded-2xl object-cover ring-2 ring-[#1a504c]/30"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-lg font-black text-slate-900 dark:text-white">
                      {alexMurphy.name}
                    </h4>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-[#c4ebe6] dark:bg-[#1a504c]/40 text-[#00201e] dark:text-[#85d5cc]">
                      ID: {alexMurphy.mrn}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {alexMurphy.diagnosis} • Room: {alexMurphy.room}
                  </p>
                </div>
              </div>

              {/* Vitals Quick Glance */}
              <div className="flex items-center gap-4 text-xs font-mono">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Heart Rate</span>
                  <span className="text-base font-bold text-rose-500">{alexMurphy.vitals.heartRate} BPM</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">BP</span>
                  <span className="text-base font-bold text-slate-800 dark:text-white">
                    {alexMurphy.vitals.bpSystolic}/{alexMurphy.vitals.bpDiastolic}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Sleep Total</span>
                  <span className="text-base font-bold text-[#1a504c] dark:text-[#85d5cc]">{alexMurphy.sleepAnalytics.totalHours}</span>
                </div>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                Primary Attending: <strong>{alexMurphy.primaryDoctor}</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onStartVideoConsult(alexMurphy)}
                  className="px-3.5 py-1.5 rounded-full bg-[#1a504c] text-white text-xs font-semibold hover:bg-[#256661] transition cursor-pointer"
                >
                  Join Telehealth
                </button>
                <button
                  onClick={() => onOpenDicomViewer()}
                  className="px-3.5 py-1.5 rounded-full border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  Review 3T MRI
                </button>
              </div>
            </div>
          </div>

          {/* Today's Inpatient Roster & Triage */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Active Clinical Inpatient Cohort
                </h3>
                <p className="text-xs text-slate-500">Live bedside telemetry status</p>
              </div>
              <span className="text-xs font-semibold text-slate-400 font-mono">
                5 Total Monitored
              </span>
            </div>

            <div className="space-y-2">
              {MOCK_PATIENTS.map((p) => (
                <div
                  key={p.id}
                  onClick={() => onSelectPatient(p)}
                  className="p-3.5 rounded-2xl border border-slate-200/70 dark:border-slate-800 hover:border-[#1a504c]/40 dark:hover:border-[#85d5cc]/40 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-[#1a504c]/5 dark:hover:bg-[#1a504c]/15 transition flex items-center justify-between cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <img src={p.avatar} alt={p.name} className="w-10 h-10 rounded-xl object-cover" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#1a504c] dark:group-hover:text-[#85d5cc]">
                          {p.name}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">({p.mrn})</span>
                        <span className={`text-[9px] font-bold px-2 py-0.2 rounded-full uppercase ${
                          p.status === 'critical' ? 'bg-rose-100 text-rose-700' :
                          p.status === 'admitted' ? 'bg-emerald-100 text-emerald-700' : 'bg-[#1a504c]/15 text-[#1a504c] dark:text-[#85d5cc]'
                        }`}>
                          {p.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate max-w-md">
                        {p.diagnosis} • {p.room}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs">
                    <div className="text-right">
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200 block">
                        {p.vitals.heartRate} BPM
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {p.vitals.bpSystolic}/{p.vitals.bpDiastolic} mmHg
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition" />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column (4 cols): Appointments, Team Availability & AI Alerts */}
        <div className="lg:col-span-4 space-y-4">
          
          {/* Today's Appointments */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-teal-500" />
                <span>Today's Consultations</span>
              </h3>
              <span className="text-[10px] font-bold text-teal-600 bg-teal-50 dark:bg-teal-950 px-2 py-0.5 rounded-full">
                4 Scheduled
              </span>
            </div>

            <div className="space-y-2.5">
              {MOCK_APPOINTMENTS.slice(0, 3).map((apt) => (
                <div key={apt.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {apt.patientName}
                    </span>
                    <span className="text-[10px] font-mono text-[#1a504c] dark:text-[#85d5cc] font-semibold">
                      {apt.time}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mb-2">
                    {apt.diagnosis}
                  </p>
                  <button
                    onClick={() => {
                      const patient = MOCK_PATIENTS.find((p) => p.id === apt.patientId) || alexMurphy;
                      onStartVideoConsult(patient);
                    }}
                    className="w-full py-1.5 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white text-[11px] font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Video className="w-3 h-3" />
                    <span>Join Video Call</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* AI Clinical Alerts Ticker */}
          <div className="bg-gradient-to-br from-[#c4ebe6]/20 to-[#1a504c]/10 dark:from-[#1a504c]/30 dark:to-[#152220] rounded-2xl p-5 border border-[#1a504c]/20 dark:border-[#85d5cc]/20 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1a504c] dark:text-[#85d5cc] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                <span>AI Clinical Alerts</span>
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#c4ebe6] dark:bg-[#1a504c]/50 text-[#00201e] dark:text-[#85d5cc]">
                Live
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-100 dark:border-slate-800">
                <span className="font-bold text-rose-600 block mb-0.5">Alex Murphy (AHBP009)</span>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  Sinus tachycardia alert (105 BPM). Consider volume expansion prior to beta-blocker escalation.
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-100 dark:border-slate-800">
                <span className="font-bold text-amber-600 block mb-0.5">Elena Gomez (AHBP014)</span>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  Telemetry rhythm transition: Atrial flutter observed post-CABG.
                </p>
              </div>
            </div>
          </div>

          {/* Team Availability Status */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-emerald-500" />
                <span>Team Availability</span>
              </h3>
              <button onClick={() => onOpenCollaboration()} className="text-xs text-[#1a504c] dark:text-[#85d5cc] hover:underline cursor-pointer font-semibold">
                Chat Team
              </button>
            </div>

            <div className="space-y-2">
              {[
                { name: 'Dr. Marcus Vance', role: 'Neuro Specialist', status: 'In Consultation', color: 'bg-amber-500' },
                { name: 'Elena Rostova, RN', role: 'Lead ICU Nurse', status: 'Available', color: 'bg-emerald-500' },
                { name: 'Dr. Alan Cooper', role: 'Radiology Lead', status: 'In Surgery', color: 'bg-rose-500' },
              ].map((m, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs p-2 rounded-xl bg-slate-50 dark:bg-slate-800">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white block">{m.name}</span>
                    <span className="text-[10px] text-slate-400">{m.role}</span>
                  </div>
                  <span className="flex items-center gap-1 text-[11px] text-slate-500">
                    <span className={`w-2 h-2 rounded-full ${m.color}`}></span>
                    <span>{m.status}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
