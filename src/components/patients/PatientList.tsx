import React, { useState } from 'react';
import {
  Search,
  ArrowUpDown,
  Plus,
  ChevronRight,
  Heart,
  Video,
  UserCheck,
  Share2,
  Trash2,
} from 'lucide-react';
import { Patient, PatientStatus, UserRole } from '../../types';
import { useDatabase } from '../../context/DataContext';
import {
  DEFAULT_BODY_STATS,
  DEFAULT_PATIENT_VITALS,
  DEFAULT_SLEEP_ANALYTICS,
} from '../../services/database';
import { sounds } from '../../utils/audio';
import { Avatar } from '../common/Avatar';

interface PatientListProps {
  currentRole: UserRole;
  onSelectPatient: (patient: Patient) => void;
  onStartVideoConsult: (patient: Patient) => void;
  onOpenReferral: (patient: Patient) => void;
  isDarkMode: boolean;
}

export const PatientList: React.FC<PatientListProps> = ({
  currentRole,
  onSelectPatient,
  onStartVideoConsult,
  onOpenReferral,
}) => {
  const { patients, addPatient, removePatient, getProfileForRole, isConfigured, isLoading } =
    useDatabase();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PatientStatus>('all');
  const [sortBy, setSortBy] = useState<'severity' | 'name' | 'date'>('severity');
  const [isAddPatientModalOpen, setIsAddPatientModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // New patient state
  const [newName, setNewName] = useState('');
  const [newMrn, setNewMrn] = useState('');
  const [newDiagnosis, setNewDiagnosis] = useState('');
  const [newAge, setNewAge] = useState(45);
  const [newGender, setNewGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [newBloodGroup, setNewBloodGroup] = useState('O+');
  const [newRoom, setNewRoom] = useState('Ward 4B');
  const [newPhone, setNewPhone] = useState('');
  const [newStatus, setNewStatus] = useState<PatientStatus>('admitted');

  const filteredPatients = patients
    .filter((p) => {
      const q = search.toLowerCase();
      const matchesSearch =
        p.name.toLowerCase().includes(q) ||
        p.mrn.toLowerCase().includes(q) ||
        p.diagnosis.toLowerCase().includes(q) ||
        p.primaryDoctor.toLowerCase().includes(q) ||
        p.phone.includes(search);

      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'severity') {
        const order = { critical: 0, admitted: 1, outpatient: 2, discharged: 3 };
        return order[a.status] - order[b.status];
      }
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      }
      return new Date(b.admissionDate).getTime() - new Date(a.admissionDate).getTime();
    });

  const resetForm = () => {
    setNewName('');
    setNewMrn('');
    setNewDiagnosis('');
    setNewAge(45);
    setNewGender('Male');
    setNewBloodGroup('O+');
    setNewRoom('Ward 4B');
    setNewPhone('');
    setNewStatus('admitted');
    setFormError(null);
  };

  const handleAddNewPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newMrn.trim()) {
      setFormError('Patient name and MRN are required.');
      return;
    }

    setIsSubmitting(true);
    setFormError(null);
    try {
      const profile = getProfileForRole(currentRole);
      const diagnosis = newDiagnosis.trim() || 'Evaluation in progress';
      const created = await addPatient({
        mrn: newMrn.trim().toUpperCase(),
        name: newName.trim(),
        age: Math.max(0, Number(newAge) || 0),
        gender: newGender,
        bloodGroup: newBloodGroup.trim() || 'Unknown',
        dob: '',
        phone: newPhone.trim(),
        email: '',
        hospital: profile.hospital || 'Royal Melbourne Hospital',
        room: newRoom.trim() || 'TBD',
        status: newStatus,
        primaryDoctor: profile.name,
        primaryDoctorTitle: profile.title,
        primaryDoctorHospital: profile.hospital,
        primaryDoctorPhone: profile.phone,
        avatar: '',
        diagnosis,
        admissionDate: new Date().toISOString().split('T')[0],
        vitals: { ...DEFAULT_PATIENT_VITALS },
        vitalsHistory: [],
        sleepAnalytics: { ...DEFAULT_SLEEP_ANALYTICS },
        bodyStats: {
          ...DEFAULT_BODY_STATS,
          descriptions: { ...DEFAULT_BODY_STATS.descriptions },
        },
        allergies: [],
        currentMedications: [],
        diagnoses: [diagnosis],
        surgeries: [],
        medicalHistory: [],
        familyHistory: [],
        notes: [],
        treatmentPlans: [],
        careTeam: [],
        followUpTimeline: [],
      });

      sounds.playBiometricSuccess();
      setIsAddPatientModalOpen(false);
      resetForm();
      onSelectPatient(created);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to admit patient.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePatient = async (id: string) => {
    try {
      await removePatient(id);
      setConfirmDeleteId(null);
      sounds.playBiometricSuccess();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to delete patient.');
    }
  };

  return (
    <div className="h-full flex flex-col space-y-4 overflow-y-auto pr-1">
      {/* Top Search & Filter Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[260px]">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Patient Name, MRN, Phone, Diagnosis, Doctor..."
            className="w-full pl-10 pr-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#1a504c]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto py-1">
          {(['all', 'critical', 'admitted', 'outpatient', 'discharged'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize whitespace-nowrap transition cursor-pointer ${
                statusFilter === status
                  ? 'bg-[#1a504c] text-white shadow-xs'
                  : 'bg-[#edf3f2] dark:bg-[#1a2524] text-[#4a6360] dark:text-[#a0b0ae] hover:bg-[#dbe5e3]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-[#edf3f2] dark:bg-[#1a2524] px-3 py-1.5 rounded-full text-xs border border-[#dbe5e3] dark:border-[#2b3a38]">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#4a6360]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="bg-transparent text-xs font-semibold text-[#191c1b] dark:text-[#e0e3e2] outline-none cursor-pointer"
            >
              <option value="severity">Sort by Severity</option>
              <option value="name">Sort by Name</option>
              <option value="date">Sort by Admission</option>
            </select>
          </div>

          <button
            onClick={() => {
              resetForm();
              setIsAddPatientModalOpen(true);
            }}
            disabled={!isConfigured}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1a504c] hover:bg-[#256661] disabled:opacity-50 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Admit Patient</span>
          </button>
        </div>
      </div>

      {/* Patient Cards List */}
      <div className="space-y-3 pb-8">
        {filteredPatients.map((patient) => (
          <div
            key={patient.id}
            className="bg-white dark:bg-[#0e1514] rounded-2xl p-5 shadow-xs border border-[#dbe5e3] dark:border-[#22302e] hover:border-[#1a504c]/60 dark:hover:border-[#85d5cc]/60 transition flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div
              onClick={() => onSelectPatient(patient)}
              className="flex items-center gap-4 cursor-pointer flex-1"
            >
              <div className="relative">
                <Avatar
                  src={patient.avatar}
                  name={patient.name}
                  className="w-14 h-14 rounded-2xl ring-2 ring-[#1a504c]/20 shadow-sm"
                />
                <span
                  className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-900 ${
                    patient.status === 'critical'
                      ? 'bg-rose-500 animate-pulse'
                      : patient.status === 'admitted'
                      ? 'bg-emerald-500'
                      : 'bg-[#1a504c]'
                  }`}
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white hover:text-[#1a504c] dark:hover:text-[#85d5cc] transition">
                    {patient.name}
                  </h3>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-[#edf3f2] dark:bg-[#1a2524] text-[#191c1b] dark:text-[#e0e3e2]">
                    MRN: {patient.mrn}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                      patient.status === 'critical'
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                        : patient.status === 'admitted'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-[#c4ebe6] text-[#00201e] dark:bg-[#1a504c]/40 dark:text-[#85d5cc]'
                    }`}
                  >
                    {patient.status}
                  </span>
                </div>

                <p className="text-xs text-[#4a6360] dark:text-[#a0b0ae] mt-1">
                  {patient.age} yrs • {patient.gender} • Blood: {patient.bloodGroup} • Room:{' '}
                  <strong>{patient.room}</strong>
                </p>

                <p className="text-xs text-[#1a504c] dark:text-[#85d5cc] font-medium mt-0.5">
                  Diagnosis: {patient.diagnosis}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono border-y md:border-y-0 md:border-x border-slate-100 dark:border-slate-800 py-2 md:py-0 md:px-6">
              <div className="text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">HR</span>
                <span className="text-sm font-bold text-rose-500 flex items-center justify-center gap-1">
                  <Heart className="w-3 h-3 fill-current" />
                  {patient.vitals.heartRate}
                </span>
              </div>

              <div className="text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">BP</span>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  {patient.vitals.bpSystolic}/{patient.vitals.bpDiastolic}
                </span>
              </div>

              <div className="text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Temp</span>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  {patient.vitals.temp}°C
                </span>
              </div>

              <div className="text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Sleep</span>
                <span className="text-sm font-bold text-[#1a504c] dark:text-[#85d5cc]">
                  {patient.sleepAnalytics.totalHours}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onStartVideoConsult(patient)}
                className="p-2.5 rounded-full bg-[#c4ebe6] dark:bg-[#1a504c]/40 text-[#00201e] dark:text-[#85d5cc] hover:bg-[#a2ded6] transition cursor-pointer"
                title="Launch Video Telehealth"
              >
                <Video className="w-4 h-4" />
              </button>

              <button
                onClick={() => onOpenReferral(patient)}
                className="p-2.5 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 hover:bg-teal-100 transition cursor-pointer"
                title="Create Specialist Referral"
              >
                <Share2 className="w-4 h-4" />
              </button>

              {confirmDeleteId === patient.id ? (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleDeletePatient(patient.id)}
                    className="px-3 py-1.5 rounded-full bg-rose-600 text-white text-[11px] font-bold cursor-pointer"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => setConfirmDeleteId(null)}
                    className="px-2 py-1.5 rounded-full border border-slate-300 dark:border-slate-700 text-[11px] font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmDeleteId(patient.id)}
                  className="p-2.5 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 transition cursor-pointer"
                  title="Delete Patient Record"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}

              <button
                onClick={() => onSelectPatient(patient)}
                className="px-4 py-2 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                <span>360° View</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}

        {filteredPatients.length === 0 && (
          <div className="p-12 text-center text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
            <UserCheck className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            <p className="text-sm font-semibold">
              {isLoading
                ? 'Loading patients from Supabase...'
                : patients.length === 0
                ? 'No patients in your Supabase database yet'
                : 'No patients found matching your search'}
            </p>
            {patients.length === 0 && isConfigured && !isLoading && (
              <button
                onClick={() => {
                  resetForm();
                  setIsAddPatientModalOpen(true);
                }}
                className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1a504c] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Admit First Patient</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Add / Admit Patient Modal */}
      {isAddPatientModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold mb-1">Admit New Patient</h3>
            <p className="text-xs text-slate-500 mb-4">Saves a new clinical chart directly to Supabase</p>

            {formError && (
              <div className="mb-3 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                {formError}
              </div>
            )}

            <form onSubmit={handleAddNewPatient} className="space-y-3">
              <div>
                <label className="text-xs font-semibold">Patient Full Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Thomas Wayne"
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold">MRN Identifier</label>
                  <input
                    type="text"
                    required
                    value={newMrn}
                    onChange={(e) => setNewMrn(e.target.value)}
                    placeholder="e.g. AHBP055"
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold">Age</label>
                  <input
                    type="number"
                    min={0}
                    max={150}
                    value={newAge}
                    onChange={(e) => setNewAge(Number(e.target.value))}
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold">Gender</label>
                  <select
                    value={newGender}
                    onChange={(e) => setNewGender(e.target.value as 'Male' | 'Female' | 'Other')}
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold">Blood Group</label>
                  <input
                    type="text"
                    value={newBloodGroup}
                    onChange={(e) => setNewBloodGroup(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold">Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as PatientStatus)}
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    <option value="admitted">Admitted</option>
                    <option value="critical">Critical</option>
                    <option value="outpatient">Outpatient</option>
                    <option value="discharged">Discharged</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold">Room / Ward</label>
                  <input
                    type="text"
                    value={newRoom}
                    onChange={(e) => setNewRoom(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold">Phone</label>
                  <input
                    type="tel"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+61 ..."
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold">Primary Working Diagnosis</label>
                <input
                  type="text"
                  value={newDiagnosis}
                  onChange={(e) => setNewDiagnosis(e.target.value)}
                  placeholder="e.g. Acute Coronary Syndrome"
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddPatientModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2.5 rounded-full bg-[#1a504c] hover:bg-[#256661] disabled:opacity-50 text-white text-xs font-semibold shadow-xs cursor-pointer transition"
                >
                  {isSubmitting ? 'Saving...' : 'Complete Admission'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
