import React, { useEffect, useState } from 'react';
import {
  Share2,
  Plus,
  Paperclip,
  Trash2,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { Patient, Referral, UserRole } from '../../types';
import { useDatabase } from '../../context/DataContext';
import { sounds } from '../../utils/audio';

interface ReferralManagerProps {
  currentRole: UserRole;
  preselectedPatient?: Patient | null;
  onClose?: () => void;
  isDarkMode: boolean;
}

export const ReferralManager: React.FC<ReferralManagerProps> = ({
  currentRole,
  preselectedPatient,
}) => {
  const {
    patients,
    referrals,
    addReferral,
    setReferralStatus,
    removeReferral,
    getProfileForRole,
    isConfigured,
    isLoading,
  } = useDatabase();

  const [activeTab, setActiveTab] = useState<'all' | 'sent' | 'accepted' | 'completed'>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // New Referral Form State
  const [selectedPatientId, setSelectedPatientId] = useState(
    preselectedPatient?.id || patients[0]?.id || ''
  );
  const [toSpecialist, setToSpecialist] = useState('Dr. Marcus Vance (Interventional Neurosurgeon)');
  const [department, setDepartment] = useState('Neurosurgery & Stroke Interventions');
  const [hospital, setHospital] = useState('Royal Melbourne Hospital');
  const [priority, setPriority] = useState<'normal' | 'urgent' | 'emergency'>('urgent');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (preselectedPatient?.id) {
      setSelectedPatientId(preselectedPatient.id);
    } else if (!selectedPatientId && patients[0]?.id) {
      setSelectedPatientId(patients[0].id);
    }
  }, [preselectedPatient, patients, selectedPatientId]);

  const handleCreateReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetPatient = patients.find((p) => p.id === selectedPatientId) || patients[0];
    if (!targetPatient) {
      setErrorMsg('Admit a patient before creating a referral.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const profile = getProfileForRole(currentRole);
      await addReferral({
        patientId: targetPatient.id,
        patientName: targetPatient.name,
        patientAge: targetPatient.age,
        patientMrn: targetPatient.mrn,
        fromDoctor: profile.name,
        fromDoctorHospital: profile.hospital || hospital,
        toDoctor: toSpecialist.split('(')[0].trim(),
        toSpecialist,
        department,
        hospital,
        priority,
        reason: reason.trim(),
        notes: notes.trim(),
        status: 'sent',
        date: new Date().toISOString().split('T')[0],
        attachedRecordsCount: 0,
      });

      setReason('');
      setNotes('');
      sounds.playBiometricSuccess();
      setIsCreateModalOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to create referral.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (id: string, status: Referral['status']) => {
    setErrorMsg(null);
    try {
      await setReferralStatus(id, status);
      sounds.playBiometricSuccess();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update referral.');
    }
  };

  const handleDelete = async (id: string) => {
    setErrorMsg(null);
    try {
      await removeReferral(id);
      sounds.playBiometricSuccess();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to delete referral.');
    }
  };

  const filteredReferrals = referrals.filter((r) => {
    if (activeTab === 'all') return true;
    return r.status === activeTab;
  });

  return (
    <div className="h-full flex flex-col space-y-4 overflow-y-auto pr-1">
      {/* Top Referral Header */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Share2 className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              <span>Inter-Hospital & Specialist Referral Hub</span>
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-900 text-teal-700 dark:text-teal-300">
              Live Supabase Sync
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Cross-departmental case consultations with status tracking and audit timestamps
          </p>
        </div>

        <button
          onClick={() => {
            setErrorMsg(null);
            setIsCreateModalOpen(true);
          }}
          disabled={!isConfigured || patients.length === 0}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1a504c] hover:bg-[#256661] disabled:opacity-50 text-white text-xs font-semibold shadow-xs shadow-[#1a504c]/20 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Specialist Referral</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
          {errorMsg}
        </div>
      )}

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        {[
          { id: 'all', label: 'All Tracked Referrals' },
          { id: 'sent', label: 'Pending Review' },
          { id: 'accepted', label: 'Accepted by Specialist' },
          { id: 'completed', label: 'Completed Consultations' },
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

      {/* Referral Cards Feed */}
      <div className="space-y-3 pb-8">
        {filteredReferrals.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400">
            <Share2 className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p className="text-sm font-semibold">
              {isLoading ? 'Loading referrals...' : 'No referrals found'}
            </p>
            {patients.length === 0 && !isLoading && (
              <p className="text-xs mt-1">Admit a patient first to create a specialist referral.</p>
            )}
          </div>
        ) : (
          filteredReferrals.map((ref) => (
            <div
              key={ref.id}
              className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                      ref.priority === 'emergency'
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                        : ref.priority === 'urgent'
                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                        : 'bg-[#1a504c]/15 text-[#1a504c] dark:text-[#85d5cc]'
                    }`}
                  >
                    {ref.priority} Priority
                  </span>

                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                      ref.status === 'accepted'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : ref.status === 'rejected'
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                        : ref.status === 'sent'
                        ? 'bg-[#1a504c]/15 text-[#1a504c] dark:text-[#85d5cc]'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    Status: {ref.status}
                  </span>

                  <span className="text-xs text-slate-400 font-mono">
                    ID: {ref.id}
                  </span>
                </div>

                <span className="text-xs text-slate-400 font-mono">
                  Initiated on {ref.date}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    Referred Patient
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {ref.patientName} ({ref.patientAge}y)
                  </h4>
                  <p className="text-xs text-slate-500">
                    MRN: <strong>{ref.patientMrn}</strong> • From: {ref.fromDoctor} ({ref.fromDoctorHospital})
                  </p>
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                    Recipient Specialist / Department
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {ref.toSpecialist}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {ref.department} • <strong>{ref.hospital}</strong>
                  </p>
                </div>
              </div>

              <div className="text-xs space-y-1">
                <p className="text-slate-700 dark:text-slate-300">
                  <strong className="text-slate-900 dark:text-white">Clinical Indication:</strong> {ref.reason}
                </p>
                {ref.notes && (
                  <p className="text-slate-500 dark:text-slate-400">
                    <strong>Notes:</strong> {ref.notes}
                  </p>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <Paperclip className="w-3.5 h-3.5 text-teal-500" />
                  <span>{ref.attachedRecordsCount} Attached Records</span>
                </span>

                <div className="flex items-center gap-2">
                  {ref.status === 'sent' && (
                    <>
                      <button
                        onClick={() => handleStatusChange(ref.id, 'accepted')}
                        className="px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs cursor-pointer flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Accept</span>
                      </button>
                      <button
                        onClick={() => handleStatusChange(ref.id, 'rejected')}
                        className="px-3 py-1.5 rounded-full border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Decline</span>
                      </button>
                    </>
                  )}
                  {ref.status === 'accepted' && (
                    <button
                      onClick={() => handleStatusChange(ref.id, 'completed')}
                      className="px-3 py-1.5 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white text-xs font-semibold cursor-pointer"
                    >
                      Mark Completed
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(ref.id)}
                    className="p-1.5 rounded-full text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    title="Delete Referral"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* New Referral Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
            <h3 className="text-lg font-bold mb-1">Create Inter-Specialist Referral</h3>
            <p className="text-xs text-slate-500 mb-4">Saves referral transaction directly to Supabase</p>

            <form onSubmit={handleCreateReferral} className="space-y-3">
              <div>
                <label className="text-xs font-semibold">Select Inpatient</label>
                <select
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (MRN: {p.mrn}) - {p.diagnosis}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold">Specialist / Consultant</label>
                  <select
                    value={toSpecialist}
                    onChange={(e) => setToSpecialist(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    <option value="Dr. Marcus Vance (Interventional Neurosurgeon)">Dr. Marcus Vance (Neurosurgery)</option>
                    <option value="Dr. Alan Cooper (Radiology Chief)">Dr. Alan Cooper (Radiology)</option>
                    <option value="Dr. James Thorne (Electrophysiology Lead)">Dr. James Thorne (Electrophysiology)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold">Clinical Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as typeof priority)}
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
                  >
                    <option value="normal">Normal (Routine Review)</option>
                    <option value="urgent">Urgent (&lt; 24 Hours)</option>
                    <option value="emergency">Emergency STAT (&lt; 2 Hours)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold">Department</label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold">Destination Hospital</label>
                  <input
                    type="text"
                    value={hospital}
                    onChange={(e) => setHospital(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold">Primary Clinical Indication</label>
                <input
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Describe clinical reason for referral..."
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold">Notes & Findings</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Include key findings or attached studies..."
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2.5 rounded-full bg-[#1a504c] hover:bg-[#256661] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                >
                  {isSubmitting ? 'Saving...' : 'Transmit Referral Securely'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
