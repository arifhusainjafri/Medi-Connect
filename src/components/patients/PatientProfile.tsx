import React, { useEffect, useState } from 'react';
import { 
  Heart, 
  Activity, 
  Thermometer, 
  FileText, 
  Phone, 
  MessageSquare, 
  Video, 
  Share2, 
  Sparkles, 
  AlertTriangle, 
  Clock, 
  Pill, 
  UserPlus, 
  CheckCircle2, 
  ShieldAlert, 
  ChevronRight,
  Stethoscope,
  Maximize2,
  Calendar,
  Flame,
  Brain,
  Layers,
  Wind,
  Trash2,
  Pencil
} from 'lucide-react';
import { Patient, PatientStatus, UserRole } from '../../types';
import { useDatabase } from '../../context/DataContext';
import { sounds } from '../../utils/audio';
import { Avatar } from '../common/Avatar';

const LungsIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 4v7" />
    <path d="M12 8c-3-2-6-1-8 2-2 3-2 8 0 10 2 2 5 1 7-2" />
    <path d="M12 8c3-2 6-1 8 2 2 3 2 8 0 10-2 2-5 1-7-2" />
  </svg>
);

interface PatientProfileProps {
  patient: Patient;
  currentRole: UserRole;
  onOpenDicomViewer: (recordId?: string) => void;
  onStartVideoConsult: (patient: Patient) => void;
  onOpenCollaboration: (patientId: string) => void;
  onOpenReferralModal: (patient: Patient) => void;
  onOpenAIModal: (patient: Patient) => void;
  onUpdateVitals?: (newVitals: Partial<Patient['vitals']>) => Promise<void> | void;
  onDeleted?: () => void;
  isDarkMode: boolean;
}

export const PatientProfile: React.FC<PatientProfileProps> = ({
  patient,
  currentRole,
  onOpenDicomViewer,
  onStartVideoConsult,
  onOpenCollaboration,
  onOpenReferralModal,
  onOpenAIModal,
  onUpdateVitals,
  onDeleted,
  isDarkMode,
}) => {
  const { editPatient, removePatient } = useDatabase();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'meds' | 'notes' | 'careteam'>('dashboard');
  const [selectedOrgan, setSelectedOrgan] = useState<keyof Patient['bodyStats']['descriptions'] | null>('heart');
  const [sleepTimeframe, setSleepTimeframe] = useState<'7d' | '30d'>('7d');
  const [isVitalsModalOpen, setIsVitalsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSavingVitals, setIsSavingVitals] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [heartRate, setHeartRate] = useState(patient.vitals.heartRate);
  const [bpSystolic, setBpSystolic] = useState(patient.vitals.bpSystolic);
  const [bpDiastolic, setBpDiastolic] = useState(patient.vitals.bpDiastolic);
  const [temp, setTemp] = useState(patient.vitals.temp);
  const [editDiagnosis, setEditDiagnosis] = useState(patient.diagnosis);
  const [editRoom, setEditRoom] = useState(patient.room);
  const [editStatus, setEditStatus] = useState<PatientStatus>(patient.status);

  useEffect(() => {
    setHeartRate(patient.vitals.heartRate);
    setBpSystolic(patient.vitals.bpSystolic);
    setBpDiastolic(patient.vitals.bpDiastolic);
    setTemp(patient.vitals.temp);
    setEditDiagnosis(patient.diagnosis);
    setEditRoom(patient.room);
    setEditStatus(patient.status);
  }, [patient]);

  const organIcons = {
    lungs: LungsIcon,
    heart: Heart,
    brain: Brain,
    stomach: Activity,
    joints: Layers,
    liver: Activity,
  };

  const organColors = {
    lungs: 'text-sky-500 bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800',
    heart: 'text-rose-500 bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800',
    brain: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800',
    stomach: 'text-amber-500 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800',
    joints: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800',
    liver: 'text-teal-500 bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-800',
  };

  const handleUpdateVitals = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingVitals(true);
    setProfileError(null);
    try {
      if (onUpdateVitals) {
        await onUpdateVitals({ heartRate, bpSystolic, bpDiastolic, temp });
      } else {
        await editPatient(patient.id, {
          vitals: { ...patient.vitals, heartRate, bpSystolic, bpDiastolic, temp },
        });
      }
      sounds.playBiometricSuccess();
      setIsVitalsModalOpen(false);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Unable to save vitals.');
    } finally {
      setIsSavingVitals(false);
    }
  };

  const handleSavePatientEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    try {
      await editPatient(patient.id, {
        diagnosis: editDiagnosis.trim() || patient.diagnosis,
        room: editRoom.trim() || patient.room,
        status: editStatus,
      });
      sounds.playBiometricSuccess();
      setIsEditModalOpen(false);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Unable to update patient.');
    }
  };

  const handleDeleteCurrentPatient = async () => {
    try {
      await removePatient(patient.id);
      sounds.playBiometricSuccess();
      if (onDeleted) onDeleted();
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Unable to delete patient.');
    }
  };

  return (
    <div className="h-full flex flex-col space-y-4 overflow-y-auto pr-1">
      
      {/* Top Patient Command Bar */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-2xl p-4 shadow-xs border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
        
        {/* Left: Patient Badge */}
        <div className="flex items-center gap-3.5">
          <div className="relative">
            <Avatar
              src={patient.avatar}
              name={patient.name}
              className="w-13 h-13 rounded-2xl ring-2 ring-[#1a504c]/30 shadow-md"
            />
            <span className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white dark:border-slate-900 ${
              patient.status === 'critical' ? 'bg-rose-500 animate-ping' :
              patient.status === 'admitted' ? 'bg-emerald-500' : 'bg-blue-500'
            }`} />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                {patient.name}
              </h1>
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                MRN: {patient.mrn}
              </span>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                patient.status === 'critical' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' :
                patient.status === 'admitted' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' :
                'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
              }`}>
                {patient.status}
              </span>
            </div>
            
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-3">
              <span>{patient.age} yrs • {patient.gender} • {patient.bloodGroup}</span>
              <span>•</span>
              <span className="text-[#1a504c] dark:text-[#85d5cc] font-medium">{patient.hospital} ({patient.room})</span>
            </p>
          </div>
        </div>

        {/* Right: Quick Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onStartVideoConsult(patient)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white text-xs font-semibold shadow-xs shadow-[#1a504c]/20 transition cursor-pointer"
          >
            <Video className="w-3.5 h-3.5" />
            <span>Video Consult</span>
          </button>

          <button
            onClick={() => onOpenReferralModal(patient)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#246660] hover:bg-[#1a504c] text-white text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Refer Patient</span>
          </button>

          <button
            onClick={() => onOpenDicomViewer()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5 text-[#1a504c] dark:text-[#85d5cc]" />
            <span>DICOM PACS</span>
          </button>

          <button
            onClick={() => onOpenAIModal(patient)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-gradient-to-r from-purple-700 to-[#1a504c] hover:from-purple-800 hover:to-[#256661] text-white text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Clinical Summary</span>
          </button>

          <button
            onClick={() => setIsEditModalOpen(true)}
            className="p-2 rounded-full border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition cursor-pointer"
            title="Edit Patient Details"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleDeleteCurrentPatient}
            className="p-2 rounded-full border border-rose-200 dark:border-rose-900 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 transition cursor-pointer"
            title="Delete Patient Record"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        {[
          { id: 'dashboard', label: 'Clinical Dashboard & Telemetry' },
          { id: 'history', label: '360° History & Allergies' },
          { id: 'meds', label: 'Active Medications & Rx' },
          { id: 'notes', label: 'SOAP Notes & Documentation' },
          { id: 'careteam', label: 'Care Team & Tasks' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#1a504c] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Direct modern improvisation of life-line_dashboard.png reference */}
      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pb-8">
          
          {/* ================= LEFT COLUMN: Vitals & Body Statistics (Reference Style) ================= */}
          <div className="lg:col-span-4 space-y-4">
            
            {/* Vitals Summary Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800 relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#1a504c] dark:text-[#85d5cc]" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Live Telemetry Vitals
                  </h3>
                </div>
                <button
                  onClick={() => setIsVitalsModalOpen(true)}
                  className="text-xs font-semibold text-[#1a504c] dark:text-[#85d5cc] hover:underline cursor-pointer"
                >
                  Edit / Log
                </button>
              </div>

              {/* Heart Rate Metric (Honoring Reference 105 BPM 60/100) */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 mb-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-500 flex items-center justify-center border border-rose-200 dark:border-rose-900">
                    <Heart className="w-5 h-5 fill-current animate-pulse" />
                  </div>
                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
                        {patient.vitals.heartRate}
                      </span>
                      <span className="text-xs font-semibold text-rose-500">BPM</span>
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Target Range: 60 - 100
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
                    Tachycardia
                  </span>
                  <div className="w-16 h-4 mt-1">
                    {/* Simulated ECG wave */}
                    <svg className="w-full h-full text-rose-500" viewBox="0 0 100 20" fill="none">
                      <path d="M0 10 H20 L25 2 L30 18 L35 7 L40 10 H100" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Temperature & Blood Pressure Row */}
              <div className="grid grid-cols-2 gap-3 mb-3">
                {/* Temp (36.6 °C) */}
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
                    <span>Temp</span>
                    <Thermometer className="w-3.5 h-3.5 text-amber-500" />
                  </div>
                  <div className="text-xl font-bold font-mono text-slate-900 dark:text-white">
                    {patient.vitals.temp} <span className="text-xs font-normal text-slate-500">°C</span>
                  </div>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                    Normal (36.6)
                  </span>
                </div>

                {/* Blood Pressure (130 / 85 mmHg) */}
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
                    <span>Blood Pressure</span>
                    <Activity className="w-3.5 h-3.5 text-sky-500" />
                  </div>
                  <div className="text-xl font-bold font-mono text-slate-900 dark:text-white">
                    {patient.vitals.bpSystolic}/{patient.vitals.bpDiastolic}
                  </div>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">
                    Pre-Hypertensive
                  </span>
                </div>
              </div>

              {/* Calories Burned Section (Reference 522 burned, 602 yesterday, 418 daily average) */}
              <div className="p-3.5 rounded-xl bg-gradient-to-r from-blue-50/50 to-sky-50/50 dark:from-slate-800/80 dark:to-slate-800/40 border border-blue-100 dark:border-slate-700/70 mb-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <Flame className="w-3.5 h-3.5 text-orange-500" />
                    <span>Calorie Burn Telemetry</span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">June 1 - July 1</span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-900/60 shadow-2xs">
                    <div className="text-base font-bold font-mono text-rose-600 dark:text-rose-400">
                      {patient.vitals.caloriesBurnedToday}
                    </div>
                    <div className="text-[9px] uppercase font-bold text-slate-400 mt-0.5">Today</div>
                  </div>
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-900/60 shadow-2xs">
                    <div className="text-base font-bold font-mono text-amber-600 dark:text-amber-400">
                      {patient.vitals.caloriesBurnedYesterday}
                    </div>
                    <div className="text-[9px] uppercase font-bold text-slate-400 mt-0.5">Yesterday</div>
                  </div>
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-900/60 shadow-2xs">
                    <div className="text-base font-bold font-mono text-teal-600 dark:text-teal-400">
                      {patient.vitals.caloriesDailyAvg}
                    </div>
                    <div className="text-[9px] uppercase font-bold text-slate-400 mt-0.5">Daily Avg</div>
                  </div>
                </div>
              </div>

              {/* Allergies Card (Reference PEANUTES & PENICILIN severity indicators) */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1 text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Documented Allergies</span>
                  </div>
                  <span className="text-[10px] text-slate-400">High Risk Caution</span>
                </div>

                <div className="space-y-2">
                  {patient.allergies.map((allergy, i) => (
                    <div key={i} className="p-2.5 rounded-lg bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-900/40">
                      <div className="flex items-center justify-between text-xs font-semibold mb-1">
                        <span className="text-slate-800 dark:text-slate-200">{allergy.allergen}</span>
                        <span className="text-[10px] font-bold uppercase text-rose-600 dark:text-rose-400">
                          {allergy.severity}
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${allergy.severity === 'severe' ? 'bg-rose-600 w-11/12' : 'bg-amber-500 w-3/5'}`} 
                        />
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                        Reaction: {allergy.reaction}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Your Doctor / Primary Care Consultant (Reference Section) */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Primary Attending Doctor
                </h3>
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
                  On Duty
                </span>
              </div>

              <div className="flex items-center gap-3 mb-3">
                <img 
                  src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=300&q=80" 
                  alt={patient.primaryDoctor}
                  className="w-12 h-12 rounded-xl object-cover ring-2 ring-[#1a504c]/20"
                />
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {patient.primaryDoctor}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {patient.primaryDoctorTitle}
                  </p>
                  <span className="text-[11px] text-[#1a504c] dark:text-[#85d5cc] font-mono font-medium">
                    {patient.primaryDoctorPhone}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => sounds.playCallChime()}
                  className="py-2 px-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium flex items-center justify-center gap-1.5 transition"
                >
                  <Phone className="w-3.5 h-3.5 text-blue-500" />
                  <span>Call</span>
                </button>
                <button
                  onClick={() => onOpenCollaboration(patient.id)}
                  className="py-2 px-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium flex items-center justify-center gap-1.5 transition"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-teal-500" />
                  <span>Chat</span>
                </button>
                <button
                  onClick={() => onStartVideoConsult(patient)}
                  className="py-2 px-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 text-blue-700 dark:text-blue-300 text-xs font-medium flex items-center justify-center gap-1.5 transition"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Video</span>
                </button>
              </div>
            </div>

          </div>

          {/* ================= CENTER & RIGHT COLUMNS: Sleep Analytics & Body Statistics ================= */}
          <div className="lg:col-span-8 space-y-4">
            
            {/* Top Widget: Sleep Analytics (Modernized directly from life-line_dashboard.png) */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200/80 dark:border-slate-800 relative overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Clock className="w-5 h-5 text-sky-500" />
                    <span>Sleep Analytics & Hypnogram</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Nocturnal polysomnography & CPAP compliance monitoring
                  </p>
                </div>

                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-full">
                  <button
                    onClick={() => setSleepTimeframe('7d')}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                      sleepTimeframe === '7d' 
                        ? 'bg-[#1a504c] text-white shadow-xs' 
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    June 22 - 30
                  </button>
                  <button
                    onClick={() => setSleepTimeframe('30d')}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                      sleepTimeframe === '30d' 
                        ? 'bg-[#1a504c] text-white shadow-xs' 
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    30-Day Trend
                  </button>
                </div>
              </div>

              {/* Main Sleep Stat Highlights (Matching Reference 9h 25m, 5h 15m deep, 1h 15m light) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-[#1a504c] to-[#256661] text-white shadow-md shadow-[#1a504c]/20">
                  <span className="text-xs font-semibold text-[#c4ebe6] block mb-1">
                    Total Sleep Duration
                  </span>
                  <div className="text-3xl font-extrabold tracking-tight font-mono">
                    {patient.sleepAnalytics.totalHours}
                  </div>
                  <span className="text-[11px] text-[#c4ebe6]/90 mt-1 block">
                    Efficiency: 92% (CPAP Assisted)
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                    Deep Sleep Phase
                  </span>
                  <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
                    {patient.sleepAnalytics.deepHours}
                  </div>
                  <span className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 block font-medium">
                    +1h 10m vs hospital baseline
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                    Light / REM Sleep
                  </span>
                  <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
                    {patient.sleepAnalytics.lightHours}
                  </div>
                  <span className="text-[11px] text-slate-500 mt-1 block">
                    REM Duration: {patient.sleepAnalytics.remHours}
                  </span>
                </div>
              </div>

              {/* Sleep Curve Waveform (Exact Days 22-30 Graph from Reference Image) */}
              <div className="relative pt-2">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span>Sleep Duration History (Hours per night)</span>
                  <span className="font-mono text-blue-500">Day 22 → Day 30</span>
                </div>

                <div className="h-32 w-full bg-slate-50/80 dark:bg-slate-950/40 rounded-xl p-3 border border-slate-200/50 dark:border-slate-800 relative flex flex-col justify-end">
                  {/* Interactive SVG wave curve */}
                  <svg className="w-full h-24 overflow-visible" viewBox="0 0 700 100" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="sleepGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {/* Area fill */}
                    <path
                      d="M 0 60 Q 80 40, 160 30 T 320 50 T 480 20 T 640 10 L 700 15 L 700 100 L 0 100 Z"
                      fill="url(#sleepGrad)"
                    />

                    {/* Stroke line */}
                    <path
                      d="M 0 60 Q 80 40, 160 30 T 320 50 T 480 20 T 640 10 L 700 15"
                      fill="none"
                      stroke="#0284c7"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />

                    {/* Data Points */}
                    {[
                      { x: 30, y: 58, day: '22', val: '7.2h' },
                      { x: 110, y: 38, day: '23', val: '8.1h' },
                      { x: 190, y: 44, day: '24', val: '7.8h' },
                      { x: 270, y: 62, day: '25', val: '6.9h' },
                      { x: 350, y: 32, day: '26', val: '8.5h' },
                      { x: 430, y: 22, day: '27', val: '9.1h' },
                      { x: 510, y: 28, day: '28', val: '8.8h' },
                      { x: 590, y: 20, day: '29', val: '9.0h' },
                      { x: 670, y: 14, day: '30', val: '9.4h' },
                    ].map((pt, idx) => (
                      <g key={idx} className="cursor-pointer group">
                        <circle cx={pt.x} cy={pt.y} r="5" fill="#0284c7" stroke="#ffffff" strokeWidth="2" />
                        <text x={pt.x} y={pt.y - 10} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0284c7">
                          {pt.val}
                        </text>
                      </g>
                    ))}
                  </svg>

                  {/* Day labels along bottom matching reference */}
                  <div className="flex justify-between items-center text-[11px] font-mono font-bold text-slate-500 pt-2 border-t border-slate-200 dark:border-slate-800">
                    {patient.sleepAnalytics.weeklyTrend.map((t, idx) => (
                      <span key={idx} className="px-1 hover:text-blue-600 transition">
                        Day {t.day}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Widget: Patient Body Statistics (Modernized directly from reference image) */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Activity className="w-5 h-5 text-teal-500" />
                    <span>Patient Body Statistics & Organ Systems</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Comprehensive physiological organ efficiency scoring (Click any organ to inspect)
                  </p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-900">
                  Multidisciplinary Review
                </span>
              </div>

              {/* 6 Organ Cards (Matching reference: Lungs 70%, Heart 80%, Brain 100%, Stomach 50%, Joints 60%, Liver 90%) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
                {[
                  { key: 'lungs' as const, name: 'Lungs', pct: patient.bodyStats.lungs, icon: LungsIcon },
                  { key: 'heart' as const, name: 'Heart', pct: patient.bodyStats.heart, icon: Heart },
                  { key: 'brain' as const, name: 'Brain', pct: patient.bodyStats.brain, icon: Brain },
                  { key: 'stomach' as const, name: 'Stomach', pct: patient.bodyStats.stomach, icon: Activity },
                  { key: 'joints' as const, name: 'Musculoskeletal', pct: patient.bodyStats.joints, icon: Layers },
                  { key: 'liver' as const, name: 'Liver / Hepatic', pct: patient.bodyStats.liver, icon: Activity },
                ].map((organ) => {
                  const Icon = organ.icon;
                  const isSelected = selectedOrgan === organ.key;
                  return (
                    <button
                      key={organ.key}
                      onClick={() => setSelectedOrgan(organ.key)}
                      className={`p-4 rounded-2xl text-left border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#1a504c] bg-[#c4ebe6]/40 dark:bg-[#1a504c]/30 shadow-sm ring-2 ring-[#1a504c]'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${organColors[organ.key]}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">
                          {organ.pct}%
                        </span>
                      </div>

                      <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {organ.name}
                      </div>

                      <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden mt-2">
                        <div 
                          className={`h-full ${
                            organ.pct >= 90 ? 'bg-[#1a504c] dark:bg-[#85d5cc]' :
                            organ.pct >= 70 ? 'bg-teal-600' :
                            organ.pct >= 60 ? 'bg-amber-500' : 'bg-rose-500'
                          }`}
                          style={{ width: `${organ.pct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Selected Organ Clinical Detail Drilldown */}
              {selectedOrgan && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#c4ebe6] dark:bg-[#1a504c] text-[#00201e] dark:text-[#85d5cc] flex items-center justify-center shrink-0 mt-0.5">
                    <Stethoscope className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <span className="font-bold text-slate-900 dark:text-white capitalize block mb-0.5">
                      {selectedOrgan} System Clinical Findings:
                    </span>
                    <p className="leading-relaxed">
                      {patient.bodyStats.descriptions[selectedOrgan]}
                    </p>
                  </div>
                  <button 
                    onClick={() => onOpenDicomViewer()}
                    className="shrink-0 text-xs font-semibold text-[#1a504c] dark:text-[#85d5cc] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>View DICOM</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* Tab 2: 360° History & Allergies */}
      {activeTab === 'history' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-8">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200/80 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Active Clinical Diagnoses
            </h3>
            <div className="space-y-2">
              {patient.diagnoses.map((d, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{d}</span>
                </div>
              ))}
            </div>

            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 pt-2">
              Past Surgical Procedures
            </h3>
            <div className="space-y-2">
              {patient.surgeries.map((s, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center gap-3">
                  <Activity className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{s}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200/80 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Medical & Family History
            </h3>
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase">Patient Medical History</span>
              {patient.medicalHistory.map((m, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300">
                  {m}
                </div>
              ))}

              <span className="text-xs font-bold text-slate-400 uppercase block pt-2">Family Medical History</span>
              {patient.familyHistory.map((f, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300">
                  {f}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Medications & Prescriptions */}
      {activeTab === 'meds' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200/80 dark:border-slate-800 space-y-4 pb-8">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Pill className="w-5 h-5 text-blue-500" />
              <span>Current Inpatient & Discharge Medications</span>
            </h3>
            <button 
              onClick={() => onOpenAIModal(patient)}
              className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Check Drug Interactions</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="p-3 rounded-l-xl">Medication</th>
                  <th className="p-3">Dosage</th>
                  <th className="p-3">Frequency</th>
                  <th className="p-3">Route</th>
                  <th className="p-3">Prescribed By</th>
                  <th className="p-3 rounded-r-xl">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {patient.currentMedications.map((med) => (
                  <tr key={med.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                    <td className="p-3 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Pill className="w-3.5 h-3.5 text-blue-500" />
                      {med.name}
                    </td>
                    <td className="p-3 font-mono font-medium">{med.dosage}</td>
                    <td className="p-3">{med.frequency}</td>
                    <td className="p-3">{med.route}</td>
                    <td className="p-3 text-slate-500">{med.prescribedBy}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                        {med.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: SOAP Notes & Documentation */}
      {activeTab === 'notes' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200/80 dark:border-slate-800 space-y-4 pb-8">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-500" />
              <span>Clinical Progress & SOAP Notes</span>
            </h3>
            <button
              onClick={() => onOpenAIModal(patient)}
              className="px-3.5 py-1.5 rounded-full bg-[#1a504c]/10 dark:bg-[#1a504c]/20 text-[#1a504c] dark:text-[#85d5cc] text-xs font-semibold hover:bg-[#1a504c]/20 transition cursor-pointer"
            >
              Dictate Voice Note (AI Auto-SOAP)
            </button>
          </div>

          <div className="space-y-4">
            {patient.notes.map((note) => (
              <div key={note.id} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img 
                      src={note.authorAvatar} 
                      alt={note.author} 
                      className="w-8 h-8 rounded-full object-cover" 
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white block">
                        {note.author}
                      </span>
                      <span className="text-[11px] text-slate-500">{note.authorRole} • {note.timestamp}</span>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#1a504c]/15 text-[#1a504c] dark:text-[#85d5cc]">
                    {note.type}
                  </span>
                </div>

                {note.subjective && (
                  <div className="text-xs space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-700">
                    <p><strong className="text-[#1a504c] dark:text-[#85d5cc]">S (Subjective):</strong> {note.subjective}</p>
                    <p><strong className="text-[#1a504c] dark:text-[#85d5cc]">O (Objective):</strong> {note.objective}</p>
                    <p><strong className="text-[#1a504c] dark:text-[#85d5cc]">A (Assessment):</strong> {note.assessment}</p>
                    <p><strong className="text-[#1a504c] dark:text-[#85d5cc]">P (Plan):</strong> {note.plan}</p>
                  </div>
                )}

                {note.text && (
                  <p className="text-xs text-slate-700 dark:text-slate-300 pt-2 border-t border-slate-200 dark:border-slate-700">
                    {note.text}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Care Team & Tasks */}
      {activeTab === 'careteam' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-8">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200/80 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Assigned Multidisciplinary Team
            </h3>
            <div className="space-y-3">
              {patient.careTeam.map((member) => (
                <div key={member.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src={member.avatar} alt={member.name} className="w-10 h-10 rounded-xl object-cover" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">{member.name}</h4>
                      <p className="text-[11px] text-slate-500">{member.role} • {member.department}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => sounds.playCallChime()} className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-blue-500">
                      <Phone className="w-4 h-4" />
                    </button>
                    <button onClick={() => onOpenCollaboration(patient.id)} className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-teal-500">
                      <MessageSquare className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200/80 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Active Treatment Plan Targets
            </h3>
            <div className="space-y-3">
              {patient.treatmentPlans.map((plan) => (
                <div key={plan.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">{plan.goal}</h4>
                    <span className="text-[10px] text-slate-500">Target Date: {plan.targetDate}</span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    plan.status === 'achieved' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {plan.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Edit Vitals Modal */}
      {isVitalsModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
            <h3 className="text-lg font-bold mb-1">Update Patient Telemetry Vitals</h3>
            <p className="text-xs text-slate-500 mb-4">Logged by {currentRole.replace('_', ' ')}</p>

            <form onSubmit={handleUpdateVitals} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Heart Rate (BPM)</label>
                <input 
                  type="number" 
                  value={heartRate} 
                  onChange={(e) => setHeartRate(Number(e.target.value))} 
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Systolic (mmHg)</label>
                  <input 
                    type="number" 
                    value={bpSystolic} 
                    onChange={(e) => setBpSystolic(Number(e.target.value))} 
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Diastolic (mmHg)</label>
                  <input 
                    type="number" 
                    value={bpDiastolic} 
                    onChange={(e) => setBpDiastolic(Number(e.target.value))} 
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Temperature (°C)</label>
                <input 
                  type="number" 
                  step="0.1" 
                  value={temp} 
                  onChange={(e) => setTemp(Number(e.target.value))} 
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsVitalsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingVitals}
                  className="flex-1 py-2.5 rounded-full bg-[#1a504c] text-white text-xs font-semibold hover:bg-[#256661] disabled:opacity-50 shadow-xs cursor-pointer transition"
                >
                  {isSavingVitals ? 'Saving...' : 'Save Telemetry'}
                </button>
              </div>
              {profileError && (
                <p className="text-xs text-rose-600 dark:text-rose-400 pt-1">{profileError}</p>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Edit Patient Record Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
            <h3 className="text-lg font-bold mb-1">Edit Patient Record</h3>
            <p className="text-xs text-slate-500 mb-4">Changes persist immediately to Supabase</p>

            <form onSubmit={handleSavePatientEdit} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Primary Diagnosis</label>
                <input
                  type="text"
                  value={editDiagnosis}
                  onChange={(e) => setEditDiagnosis(e.target.value)}
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Room / Ward</label>
                  <input
                    type="text"
                    value={editRoom}
                    onChange={(e) => setEditRoom(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as PatientStatus)}
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    <option value="admitted">Admitted</option>
                    <option value="critical">Critical</option>
                    <option value="outpatient">Outpatient</option>
                    <option value="discharged">Discharged</option>
                  </select>
                </div>
              </div>

              {profileError && (
                <p className="text-xs text-rose-600 dark:text-rose-400">{profileError}</p>
              )}

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-[#1a504c] text-white text-xs font-semibold hover:bg-[#256661] shadow-xs cursor-pointer transition"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
