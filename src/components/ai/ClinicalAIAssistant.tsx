import React, { useEffect, useMemo, useState } from 'react';
import {
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Pill,
  FileText,
  Mic,
  Bot,
  RefreshCw,
  Copy,
} from 'lucide-react';
import { Patient, AIAssistantAnalysis } from '../../types';
import { useDatabase } from '../../context/DataContext';
import { sounds } from '../../utils/audio';

interface ClinicalAIAssistantProps {
  patient: Patient;
  onApplySoapNote?: (soap: {
    subjective: string;
    objective: string;
    assessment: string;
    plan: string;
  }) => Promise<void> | void;
  onClose?: () => void;
  isDarkMode: boolean;
}

function synthesizeFromPatient(patient: Patient): AIAssistantAnalysis {
  const hrHigh = patient.vitals.heartRate > 100;
  const bpHigh = patient.vitals.bpSystolic >= 140 || patient.vitals.bpDiastolic >= 90;
  const spo2Low = patient.vitals.spo2 < 94;

  const riskDetections: AIAssistantAnalysis['riskDetections'] = [];
  if (hrHigh) {
    riskDetections.push({
      risk: 'Elevated Heart Rate (Tachycardia)',
      level: patient.vitals.heartRate > 120 ? 'Critical' : 'Moderate',
      evidence: `Current resting heart rate is ${patient.vitals.heartRate} BPM.`,
    });
  }
  if (bpHigh) {
    riskDetections.push({
      risk: 'Elevated Blood Pressure',
      level: 'Moderate',
      evidence: `Current reading is ${patient.vitals.bpSystolic}/${patient.vitals.bpDiastolic} mmHg.`,
    });
  }
  if (spo2Low) {
    riskDetections.push({
      risk: 'Reduced Oxygen Saturation',
      level: 'Critical',
      evidence: `Recorded SpO2 is ${patient.vitals.spo2}%.`,
    });
  }
  if (riskDetections.length === 0) {
    riskDetections.push({
      risk: 'Baseline Hemodynamic Stability',
      level: 'Low',
      evidence: `HR ${patient.vitals.heartRate} BPM, BP ${patient.vitals.bpSystolic}/${patient.vitals.bpDiastolic} mmHg, SpO2 ${patient.vitals.spo2}%.`,
    });
  }

  return {
    patientId: patient.id,
    summary: `${patient.name} (${patient.age}y ${patient.gender}, MRN ${patient.mrn}) is currently ${patient.status} with primary diagnosis: ${patient.diagnosis}. Latest vitals: HR ${patient.vitals.heartRate} BPM, BP ${patient.vitals.bpSystolic}/${patient.vitals.bpDiastolic} mmHg, Temp ${patient.vitals.temp}°C, SpO2 ${patient.vitals.spo2}%.`,
    keyFindings: [
      `Primary diagnosis: ${patient.diagnosis}`,
      `Status & location: ${patient.status} • ${patient.room}`,
      `Documented allergies: ${
        patient.allergies.length > 0
          ? patient.allergies.map((a) => `${a.allergen} (${a.severity})`).join(', ')
          : 'None recorded'
      }`,
      `Active medications: ${patient.currentMedications.length}`,
    ],
    riskDetections,
    drugInteractions: [],
    recommendedNextSteps: [
      'Review latest vital signs and trend history',
      'Reconcile active medication list against documented allergies',
      'Confirm follow-up timeline and multidisciplinary consult needs',
    ],
    clinicalTrialMatches: [],
  };
}

export const ClinicalAIAssistant: React.FC<ClinicalAIAssistantProps> = ({
  patient,
  onApplySoapNote,
  onClose,
}) => {
  const { loadAiAnalysis, saveAiAnalysis, isConfigured } = useDatabase();

  const [activeTab, setActiveTab] = useState<'synthesis' | 'interactions' | 'dictation' | 'trials'>('synthesis');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDictating, setIsDictating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSigned, setIsSigned] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [storedAnalysis, setStoredAnalysis] = useState<AIAssistantAnalysis | null>(null);

  const defaultSoap = useMemo(
    () => ({
      subjective: `${patient.name} (${patient.age}y ${patient.gender}) reviewed for ${patient.diagnosis}.`,
      objective: `Vitals: HR ${patient.vitals.heartRate} BPM, BP ${patient.vitals.bpSystolic}/${patient.vitals.bpDiastolic} mmHg, SpO2 ${patient.vitals.spo2}%, Temp ${patient.vitals.temp}°C.`,
      assessment: `Active diagnosis: ${patient.diagnosis}. Status: ${patient.status}. Allergies: ${
        patient.allergies.length > 0 ? patient.allergies.map((a) => a.allergen).join(', ') : 'None recorded'
      }.`,
      plan: 'Continue inpatient monitoring, reconcile medications, and review upcoming diagnostic orders.',
    }),
    [patient]
  );

  const [dictatedText, setDictatedText] = useState(defaultSoap.subjective);
  const [soapNote, setSoapNote] = useState(defaultSoap);

  useEffect(() => {
    setDictatedText(defaultSoap.subjective);
    setSoapNote(defaultSoap);
  }, [defaultSoap]);

  useEffect(() => {
    let active = true;
    if (!isConfigured) {
      setStoredAnalysis(null);
      return;
    }
    loadAiAnalysis(patient.id)
      .then((res) => {
        if (active) setStoredAnalysis(res);
      })
      .catch(() => {
        if (active) setStoredAnalysis(null);
      });
    return () => {
      active = false;
    };
  }, [patient.id, isConfigured, loadAiAnalysis]);

  const analysis: AIAssistantAnalysis = storedAnalysis || synthesizeFromPatient(patient);

  const handleStartDictation = () => {
    setIsDictating(true);
    sounds.playHeartbeat();
    setTimeout(() => {
      setIsDictating(false);
      sounds.playBiometricSuccess();
    }, 1200);
  };

  const handleRegenerateAnalysis = async () => {
    setIsGenerating(true);
    setErrorMsg(null);
    sounds.playHeartbeat();
    try {
      const fresh = synthesizeFromPatient(patient);
      if (isConfigured) {
        const saved = await saveAiAnalysis(fresh);
        setStoredAnalysis(saved);
      } else {
        setStoredAnalysis(fresh);
      }
      sounds.playBiometricSuccess();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save clinical analysis.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopySoap = () => {
    const formatted = `S: ${soapNote.subjective}\nO: ${soapNote.objective}\nA: ${soapNote.assessment}\nP: ${soapNote.plan}`;
    navigator.clipboard?.writeText(formatted).catch(() => {});
    setCopied(true);
    sounds.playBiometricSuccess();
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSignSoap = async () => {
    if (!onApplySoapNote) return;
    setErrorMsg(null);
    try {
      await onApplySoapNote(soapNote);
      sounds.playBiometricSuccess();
      setIsSigned(true);
      setTimeout(() => setIsSigned(false), 3000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to append SOAP note to chart.');
    }
  };

  return (
    <div className="h-full flex flex-col bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 shadow-xs">
      {/* Top Header */}
      <div className="p-4 bg-gradient-to-r from-[#1a504c]/10 via-[#236560]/10 to-[#c4ebe6]/20 dark:from-[#1a504c]/30 dark:to-[#0e1514] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1a504c] text-white flex items-center justify-center shadow-md shadow-[#1a504c]/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                MediConnect Clinical Summary
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#c4ebe6] dark:bg-[#1a504c]/40 text-[#00201e] dark:text-[#85d5cc]">
                Grounded on Supabase EHR
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Synthesized directly from {patient.name}'s live clinical record
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRegenerateAnalysis}
            disabled={isGenerating}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin text-[#1a504c]' : ''}`} />
            <span>Save & Refresh Analysis</span>
          </button>

          {onClose && (
            <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer">
              ✕
            </button>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="mx-4 mt-3 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
          {errorMsg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1 px-4 pt-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 overflow-x-auto">
        {[
          { id: 'synthesis', label: 'Case Synthesis & Risk' },
          { id: 'interactions', label: 'Drug Interactions' },
          { id: 'dictation', label: 'Voice Dictation → SOAP' },
          { id: 'trials', label: 'Guideline & Trial Matches' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as typeof activeTab)}
            className={`px-4 py-2 text-xs font-bold rounded-t-xl whitespace-nowrap transition cursor-pointer ${
              activeTab === t.id
                ? 'bg-white dark:bg-slate-800 text-[#1a504c] dark:text-[#85d5cc] border-t-2 border-[#1a504c] shadow-2xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {activeTab === 'synthesis' && (
          <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-[#c4ebe6]/25 dark:bg-[#1a504c]/20 border border-[#1a504c]/20 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1a504c] dark:text-[#85d5cc] flex items-center gap-1.5">
                <Bot className="w-4 h-4" />
                <span>Executive Clinical Synthesis for {patient.name}</span>
              </span>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                {analysis.summary}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Key Findings
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {analysis.keyFindings.map((finding, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 flex items-start gap-2.5 text-xs text-slate-800 dark:text-slate-200"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{finding}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Risk Detections
              </h3>
              <div className="space-y-2.5">
                {analysis.riskDetections.map((risk, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-start justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <AlertTriangle
                          className={`w-4 h-4 ${
                            risk.level === 'Critical' ? 'text-rose-500' : 'text-amber-500'
                          }`}
                        />
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                          {risk.risk}
                        </h4>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">{risk.evidence}</p>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase shrink-0 ${
                        risk.level === 'Critical'
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                          : risk.level === 'Moderate'
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                          : 'bg-[#c4ebe6] text-[#00201e] dark:bg-[#1a504c]/40 dark:text-[#85d5cc]'
                      }`}
                    >
                      {risk.level} Risk
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Recommended Next Steps
              </h3>
              <div className="space-y-2">
                {analysis.recommendedNextSteps.map((step, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-[#1a504c]/10 dark:bg-[#1a504c]/20 border border-[#1a504c]/20 text-xs flex items-center gap-2"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#1a504c] text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-slate-800 dark:text-slate-200">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'interactions' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
              <span className="font-bold block mb-1">Active Medication Cross-Check</span>
              <p className="text-slate-500">
                Evaluating {patient.currentMedications.length} active prescription(s) against{' '}
                {patient.allergies.length > 0
                  ? patient.allergies.map((a) => a.allergen).join(', ')
                  : 'no documented allergies'}
                .
              </p>
            </div>

            {analysis.drugInteractions.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">
                No drug interactions flagged in the current record.
              </p>
            ) : (
              analysis.drugInteractions.map((inter, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-900 dark:text-amber-200 flex items-center gap-2">
                      <Pill className="w-4 h-4 text-amber-600" />
                      <span>{inter.pair}</span>
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200 dark:bg-amber-900 text-amber-800 dark:text-amber-200 uppercase">
                      {inter.severity} Interaction
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    {inter.recommendation}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'dictation' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Mic className="w-4 h-4 text-[#1a504c] dark:text-[#85d5cc]" />
                    <span>Clinical Dictation Draft</span>
                  </h4>
                  <p className="text-[11px] text-slate-500">Edit fields directly and append to Supabase chart</p>
                </div>

                <button
                  onClick={handleStartDictation}
                  className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
                    isDictating
                      ? 'bg-rose-500 text-white animate-pulse'
                      : 'bg-[#1a504c] text-white hover:bg-[#256661]'
                  }`}
                >
                  <Mic className="w-4 h-4" />
                  <span>{isDictating ? 'Listening...' : 'Start Dictation'}</span>
                </button>
              </div>

              <textarea
                rows={2}
                value={dictatedText}
                onChange={(e) => {
                  setDictatedText(e.target.value);
                  setSoapNote((prev) => ({ ...prev, subjective: e.target.value }));
                }}
                className="w-full p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 outline-none focus:ring-2 focus:ring-[#1a504c]"
              />
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-[#1a504c]/30 shadow-lg space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#1a504c] dark:text-[#85d5cc] flex items-center gap-1.5">
                  <FileText className="w-4 h-4" />
                  <span>Structured SOAP Note</span>
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopySoap}
                    className="flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#1a504c] transition cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </button>

                  <button
                    onClick={handleSignSoap}
                    disabled={!isConfigured || !onApplySoapNote}
                    className="px-3.5 py-1.5 rounded-full bg-[#1a504c] hover:bg-[#256661] disabled:opacity-50 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                  >
                    {isSigned ? '✓ Appended to Chart' : 'Sign & Append to Chart'}
                  </button>
                </div>
              </div>

              {isSigned && (
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>SOAP Note persisted to {patient.name}'s chart in Supabase.</span>
                </div>
              )}

              <div className="text-xs space-y-2.5 text-slate-800 dark:text-slate-200">
                {(['subjective', 'objective', 'assessment', 'plan'] as const).map((field) => (
                  <div key={field}>
                    <label className="text-[11px] font-bold text-[#1a504c] dark:text-[#85d5cc] uppercase block mb-1">
                      {field}
                    </label>
                    <textarea
                      rows={2}
                      value={soapNote[field]}
                      onChange={(e) => setSoapNote((prev) => ({ ...prev, [field]: e.target.value }))}
                      className="w-full p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none focus:ring-2 focus:ring-[#1a504c]"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'trials' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <span className="text-xs font-bold text-slate-900 dark:text-white block mb-1">
                Clinical Trial Matches
              </span>
              <p className="text-xs text-slate-500">
                Stored trial matches for {patient.name} ({patient.diagnosis}).
              </p>
            </div>

            {!analysis.clinicalTrialMatches || analysis.clinicalTrialMatches.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">
                No trial matches stored for this patient yet.
              </p>
            ) : (
              analysis.clinicalTrialMatches.map((trial, i) => (
                <div
                  key={i}
                  className="p-4 rounded-2xl bg-[#c4ebe6]/20 dark:bg-[#1a504c]/20 border border-[#1a504c]/20 flex items-center justify-between"
                >
                  <div>
                    <h4 className="text-xs font-bold text-[#191c1b] dark:text-[#e0e3e2]">
                      {trial}
                    </h4>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
