import React, { useEffect, useState } from 'react';
import {
  ShieldAlert,
  Activity,
  Radio,
  Users,
  Clock,
  Video,
  Zap,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import { EmergencyCase, Patient, UserRole } from '../../types';
import { useDatabase } from '../../context/DataContext';
import { sounds } from '../../utils/audio';

interface EmergencyDashboardProps {
  currentRole: UserRole;
  onSelectPatient: (patient: Patient) => void;
  onStartVideoConsult: (patient: Patient) => void;
  isDarkMode: boolean;
}

export const EmergencyDashboard: React.FC<EmergencyDashboardProps> = ({
  onSelectPatient,
  onStartVideoConsult,
}) => {
  const {
    patients,
    emergencyCases,
    addEmergencyCase,
    setEmergencyCaseStatus,
    removeEmergencyCase,
    isConfigured,
    isLoading,
  } = useDatabase();

  const [isBroadcastOpen, setIsBroadcastOpen] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id || '');
  const [codeType, setCodeType] = useState<EmergencyCase['codeType']>('Code Blue');
  const [severity, setSeverity] = useState<EmergencyCase['severity']>('Critical Tier 1');
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedPatientId && patients[0]?.id) {
      setSelectedPatientId(patients[0].id);
    }
  }, [patients, selectedPatientId]);

  const activeBannerCase = emergencyCases.find((c) => c.status === 'active') || null;

  const handleBroadcastSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find((p) => p.id === selectedPatientId) || patients[0];
    if (!patient) {
      setErrorMsg('Admit a patient before broadcasting an emergency code.');
      return;
    }

    setErrorMsg(null);
    try {
      await addEmergencyCase({
        patientId: patient.id,
        patientName: patient.name,
        age: patient.age,
        room: patient.room,
        codeType,
        severity,
        heartRate: patient.vitals.heartRate,
        spo2: patient.vitals.spo2,
        bloodPressure: `${patient.vitals.bpSystolic}/${patient.vitals.bpDiastolic}`,
        chiefComplaint: chiefComplaint.trim() || patient.diagnosis,
        elapsedTime: '0m 05s',
        respondersCount: 1,
        status: 'active',
      });
      setChiefComplaint('');
      setIsBroadcastOpen(false);
      sounds.playAlertBeep();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to create emergency alert.');
    }
  };

  return (
    <div className="h-full flex flex-col space-y-4 overflow-y-auto pr-1">
      {/* Top Emergency Header */}
      <div className="bg-gradient-to-r from-rose-600 via-red-600 to-amber-600 rounded-3xl p-6 text-white shadow-xl shadow-rose-600/20 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-80 opacity-20 pointer-events-none flex items-center justify-center">
          <svg className="w-full h-full text-white" viewBox="0 0 300 80" fill="none">
            <path d="M0 40 H70 L80 10 L90 70 L100 20 L110 50 L120 40 H300" stroke="currentColor" strokeWidth="4" />
          </svg>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
              <ShieldAlert className="w-8 h-8 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-extrabold tracking-widest px-2.5 py-0.5 rounded-full bg-white/20 text-white">
                  Hospital Emergency & Trauma Level 1
                </span>
                <span className="text-xs font-mono text-rose-100 flex items-center gap-1">
                  <Radio className="w-3.5 h-3.5 text-white animate-ping" />
                  Live Supabase Feed
                </span>
              </div>
              <h1 className="text-2xl font-black tracking-tight mt-1">
                Emergency Response Operations
              </h1>
              <p className="text-xs text-rose-100 font-medium mt-0.5">
                Real-time resuscitation telemetry and rapid response tracking
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setErrorMsg(null);
              setIsBroadcastOpen(true);
            }}
            disabled={!isConfigured || patients.length === 0}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-rose-700 hover:bg-rose-50 disabled:opacity-60 font-black text-xs shadow-lg transition cursor-pointer"
          >
            <Zap className="w-4 h-4 fill-current text-rose-600" />
            <span>Broadcast Emergency Code</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
          {errorMsg}
        </div>
      )}

      {/* Active Code Banner */}
      {activeBannerCase && (
        <div className="p-4 rounded-2xl bg-rose-600 text-white flex flex-wrap items-center justify-between gap-3 shadow-lg">
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-wide">
              {activeBannerCase.codeType}: {activeBannerCase.room} ({activeBannerCase.patientName})
            </h3>
            <p className="text-xs text-rose-100">
              {activeBannerCase.chiefComplaint} • HR {activeBannerCase.heartRate} • SpO2 {activeBannerCase.spo2}%
            </p>
          </div>
          <button
            onClick={() =>
              setEmergencyCaseStatus(activeBannerCase.id, 'stabilized').catch((e) =>
                setErrorMsg(e.message)
              )
            }
            className="px-3.5 py-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-bold cursor-pointer"
          >
            Mark Stabilized
          </button>
        </div>
      )}

      {/* Emergency Cases Feed */}
      <div className="space-y-4 pb-8">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <Activity className="w-4 h-4 text-rose-500" />
            <span>Emergency Cases ({emergencyCases.length})</span>
          </h3>
        </div>

        {emergencyCases.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400">
            <ShieldAlert className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm font-semibold">
              {isLoading ? 'Loading emergency alerts...' : 'No emergency cases logged'}
            </p>
          </div>
        ) : (
          emergencyCases.map((c) => {
            const matchedPatient = patients.find((p) => p.id === c.patientId);
            return (
              <div
                key={c.id}
                className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-xs border-2 border-rose-500/30 dark:border-rose-900/60 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-extrabold uppercase bg-rose-600 text-white shadow-xs">
                      {c.codeType}
                    </span>
                    <span className="text-xs font-bold text-rose-600 dark:text-rose-400 font-mono">
                      {c.severity}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {c.status}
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
                      <span>{c.respondersCount} Responder(s)</span>
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  <div className="md:col-span-5">
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">
                      {c.patientName} ({c.age} yrs)
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      Chief Complaint: <strong className="text-rose-600 dark:text-rose-400">{c.chiefComplaint}</strong>
                    </p>
                  </div>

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

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {c.status !== 'stabilized' && (
                      <button
                        onClick={() =>
                          setEmergencyCaseStatus(c.id, 'stabilized').catch((e) =>
                            setErrorMsg(e.message)
                          )
                        }
                        className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Stabilize</span>
                      </button>
                    )}
                    {c.status !== 'escalated' && (
                      <button
                        onClick={() =>
                          setEmergencyCaseStatus(c.id, 'escalated').catch((e) =>
                            setErrorMsg(e.message)
                          )
                        }
                        className="px-3 py-1.5 rounded-full border border-amber-400 text-amber-700 dark:text-amber-300 text-xs font-semibold cursor-pointer"
                      >
                        Escalate
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {matchedPatient && (
                      <>
                        <button
                          onClick={() => onStartVideoConsult(matchedPatient)}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Join Feed</span>
                        </button>
                        <button
                          onClick={() => onSelectPatient(matchedPatient)}
                          className="px-3.5 py-2 rounded-full border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          Open EHR Chart
                        </button>
                      </>
                    )}
                    <button
                      onClick={() =>
                        removeEmergencyCase(c.id).catch((e) => setErrorMsg(e.message))
                      }
                      className="p-2 rounded-full text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      title="Delete Emergency Record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Broadcast Emergency Modal */}
      {isBroadcastOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
            <h3 className="text-lg font-bold mb-1">Broadcast Emergency Code</h3>
            <p className="text-xs text-slate-500 mb-4">Logs an active STAT alert in Supabase</p>

            <form onSubmit={handleBroadcastSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-semibold">Patient</label>
                <select
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.room})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold">Code Type</label>
                  <select
                    value={codeType}
                    onChange={(e) => setCodeType(e.target.value as EmergencyCase['codeType'])}
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    <option value="Code Blue">Code Blue</option>
                    <option value="Trauma Alert">Trauma Alert</option>
                    <option value="Telemetry Critical">Telemetry Critical</option>
                    <option value="Stroke Code">Stroke Code</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold">Severity</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as EmergencyCase['severity'])}
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    <option value="Critical Tier 1">Critical Tier 1</option>
                    <option value="Critical Tier 2">Critical Tier 2</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold">Chief Complaint / Event</label>
                <input
                  type="text"
                  required
                  value={chiefComplaint}
                  onChange={(e) => setChiefComplaint(e.target.value)}
                  placeholder="e.g. Sustained ventricular tachycardia"
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsBroadcastOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Broadcast STAT Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
