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
  UserCheck,
  ChevronRight,
  ShieldAlert,
  Plus,
} from 'lucide-react';
import { Patient, UserRole, UserProfile } from '../../types';
import { useDatabase } from '../../context/DataContext';
import { Avatar } from '../common/Avatar';

interface DoctorDashboardProps {
  currentRole: UserRole;
  onSelectPatient: (patient: Patient) => void;
  onOpenPatients: () => void;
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
  onOpenPatients,
  onStartVideoConsult,
  onOpenCollaboration,
  onOpenReferrals,
  onOpenDicomViewer,
  onOpenEmergency,
  onOpenAI,
}) => {
  const {
    patients,
    appointments,
    referrals,
    channels,
    emergencyCases,
    userProfiles,
    getProfileForRole,
    isLoading,
  } = useDatabase();

  const currentUser: UserProfile = getProfileForRole(currentRole);
  const featuredPatient =
    patients.find((p) => p.status === 'critical') || patients[0] || null;
  const criticalCount = patients.filter((p) => p.status === 'critical').length;
  const upcomingAppointments = appointments.filter((a) => a.status !== 'cancelled');
  const openReferrals = referrals.filter((r) => r.status === 'sent' || r.status === 'accepted').length;
  const activeEmergencies = emergencyCases.filter((e) => e.status === 'active');

  const statusColorMap: Record<UserProfile['status'], string> = {
    available: 'bg-emerald-500',
    in_consultation: 'bg-amber-500',
    in_surgery: 'bg-rose-500',
    on_call: 'bg-sky-500',
    offline: 'bg-slate-400',
  };

  return (
    <div className="h-full flex flex-col space-y-4 overflow-y-auto pr-1">
      {/* Top Hero Banner */}
      <div className="bg-gradient-to-r from-[#1a504c] via-[#246660] to-[#327871] rounded-3xl p-6 text-white shadow-xl shadow-[#1a504c]/20 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-96 opacity-15 pointer-events-none flex items-center justify-center">
          <svg className="w-full h-full text-white" viewBox="0 0 400 120" fill="none">
            <path d="M0 60 H140 L160 20 L180 100 L200 40 L220 70 L240 60 H400" stroke="currentColor" strokeWidth="6" />
          </svg>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar
              src={currentUser.avatar}
              name={currentUser.name}
              className="w-16 h-16 rounded-full ring-4 ring-white/30 shadow-md"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-extrabold tracking-widest px-3 py-0.5 rounded-full bg-white/20 backdrop-blur-xs text-white">
                  {currentUser.hospital}
                </span>
                <span className="text-xs text-[#c4ebe6] flex items-center gap-1.5 font-medium">
                  <span className="w-2 h-2 rounded-full bg-[#85d5cc] animate-pulse" />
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

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenEmergency}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md shadow-rose-900/30 transition cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Emergency Code Board</span>
            </button>

            {featuredPatient ? (
              <button
                onClick={() => onSelectPatient(featuredPatient)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white text-[#1a504c] hover:bg-[#edf3f2] text-xs font-bold shadow-md transition cursor-pointer"
              >
                <Activity className="w-4 h-4 text-[#1a504c]" />
                <span>Review {featuredPatient.name}</span>
              </button>
            ) : (
              <button
                onClick={onOpenPatients}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white text-[#1a504c] hover:bg-[#edf3f2] text-xs font-bold shadow-md transition cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#1a504c]" />
                <span>Admit First Patient</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          {
            label: 'Total Patients',
            val: String(patients.length),
            sub: `${criticalCount} Critical Care`,
            icon: Users,
            color: 'text-[#1a504c] dark:text-[#85d5cc]',
            bg: 'bg-[#1a504c]/10 dark:bg-[#1a504c]/20',
          },
          {
            label: 'Consultations',
            val: String(upcomingAppointments.length),
            sub: `${upcomingAppointments.filter((a) => a.type === 'video').length} Telehealth HD`,
            icon: Calendar,
            color: 'text-[#236560] dark:text-[#85d5cc]',
            bg: 'bg-[#236560]/10 dark:bg-[#236560]/20',
          },
          {
            label: 'Active Alerts',
            val: String(activeEmergencies.length),
            sub: activeEmergencies.length > 0 ? 'STAT Response Active' : 'All Stable',
            icon: AlertTriangle,
            color: 'text-rose-500',
            bg: 'bg-rose-50 dark:bg-rose-950/40',
          },
          {
            label: 'DICOM Imaging',
            val: String(patients.filter((p) => p.status !== 'discharged').length),
            sub: 'Active Cases',
            icon: FileText,
            color: 'text-amber-500',
            bg: 'bg-amber-50 dark:bg-amber-950/40',
          },
          {
            label: 'Case Discussions',
            val: String(channels.length),
            sub: `${channels.filter((c) => c.isUrgent).length} Urgent Threads`,
            icon: MessageSquare,
            color: 'text-indigo-500',
            bg: 'bg-indigo-50 dark:bg-indigo-950/40',
          },
          {
            label: 'Network Referrals',
            val: String(referrals.length),
            sub: `${openReferrals} Open Cases`,
            icon: Share2,
            color: 'text-emerald-500',
            bg: 'bg-emerald-50 dark:bg-emerald-950/40',
          },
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

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column */}
        <div className="lg:col-span-8 space-y-4">
          {featuredPatient ? (
            <div className="bg-white dark:bg-[#0e1514] rounded-2xl p-5 shadow-xs border-2 border-[#1a504c]/30 dark:border-[#85d5cc]/30 relative overflow-hidden">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#1a504c] dark:bg-[#85d5cc] animate-ping" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#1a504c] dark:text-[#85d5cc]">
                    Priority Patient Spotlight
                  </h3>
                </div>
                <button
                  onClick={() => onSelectPatient(featuredPatient)}
                  className="text-xs font-bold text-[#1a504c] dark:text-[#85d5cc] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Open 360° Profile</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <Avatar
                    src={featuredPatient.avatar}
                    name={featuredPatient.name}
                    className="w-14 h-14 rounded-2xl ring-2 ring-[#1a504c]/30"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-lg font-black text-slate-900 dark:text-white">
                        {featuredPatient.name}
                      </h4>
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-[#c4ebe6] dark:bg-[#1a504c]/40 text-[#00201e] dark:text-[#85d5cc]">
                        ID: {featuredPatient.mrn}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {featuredPatient.diagnosis} • Room: {featuredPatient.room}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs font-mono">
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Heart Rate</span>
                    <span className="text-base font-bold text-rose-500">
                      {featuredPatient.vitals.heartRate} BPM
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">BP</span>
                    <span className="text-base font-bold text-slate-800 dark:text-white">
                      {featuredPatient.vitals.bpSystolic}/{featuredPatient.vitals.bpDiastolic}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Sleep Total</span>
                    <span className="text-base font-bold text-[#1a504c] dark:text-[#85d5cc]">
                      {featuredPatient.sleepAnalytics.totalHours}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 dark:text-slate-400">
                  Primary Attending: <strong>{featuredPatient.primaryDoctor}</strong>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onStartVideoConsult(featuredPatient)}
                    className="px-3.5 py-1.5 rounded-full bg-[#1a504c] text-white text-xs font-semibold hover:bg-[#256661] transition cursor-pointer"
                  >
                    Join Telehealth
                  </button>
                  <button
                    onClick={() => onOpenAI(featuredPatient)}
                    className="px-3.5 py-1.5 rounded-full border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                  >
                    AI Summary
                  </button>
                  <button
                    onClick={() => onOpenDicomViewer()}
                    className="px-3.5 py-1.5 rounded-full border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                  >
                    DICOM Viewer
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-[#0e1514] rounded-2xl p-8 text-center border border-[#dbe5e3] dark:border-[#22302e]">
              <Users className="w-10 h-10 mx-auto mb-2 text-[#4a6360]/40" />
              <h3 className="text-sm font-bold text-[#191c1b] dark:text-[#e0e3e2]">
                {isLoading ? 'Loading clinical records from Supabase...' : 'No patients in your database yet'}
              </h3>
              <p className="text-xs text-[#4a6360] dark:text-[#a0b0ae] mt-1 mb-4">
                Admit your first patient to populate live telemetry, referrals, appointments, and emergency alerts.
              </p>
              <button
                onClick={onOpenPatients}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white text-xs font-semibold transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Admit Patient</span>
              </button>
            </div>
          )}

          {/* Active Inpatient Cohort */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Active Clinical Inpatient Cohort
                </h3>
                <p className="text-xs text-slate-500">Live records synced from Supabase</p>
              </div>
              <span className="text-xs font-semibold text-slate-400 font-mono">
                {patients.length} Total Monitored
              </span>
            </div>

            {patients.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                No admitted patients recorded.
              </p>
            ) : (
              <div className="space-y-2">
                {patients.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => onSelectPatient(p)}
                    className="p-3.5 rounded-2xl border border-slate-200/70 dark:border-slate-800 hover:border-[#1a504c]/40 dark:hover:border-[#85d5cc]/40 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-[#1a504c]/5 dark:hover:bg-[#1a504c]/15 transition flex items-center justify-between cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar src={p.avatar} name={p.name} className="w-10 h-10 rounded-xl" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#1a504c] dark:group-hover:text-[#85d5cc]">
                            {p.name}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">({p.mrn})</span>
                          <span
                            className={`text-[9px] font-bold px-2 py-0.2 rounded-full uppercase ${
                              p.status === 'critical'
                                ? 'bg-rose-100 text-rose-700'
                                : p.status === 'admitted'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-[#1a504c]/15 text-[#1a504c] dark:text-[#85d5cc]'
                            }`}
                          >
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
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-4 space-y-4">
          {/* Today's Appointments */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-teal-500" />
                <span>Consultations</span>
              </h3>
              <span className="text-[10px] font-bold text-teal-600 bg-teal-50 dark:bg-teal-950 px-2 py-0.5 rounded-full">
                {upcomingAppointments.length} Scheduled
              </span>
            </div>

            {upcomingAppointments.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No consultations scheduled.</p>
            ) : (
              <div className="space-y-2.5">
                {upcomingAppointments.slice(0, 3).map((apt) => (
                  <div
                    key={apt.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {apt.patientName}
                      </span>
                      <span className="text-[10px] font-mono text-[#1a504c] dark:text-[#85d5cc] font-semibold">
                        {apt.time}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mb-2">{apt.diagnosis}</p>
                    <button
                      onClick={() => {
                        const patient = patients.find((p) => p.id === apt.patientId);
                        if (patient) onStartVideoConsult(patient);
                      }}
                      className="w-full py-1.5 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white text-[11px] font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <Video className="w-3 h-3" />
                      <span>Join Video Call</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Live Emergency & Telemetry Alerts */}
          <div className="bg-gradient-to-br from-[#c4ebe6]/20 to-[#1a504c]/10 dark:from-[#1a504c]/30 dark:to-[#152220] rounded-2xl p-5 border border-[#1a504c]/20 dark:border-[#85d5cc]/20 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1a504c] dark:text-[#85d5cc] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                <span>Live Telemetry Alerts</span>
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#c4ebe6] dark:bg-[#1a504c]/50 text-[#00201e] dark:text-[#85d5cc]">
                {activeEmergencies.length} Active
              </span>
            </div>

            {activeEmergencies.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                No active emergency alerts in the database.
              </p>
            ) : (
              <div className="space-y-2 text-xs">
                {activeEmergencies.slice(0, 3).map((em) => (
                  <div
                    key={em.id}
                    className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-100 dark:border-slate-800"
                  >
                    <span className="font-bold text-rose-600 block mb-0.5">
                      {em.codeType}: {em.patientName}
                    </span>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">
                      {em.chiefComplaint} • HR {em.heartRate} BPM • SpO2 {em.spo2}%
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Team Availability */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-emerald-500" />
                <span>Team Availability</span>
              </h3>
              <button
                onClick={() => onOpenCollaboration()}
                className="text-xs text-[#1a504c] dark:text-[#85d5cc] hover:underline cursor-pointer font-semibold"
              >
                Chat Team
              </button>
            </div>

            {userProfiles.length === 0 ? (
              <div className="space-y-2 text-xs">
                <p className="text-slate-400 py-2">
                  No clinician accounts found in <code className="font-mono">users</code>.
                </p>
                <button
                  onClick={onOpenReferrals}
                  className="text-xs font-semibold text-[#1a504c] dark:text-[#85d5cc] hover:underline cursor-pointer"
                >
                  Manage Referrals →
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {userProfiles.slice(0, 4).map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between text-xs p-2 rounded-xl bg-slate-50 dark:bg-slate-800"
                  >
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-white block">
                        {m.name}
                      </span>
                      <span className="text-[10px] text-slate-400">{m.title}</span>
                    </div>
                    <span className="flex items-center gap-1 text-[11px] text-slate-500 capitalize">
                      <span className={`w-2 h-2 rounded-full ${statusColorMap[m.status]}`} />
                      <span>{m.status.replace('_', ' ')}</span>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
