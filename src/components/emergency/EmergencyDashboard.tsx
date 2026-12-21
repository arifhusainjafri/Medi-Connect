import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  AlertTriangle, 
  Activity, 
  Heart, 
  Radio, 
  Users, 
  Clock, 
  PhoneCall, 
  Video, 
  Share2, 
  CheckCircle2, 
  Flame,
  Zap
} from 'lucide-react';
import { EmergencyCase, Patient, UserRole } from '../../types';
import { MOCK_EMERGENCY_CASES, MOCK_PATIENTS } from '../../data/mockData';
import { sounds } from '../../utils/audio';

interface EmergencyDashboardProps {
  currentRole: UserRole;
  onSelectPatient: (patient: Patient) => void;
  onStartVideoConsult: (patient: Patient) => void;
  isDarkMode: boolean;
}

export const EmergencyDashboard: React.FC<EmergencyDashboardProps> = ({
  currentRole,
  onSelectPatient,
  onStartVideoConsult,
  isDarkMode,
}) => {
  const [emergencyCases, setEmergencyCases] = useState<EmergencyCase[]>(MOCK_EMERGENCY_CASES);
  const [activeCodeBlue, setActiveCodeBlue] = useState(false);

  const handleBroadcastCode = () => {
    setActiveCodeBlue(true);
    sounds.playAlertBeep();
    setTimeout(() => {
      sounds.playAlertBeep();
    }, 400);
  };

  return (
    <div className="h-full flex flex-col space-y-4 overflow-y-auto pr-1">
      
      {/* Top Emergency STAT Header */}
      <div className="bg-gradient-to-r from-rose-600 via-red-600 to-amber-600 rounded-3xl p-6 text-white shadow-xl shadow-rose-600/20 relative overflow-hidden">
        
        {/* ECG live stroke background */}
        <div className="absolute right-0 top-0 bottom-0 w-80 opacity-20 pointer-events-none flex items-center justify-center">
          <svg className="w-full h-full text-white" viewBox="0 0 300 80" fill="none">
            <path d="M0 40 H70 L80 10 L90 70 L100 20 L110 50 L120 40 H300" stroke="currentColor" strokeWidth="4" />
          </svg>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 animate-pulse">
              <ShieldAlert className="w-8 h-8 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-extrabold tracking-widest px-2.5 py-0.5 rounded-full bg-white/20 text-white">
                  Hospital Emergency & Trauma Level 1
                </span>
                <span className="text-xs font-mono text-rose-100 flex items-center gap-1">
                  <Radio className="w-3.5 h-3.5 text-white animate-ping" />
                  Live Code Ticker
                </span>
              </div>
              <h1 className="text-2xl font-black tracking-tight mt-1">
                Emergency Response Operations
              </h1>
              <p className="text-xs text-rose-100 font-medium mt-0.5">
                Real-time resuscitation telemetry, rapid bedside response, and inter-hospital trauma transfers
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleBroadcastCode}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-rose-700 hover:bg-rose-50 font-black text-xs shadow-lg transition cursor-pointer"
            >
              <Zap className="w-4 h-4 fill-current animate-bounce text-rose-600" />
              <span>Broadcast Emergency Code</span>
            </button>
          </div>
        </div>
      </div>

      {/* Code Blue Banner if active */}
      {activeCodeBlue && (
        <div className="p-4 rounded-2xl bg-rose-600 text-white flex items-center justify-between shadow-lg animate-pulse">
          <div className="flex items-center gap-3">
            <Flame className="w-6 h-6 fill-current" />
            <div>
              <h3 className="text-sm font-extrabold uppercase tracking-wide">
                CODE BLUE ACTIVATED: CVICU BED 3 (Elena Gomez - AHBP014)
              </h3>
              <p className="text-xs text-rose-100">
                Crash cart dispatched. Resuscitation team en route. Telemetry telemetry streaming to all consultant iPads.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveCodeBlue(false)}
            className="px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold"
          >
            Acknowledge & Clear Alert
          </button>
        </div>
      )}

      {/* Active Emergency Patients Feed */}
      <div className="space-y-4 pb-8">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <Activity className="w-4 h-4 text-rose-500" />
            <span>Active High-Acuity Emergency Cases</span>
          </h3>
          <span className="text-xs font-mono text-slate-400">Average Response Time: 1m 42s</span>
        </div>

        {emergencyCases.map((c) => {
          const matchedPatient = MOCK_PATIENTS.find((p) => p.id === c.patientId) || MOCK_PATIENTS[1];
          return (
            <div
              key={c.id}
              className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-xs border-2 border-rose-500/30 dark:border-rose-900/60 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-extrabold uppercase bg-rose-600 text-white shadow-xs">
                    {c.codeType}
                  </span>
                  <span className="text-xs font-bold text-rose-600 dark:text-rose-400 font-mono">
                    {c.severity}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    Room: <strong>{c.room}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono text-slate-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-rose-500" />
                    <span>Elapsed: {c.elapsedTime}</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-blue-500" />
                    <span>{c.respondersCount} Clinicians at Bedside</span>
                  </span>
                </div>
              </div>

              {/* Patient Details & Live Telemetry Strip */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-5">
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    {c.patientName} ({c.age} yrs)
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Chief Complaint: <strong className="text-rose-600 dark:text-rose-400">{c.chiefComplaint}</strong>
                  </p>
                </div>

                {/* Animated ECG Waveform */}
                <div className="md:col-span-7 bg-black rounded-xl p-3 border border-slate-800 flex items-center justify-between gap-4">
                  <div className="flex-1 h-12 overflow-hidden relative">
                    <svg className="w-full h-full text-rose-500" viewBox="0 0 300 40" fill="none">
                      <path 
                        d="M0 20 H60 L68 5 L76 35 L84 10 L92 25 L100 20 H180 L188 5 L196 35 L204 10 L212 25 L220 20 H300" 
                        stroke="currentColor" 
                        strokeWidth="2" 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                      />
                    </svg>
                  </div>

                  <div className="flex items-center gap-3 text-xs font-mono shrink-0">
                    <div className="text-center">
                      <span className="text-[10px] text-slate-400 block">HR</span>
                      <span className="text-base font-bold text-rose-500">{c.heartRate}</span>
                    </div>
                    <div className="text-center">
                      <span className="text-[10px] text-slate-400 block">SpO2</span>
                      <span className="text-base font-bold text-sky-400">{c.spo2}%</span>
                    </div>
                    <div className="text-center">
                      <span className="text-[10px] text-slate-400 block">NIBP</span>
                      <span className="text-base font-bold text-amber-400">{c.bloodPressure}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Emergency Actions Bar */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-slate-400 font-medium">
                  Protocol: ACLS Cardiac Arrest & Tachyarrhythmia Guidelines active
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onStartVideoConsult(matchedPatient)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Join Emergency Telehealth Feed</span>
                  </button>

                  <button
                    onClick={() => onSelectPatient(matchedPatient)}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Open Full EHR Chart
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
