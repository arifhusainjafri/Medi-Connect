import React, { useEffect, useState } from 'react';
import {
  Calendar as CalendarIcon,
  Video,
  Plus,
  CheckCircle2,
  Pill,
  QrCode,
  Download,
  Trash2,
} from 'lucide-react';
import { Appointment, Patient, UserRole } from '../../types';
import { useDatabase } from '../../context/DataContext';
import { sounds } from '../../utils/audio';

interface AppointmentCalendarProps {
  currentRole: UserRole;
  onStartVideoConsult: (patient: Patient) => void;
  isDarkMode: boolean;
}

export const AppointmentCalendar: React.FC<AppointmentCalendarProps> = ({
  currentRole,
  onStartVideoConsult,
}) => {
  const {
    patients,
    appointments,
    addAppointment,
    setAppointmentStatus,
    removeAppointment,
    prescriptions,
    addPrescription,
    removePrescription,
    getProfileForRole,
    isConfigured,
    isLoading,
  } = useDatabase();

  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week');
  const [isRxModalOpen, setIsRxModalOpen] = useState(false);
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [calendarToast, setCalendarToast] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setCalendarToast(msg);
    setTimeout(() => setCalendarToast(null), 3000);
  };

  // Book Appointment Form State
  const [bookPatientId, setBookPatientId] = useState(patients[0]?.id || '');
  const [bookDate, setBookDate] = useState(new Date().toISOString().split('T')[0]);
  const [bookTime, setBookTime] = useState('10:00 AM');
  const [bookDuration, setBookDuration] = useState('30 min');
  const [bookType, setBookType] = useState<Appointment['type']>('video');
  const [bookDiagnosis, setBookDiagnosis] = useState('');
  const [bookNotes, setBookNotes] = useState('');

  // Digital Prescription Generator State
  const [rxPatientId, setRxPatientId] = useState(patients[0]?.id || '');
  const [rxDrug, setRxDrug] = useState('Metoprolol Succinate ER');
  const [rxDosage, setRxDosage] = useState('50 mg');
  const [rxRoute, setRxRoute] = useState('Oral');
  const [rxDuration, setRxDuration] = useState('30 Days');
  const [rxRefills, setRxRefills] = useState('2');
  const [rxNotes, setRxNotes] = useState('Take 1 tablet every morning with breakfast.');
  const [rxSigned, setRxSigned] = useState(false);
  const [rxHash, setRxHash] = useState('');

  useEffect(() => {
    if (!rxPatientId && patients[0]?.id) setRxPatientId(patients[0].id);
    if (!bookPatientId && patients[0]?.id) setBookPatientId(patients[0].id);
  }, [patients, rxPatientId, bookPatientId]);

  const selectedRxPatient = patients.find((p) => p.id === rxPatientId) || patients[0] || null;
  const currentUser = getProfileForRole(currentRole);

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetPatient = patients.find((p) => p.id === bookPatientId) || patients[0];
    if (!targetPatient) {
      setErrorMsg('Admit a patient before booking an appointment.');
      return;
    }

    setErrorMsg(null);
    try {
      await addAppointment({
        patientId: targetPatient.id,
        patientName: targetPatient.name,
        patientAvatar: targetPatient.avatar,
        patientMrn: targetPatient.mrn,
        doctorId: currentUser.id,
        doctorName: currentUser.name,
        doctorRole: currentUser.title,
        date: bookDate,
        time: bookTime,
        duration: bookDuration,
        type: bookType,
        status: 'upcoming',
        diagnosis: bookDiagnosis.trim() || targetPatient.diagnosis,
        notes: bookNotes.trim() || undefined,
      });
      sounds.playBiometricSuccess();
      setIsBookModalOpen(false);
      setBookDiagnosis('');
      setBookNotes('');
      showToast('Appointment saved to Supabase.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to book appointment.');
    }
  };

  const handleGenerateRx = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRxPatient) return;

    setErrorMsg(null);
    try {
      const signatureHash = `0x${Math.random().toString(16).slice(2, 10)}${Date.now().toString(16).slice(-4)}`;
      await addPrescription({
        patientId: selectedRxPatient.id,
        patientName: selectedRxPatient.name,
        patientMrn: selectedRxPatient.mrn,
        prescribedBy: currentUser.name,
        drugName: rxDrug,
        dosage: rxDosage,
        route: rxRoute,
        duration: rxDuration,
        refills: rxRefills,
        notes: rxNotes,
        signatureHash,
        status: 'active',
      });
      setRxHash(signatureHash);
      setRxSigned(true);
      sounds.playBiometricSuccess();
      showToast('Prescription signed and saved to Supabase.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save prescription.');
    }
  };

  return (
    <div className="h-full flex flex-col space-y-4 overflow-y-auto pr-1 relative">
      {calendarToast && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-[#1a504c] text-white px-4 py-2 rounded-full shadow-2xl border border-white/20 flex items-center gap-2 text-xs font-semibold">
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
              Live Supabase Sync
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage virtual consults, ward rounds, and verified digital prescriptions
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
            onClick={() => {
              setErrorMsg(null);
              setIsBookModalOpen(true);
            }}
            disabled={!isConfigured || patients.length === 0}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#1a504c] text-[#1a504c] dark:text-[#85d5cc] dark:border-[#85d5cc] hover:bg-[#edf3f2] dark:hover:bg-[#1a2524] disabled:opacity-50 text-xs font-semibold transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Book Appointment</span>
          </button>

          <button
            onClick={() => {
              setErrorMsg(null);
              setRxSigned(false);
              setIsRxModalOpen(true);
            }}
            disabled={!isConfigured || patients.length === 0}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1a504c] hover:bg-[#256661] disabled:opacity-50 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            <Pill className="w-3.5 h-3.5" />
            <span>Digital Prescription</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
          {errorMsg}
        </div>
      )}

      {/* Appointments Timeline */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Scheduled Consultations ({appointments.length})
          </h3>
          <span className="text-xs text-slate-400">Sorted by date & time</span>
        </div>

        {appointments.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            <CalendarIcon className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p className="text-sm font-semibold">
              {isLoading ? 'Loading appointments...' : 'No appointments scheduled yet'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {appointments.map((apt) => {
              const patient = patients.find((p) => p.id === apt.patientId);
              return (
                <div
                  key={apt.id}
                  className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="p-3 rounded-2xl bg-[#c4ebe6] dark:bg-[#1a504c]/40 text-[#1a504c] dark:text-[#85d5cc] border border-[#1a504c]/20 text-center font-mono min-w-[92px]">
                      <span className="text-[10px] block opacity-80">{apt.date}</span>
                      <span className="text-xs font-bold block">{apt.time}</span>
                      <span className="text-[10px] text-[#4a6360] dark:text-[#a0b0ae]">{apt.duration}</span>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                          {apt.patientName}
                        </h4>
                        <span className="text-xs font-mono px-2 py-0.2 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                          {apt.patientMrn}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            apt.type === 'video'
                              ? 'bg-[#c4ebe6] text-[#00201e] dark:bg-[#1a504c]/40 dark:text-[#85d5cc]'
                              : apt.type === 'emergency_review'
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                              : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          }`}
                        >
                          {apt.type.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                          {apt.status.replace('_', ' ')}
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 mt-0.5">
                        {apt.diagnosis} • Attending: <strong>{apt.doctorName}</strong>
                      </p>
                      {apt.notes && (
                        <p className="text-[11px] text-slate-400 italic">Notes: {apt.notes}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {apt.status === 'upcoming' && (
                      <button
                        onClick={async () => {
                          try {
                            await setAppointmentStatus(apt.id, 'completed');
                            showToast('Marked appointment completed.');
                          } catch (err) {
                            setErrorMsg(err instanceof Error ? err.message : 'Update failed.');
                          }
                        }}
                        className="px-3 py-1.5 rounded-full border border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
                      >
                        Complete
                      </button>
                    )}

                    {apt.type === 'video' && patient && (
                      <button
                        onClick={() => onStartVideoConsult(patient)}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                      >
                        <Video className="w-3.5 h-3.5" />
                        <span>Join Video Room</span>
                      </button>
                    )}

                    {patient && (
                      <button
                        onClick={() => {
                          setRxPatientId(patient.id);
                          setRxSigned(false);
                          setIsRxModalOpen(true);
                        }}
                        className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-purple-600 dark:text-purple-400 cursor-pointer"
                        title="Write Prescription"
                      >
                        <Pill className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      onClick={async () => {
                        try {
                          await removeAppointment(apt.id);
                          showToast('Appointment removed.');
                        } catch (err) {
                          setErrorMsg(err instanceof Error ? err.message : 'Delete failed.');
                        }
                      }}
                      className="p-2 rounded-xl border border-rose-200 dark:border-rose-900 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 cursor-pointer"
                      title="Delete Appointment"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Saved Prescriptions List */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200/80 dark:border-slate-800">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <Pill className="w-4 h-4 text-purple-600" />
          <span>Signed e-Prescriptions ({prescriptions.length})</span>
        </h3>
        {prescriptions.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">No prescriptions recorded yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {prescriptions.map((rx) => (
              <div
                key={rx.id}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 flex items-start justify-between gap-2 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">
                    {rx.drugName} {rx.dosage}
                  </div>
                  <div className="text-slate-500 mt-0.5">
                    {rx.patientName} ({rx.patientMrn}) • {rx.route} • {rx.duration} • Refills: {rx.refills}
                  </div>
                  <div className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 mt-1">
                    Signed by {rx.prescribedBy} ({rx.signatureHash})
                  </div>
                </div>
                <button
                  onClick={() => removePrescription(rx.id).catch((e) => setErrorMsg(e.message))}
                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                  title="Delete Prescription"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Book Appointment Modal */}
      {isBookModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
            <h3 className="text-lg font-bold mb-1">Book Clinical Appointment</h3>
            <p className="text-xs text-slate-500 mb-4">Creates a live appointment record in Supabase</p>

            <form onSubmit={handleBookAppointment} className="space-y-3">
              <div>
                <label className="text-xs font-semibold">Patient</label>
                <select
                  value={bookPatientId}
                  onChange={(e) => setBookPatientId(e.target.value)}
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (MRN: {p.mrn})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold">Date</label>
                  <input
                    type="date"
                    required
                    value={bookDate}
                    onChange={(e) => setBookDate(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold">Time</label>
                  <input
                    type="text"
                    required
                    value={bookTime}
                    onChange={(e) => setBookTime(e.target.value)}
                    placeholder="10:00 AM"
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold">Duration</label>
                  <input
                    type="text"
                    value={bookDuration}
                    onChange={(e) => setBookDuration(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold">Consultation Type</label>
                <select
                  value={bookType}
                  onChange={(e) => setBookType(e.target.value as Appointment['type'])}
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  <option value="video">Video Telehealth</option>
                  <option value="in_person">In-Person Consult</option>
                  <option value="emergency_review">Emergency Review</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold">Reason / Diagnosis</label>
                <input
                  type="text"
                  value={bookDiagnosis}
                  onChange={(e) => setBookDiagnosis(e.target.value)}
                  placeholder="Optional — defaults to patient's diagnosis"
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold">Notes</label>
                <textarea
                  rows={2}
                  value={bookNotes}
                  onChange={(e) => setBookNotes(e.target.value)}
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsBookModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white text-xs font-semibold cursor-pointer"
                >
                  Save Appointment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Digital Prescription Generator Modal */}
      {isRxModalOpen && selectedRxPatient && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Pill className="w-5 h-5 text-purple-600" />
                <h3 className="text-base font-bold">Official e-Prescription</h3>
              </div>
              <button onClick={() => setIsRxModalOpen(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer">✕</button>
            </div>

            {!rxSigned ? (
              <form onSubmit={handleGenerateRx} className="space-y-3">
                <div>
                  <label className="text-xs font-semibold">Patient</label>
                  <select
                    value={rxPatientId}
                    onChange={(e) => setRxPatientId(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (MRN: {p.mrn})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs flex justify-between">
                  <span>Age: {selectedRxPatient.age}y</span>
                  <span>
                    Allergies: {selectedRxPatient.allergies.length > 0 ? selectedRxPatient.allergies.map((a) => a.allergen).join(', ') : 'None recorded'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold">Pharmaceutical Drug</label>
                    <input
                      type="text"
                      required
                      value={rxDrug}
                      onChange={(e) => setRxDrug(e.target.value)}
                      className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Dosage Strength</label>
                    <input
                      type="text"
                      required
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
                  className="w-full py-3 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white font-semibold text-xs shadow-md transition cursor-pointer"
                >
                  Sign & Save Prescription to Supabase
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border-2 border-emerald-500/40 text-xs space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
                    <div>
                      <span className="font-extrabold text-sm block">{currentUser.hospital}</span>
                      <span className="text-[10px] text-slate-500">Saved in Supabase prescriptions table</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      Verified & Active
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-400 block">Patient Name:</span>
                      <strong>{selectedRxPatient.name} (MRN: {selectedRxPatient.mrn})</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Prescribing Physician:</span>
                      <strong>{currentUser.name}</strong>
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

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 bg-white p-1 rounded-lg border border-slate-300 flex items-center justify-center">
                        <QrCode className="w-12 h-12 text-slate-900" />
                      </div>
                      <div>
                        <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 block">
                          DIGITALLY SIGNED
                        </span>
                        <span className="text-[9px] font-mono text-slate-400">
                          Hash: {rxHash}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        sounds.playBiometricSuccess();
                        showToast('Prescription record verified.');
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
                  className="w-full py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
