import React, { useState } from 'react';
import { 
  Share2, 
  Send, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Plus, 
  Search, 
  Paperclip, 
  Building2, 
  UserCheck, 
  FileText, 
  ArrowRight,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { Patient, Referral, UserRole } from '../../types';
import { MOCK_REFERRALS, MOCK_PATIENTS } from '../../data/mockData';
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
  onClose,
  isDarkMode,
}) => {
  const [referrals, setReferrals] = useState<Referral[]>(MOCK_REFERRALS);
  const [activeTab, setActiveTab] = useState<'all' | 'sent' | 'accepted' | 'completed'>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // New Referral Form State
  const [selectedPatientId, setSelectedPatientId] = useState(
    preselectedPatient ? preselectedPatient.id : MOCK_PATIENTS[0].id
  );
  const [toSpecialist, setToSpecialist] = useState('Dr. Marcus Vance (Interventional Neurosurgeon)');
  const [department, setDepartment] = useState('Neurosurgery & Stroke Interventions');
  const [hospital, setHospital] = useState('Royal Melbourne Hospital');
  const [priority, setPriority] = useState<'normal' | 'urgent' | 'emergency'>('urgent');
  const [reason, setReason] = useState('Interdisciplinary review for persistent sinus tachycardia and 3T MRI findings.');
  const [notes, setNotes] = useState('Patient exhibits 105 BPM resting rate. Brain MRI DICOM and metabolic panels attached.');

  const handleCreateReferral = (e: React.FormEvent) => {
    e.preventDefault();
    const targetPatient = MOCK_PATIENTS.find((p) => p.id === selectedPatientId) || MOCK_PATIENTS[0];

    const newRef: Referral = {
      id: `ref-${Date.now()}`,
      patientId: targetPatient.id,
      patientName: targetPatient.name,
      patientAge: targetPatient.age,
      patientMrn: targetPatient.mrn,
      fromDoctor: 'Dr. Louisa Callaghan',
      fromDoctorHospital: 'Royal Melbourne Hospital',
      toDoctor: toSpecialist.split('(')[0].trim(),
      toSpecialist: toSpecialist,
      department,
      hospital,
      priority,
      reason,
      notes,
      status: 'sent',
      date: new Date().toISOString().split('T')[0],
      attachedRecordsCount: 3,
    };

    setReferrals([newRef, ...referrals]);
    sounds.playBiometricSuccess();
    setIsCreateModalOpen(false);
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
              HL7 e-Referral v3
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Cross-departmental case consultations with secure DICOM and telemetry attachments
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white text-xs font-semibold shadow-xs shadow-[#1a504c]/20 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Specialist Referral</span>
        </button>
      </div>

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
        {filteredReferrals.map((ref) => (
          <div
            key={ref.id}
            className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                  ref.priority === 'emergency' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300' :
                  ref.priority === 'urgent' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' :
                  'bg-[#1a504c]/15 text-[#1a504c] dark:text-[#85d5cc]'
                }`}>
                  {ref.priority} Priority
                </span>

                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                  ref.status === 'accepted' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' :
                  ref.status === 'sent' ? 'bg-[#1a504c]/15 text-[#1a504c] dark:text-[#85d5cc]' :
                  'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}>
                  Status: {ref.status}
                </span>

                <span className="text-xs text-slate-400 font-mono">
                  Referral ID: {ref.id}
                </span>
              </div>

              <span className="text-xs text-slate-400 font-mono">
                Initiated on {ref.date}
              </span>
            </div>

            {/* Middle Patient & Recipient Row */}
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

            {/* Clinical Reason & Attached Scans */}
            <div className="text-xs space-y-1">
              <p className="text-slate-700 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">Clinical Indication:</strong> {ref.reason}
              </p>
              <p className="text-slate-500 dark:text-slate-400">
                <strong>Attached Findings:</strong> {ref.notes}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-slate-500">
                <Paperclip className="w-3.5 h-3.5 text-teal-500" />
                <span>{ref.attachedRecordsCount} Attached Records (Brain MRI 3T DICOM, ECG Strip)</span>
              </span>

              <div className="flex items-center gap-2">
                {ref.status === 'sent' && (
                  <button
                    onClick={() => {
                      ref.status = 'accepted';
                      setReferrals([...referrals]);
                      sounds.playBiometricSuccess();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs"
                  >
                    Accept Referral Case
                  </button>
                )}
                <button
                  onClick={() => sounds.playCallChime()}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Review Case Dossier
                </button>
              </div>
            </div>

          </div>
        ))}
      </div>

      {/* New Referral Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
            <h3 className="text-lg font-bold mb-1">Create Inter-Specialist Referral</h3>
            <p className="text-xs text-slate-500 mb-4">Connect patient case to specialized tertiary department</p>

            <form onSubmit={handleCreateReferral} className="space-y-3">
              <div>
                <label className="text-xs font-semibold">Select Inpatient</label>
                <select
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  {MOCK_PATIENTS.map((p) => (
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

              <div>
                <label className="text-xs font-semibold">Primary Clinical Indication</label>
                <input
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold">Attached Scans & Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700"
                >
                  Transmit Referral Securely
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
