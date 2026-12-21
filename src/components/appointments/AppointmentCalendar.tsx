import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Video, 
  MapPin, 
  Plus, 
  CheckCircle2, 
  Pill, 
  QrCode, 
  FileText, 
  Download, 
  Share2, 
  PenTool, 
  ChevronLeft, 
  ChevronRight,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { Appointment, Patient, UserRole } from '../../types';
import { MOCK_APPOINTMENTS, MOCK_PATIENTS } from '../../data/mockData';
import { sounds } from '../../utils/audio';

interface AppointmentCalendarProps {
  currentRole: UserRole;
  onStartVideoConsult: (patient: Patient) => void;
  isDarkMode: boolean;
}

export const AppointmentCalendar: React.FC<AppointmentCalendarProps> = ({
  currentRole,
  onStartVideoConsult,
  isDarkMode,
}) => {
  const [appointments, setAppointments] = useState<Appointment[]>(MOCK_APPOINTMENTS);
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week');
  const [isRxModalOpen, setIsRxModalOpen] = useState(false);
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [calendarToast, setCalendarToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setCalendarToast(msg);
    setTimeout(() => setCalendarToast(null), 3000);
  };

  // Digital Prescription Generator State
  const [rxPatientId, setRxPatientId] = useState(MOCK_PATIENTS[0].id);
  const [rxDrug, setRxDrug] = useState('Metoprolol Succinate ER');
  const [rxDosage, setRxDosage] = useState('50 mg');
  const [rxRoute, setRxRoute] = useState('Oral');
  const [rxDuration, setRxDuration] = useState('30 Days');
  const [rxRefills, setRxRefills] = useState('2');
  const [rxNotes, setRxNotes] = useState('Take 1 tablet every morning with breakfast. Monitor resting heart rate.');
  const [rxSigned, setRxSigned] = useState(false);

  const selectedPatient = MOCK_PATIENTS.find((p) => p.id === rxPatientId) || MOCK_PATIENTS[0];

  const handleGenerateRx = (e: React.FormEvent) => {
    e.preventDefault();
    setRxSigned(true);
    sounds.playBiometricSuccess();
    showToast('Prescription signed with PKI-2048 certificate.');
  };

  return (
    <div className="h-full flex flex-col space-y-4 overflow-y-auto pr-1 relative">
      
      {/* Toast Notification */}
      {calendarToast && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-[#1a504c] text-white px-4 py-2 rounded-full shadow-2xl border border-white/20 flex items-center gap-2 text-xs font-semibold animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-[#85d5cc]" />
          <span>{calendarToast}</span>
        </div>
      )}

      {/* Top Header */}
      <div className="bg-white dark:bg-[#0e1514] rounded-2xl p-4 shadow-xs border border-[#dbe5e3] dark:border-[#22302e] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-[#1a504c] dark:text-[#85d5cc]" />
              <span>Telemedicine & Clinical Appointment Calendar</span>
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#c4ebe6] text-[#00201e] dark:bg-[#1a504c]/40 dark:text-[#85d5cc]">
              Synced with Hospital EHR
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage virtual consults, ward rounds, and verified digital prescriptions
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Day / Week / Month Switcher */}
          <div className="flex items-center gap-1 bg-[#edf3f2] dark:bg-[#1a2524] p-1 rounded-full border border-[#dbe5e3] dark:border-[#2b3a38]">
            {(['day', 'week', 'month'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setViewMode(m)}
                className={`px-3 py-1 rounded-full text-xs font-semibold capitalize transition cursor-pointer ${
                  viewMode === m 
                    ? 'bg-[#1a504c] text-white shadow-xs' 
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {m} View
              </button>
            ))}
          </div>

          <button
            onClick={() => { setRxSigned(false); setIsRxModalOpen(true); }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            <Pill className="w-3.5 h-3.5" />
            <span>Digital Prescription</span>
          </button>
        </div>
      </div>

      {/* Week Day Schedule Header */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Week of October 5 - 11, 2026
            </h3>
            <span className="text-xs text-slate-400">Royal Melbourne Hospital Timezone (AEST)</span>
          </div>

          <div className="flex items-center gap-1">
            <button className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-white">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-white">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Days of Week Row */}
        <div className="grid grid-cols-7 gap-2 text-center text-xs pb-3 border-b border-slate-100 dark:border-slate-800">
          {[
            { day: 'Mon', date: '05', active: false },
            { day: 'Tue', date: '06', active: true },
            { day: 'Wed', date: '07', active: false },
            { day: 'Thu', date: '08', active: false },
            { day: 'Fri', date: '09', active: false },
            { day: 'Sat', date: '10', active: false },
            { day: 'Sun', date: '11', active: false },
          ].map((d, i) => (
            <div
              key={i}
              className={`p-2 rounded-xl transition ${
                d.active
                  ? 'bg-[#1a504c] text-white font-bold shadow-md shadow-[#1a504c]/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span className="text-[10px] uppercase block">{d.day}</span>
              <span className="text-base font-mono">{d.date}</span>
            </div>
          ))}
        </div>

        {/* Appointment Cards Timeline */}
        <div className="pt-4 space-y-3">
          {appointments.map((apt) => {
            const patient = MOCK_PATIENTS.find((p) => p.id === apt.patientId) || MOCK_PATIENTS[0];
            return (
              <div
                key={apt.id}
                className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <div className="p-3 rounded-2xl bg-[#c4ebe6] dark:bg-[#1a504c]/40 text-[#1a504c] dark:text-[#85d5cc] border border-[#1a504c]/20 text-center font-mono">
                    <span className="text-xs font-bold block">{apt.time}</span>
                    <span className="text-[10px] text-[#4a6360] dark:text-[#a0b0ae]">{apt.duration}</span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {apt.patientName}
                      </h4>
                      <span className="text-xs font-mono px-2 py-0.2 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                        {apt.patientMrn}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        apt.type === 'video' ? 'bg-[#c4ebe6] text-[#00201e] dark:bg-[#1a504c]/40 dark:text-[#85d5cc]' :
                        apt.type === 'emergency_review' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300' :
                        'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      }`}>
                        {apt.type.replace('_', ' ')}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 mt-0.5">
                      {apt.diagnosis} • Attending: <strong>{apt.doctorName}</strong>
                    </p>
                    <p className="text-[11px] text-slate-400 italic">
                      Notes: {apt.notes}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {apt.type === 'video' && (
                    <button
                      onClick={() => onStartVideoConsult(patient)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Join HD Video Room</span>
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setRxPatientId(patient.id);
                      setRxSigned(false);
                      setIsRxModalOpen(true);
                    }}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-purple-600 dark:text-purple-400"
                    title="Write Prescription"
                  >
                    <Pill className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Digital Prescription Generator Modal */}
      {isRxModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between mb-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Pill className="w-5 h-5 text-purple-600" />
                <h3 className="text-base font-bold">Official e-Prescription (HL7 FHIR Rx)</h3>
              </div>
              <button onClick={() => setIsRxModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            {!rxSigned ? (
              <form onSubmit={handleGenerateRx} className="space-y-3">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs flex justify-between">
                  <span>Patient: <strong>{selectedPatient.name}</strong> (MRN: {selectedPatient.mrn})</span>
                  <span>Age: {selectedPatient.age}y • Allergies: {selectedPatient.allergies.map(a => a.allergen).join(', ')}</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold">Select Pharmaceutical Drug</label>
                    <select
                      value={rxDrug}
                      onChange={(e) => setRxDrug(e.target.value)}
                      className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    >
                      <option value="Metoprolol Succinate ER">Metoprolol Succinate ER</option>
                      <option value="Lisinopril">Lisinopril</option>
                      <option value="Atorvastatin Calcium">Atorvastatin Calcium</option>
                      <option value="Amiodarone HCl">Amiodarone HCl</option>
                      <option value="Famotidine">Famotidine</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Dosage Strength</label>
                    <input
                      type="text"
                      value={rxDosage}
                      onChange={(e) => setRxDosage(e.target.value)}
                      className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-semibold">Route</label>
                    <input
                      type="text"
                      value={rxRoute}
                      onChange={(e) => setRxRoute(e.target.value)}
                      className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Duration</label>
                    <input
                      type="text"
                      value={rxDuration}
                      onChange={(e) => setRxDuration(e.target.value)}
                      className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Authorized Refills</label>
                    <input
                      type="text"
                      value={rxRefills}
                      onChange={(e) => setRxRefills(e.target.value)}
                      className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold">Pharmacist Sig & Patient Instructions</label>
                  <textarea
                    rows={2}
                    value={rxNotes}
                    onChange={(e) => setRxNotes(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs shadow-md shadow-purple-500/25 transition cursor-pointer"
                >
                  Apply Digital Cryptographic Signature & Generate QR
                </button>
              </form>
            ) : (
              /* Verified Signed Prescription Certificate View */
              <div className="space-y-4">
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border-2 border-emerald-500/40 text-xs space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
                    <div>
                      <span className="font-extrabold text-sm block">Royal Melbourne Hospital Health Alliance</span>
                      <span className="text-[10px] text-slate-500">DEA / Provider License: AUS-VIC-MED-99210</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      Verified & Active
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-400 block">Patient Name:</span>
                      <strong>{selectedPatient.name} (MRN: {selectedPatient.mrn})</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Prescribing Physician:</span>
                      <strong>Dr. Louisa Callaghan, MD</strong>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <span className="text-sm font-bold text-purple-600 dark:text-purple-400 block">
                      Rx: {rxDrug} {rxDosage}
                    </span>
                    <span className="text-xs text-slate-700 dark:text-slate-300 block mt-0.5">
                      Sig: {rxNotes}
                    </span>
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      Duration: {rxDuration} • Refills: {rxRefills} • Route: {rxRoute}
                    </span>
                  </div>

                  {/* QR Code and Digital Signature Simulator */}
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 bg-white p-1 rounded-lg border border-slate-300 flex items-center justify-center">
                        <QrCode className="w-12 h-12 text-slate-900" />
                      </div>
                      <div>
                        <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 block">
                          DIGITALLY SIGNED (PKI-2048)
                        </span>
                        <span className="text-[9px] font-mono text-slate-400">
                          Hash: 0x7fa9c12b...448e
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => { 
                        sounds.playBiometricSuccess(); 
                        showToast('Prescription PDF compiled with cryptographic seal.'); 
                      }}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white text-xs font-semibold cursor-pointer shadow-xs transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export PDF</span>
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => setIsRxModalOpen(false)}
                  className="w-full py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Close & Transmit to Hospital Pharmacy
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
};
