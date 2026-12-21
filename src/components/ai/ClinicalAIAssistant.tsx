import React, { useState } from 'react';
import { 
  Sparkles, 
  AlertTriangle, 
  CheckCircle2, 
  Pill, 
  FileText, 
  Mic, 
  Bot, 
  ArrowRight, 
  ShieldCheck, 
  Layers, 
  Stethoscope, 
  RefreshCw,
  Copy,
  ChevronRight
} from 'lucide-react';
import { Patient, AIAssistantAnalysis } from '../../types';
import { MOCK_AI_ANALYSIS } from '../../data/mockData';
import { sounds } from '../../utils/audio';

interface ClinicalAIAssistantProps {
  patient: Patient;
  onApplySoapNote?: (soap: { subjective: string; objective: string; assessment: string; plan: string }) => void;
  onClose?: () => void;
  isDarkMode: boolean;
}

export const ClinicalAIAssistant: React.FC<ClinicalAIAssistantProps> = ({
  patient,
  onApplySoapNote,
  onClose,
  isDarkMode,
}) => {
  const [activeTab, setActiveTab] = useState<'synthesis' | 'interactions' | 'dictation' | 'trials'>('synthesis');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDictating, setIsDictating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSigned, setIsSigned] = useState(false);
  
  // Simulated Voice Dictation to SOAP note
  const [dictatedText, setDictatedText] = useState(
    "Patient is a 68-year-old male presenting for morning bedside review. States sleep has significantly improved with continuous CPAP, logging over 9 hours last night. Reports no orthopnea, no paroxysmal nocturnal dyspnea, and mild post-prandial palpitation with resting heart rate of 105 beats per minute. Blood pressure is 130 over 85 mmHg. Lungs clear to auscultation without rales. Plan to increase beta-blockade slightly if hydration bolus does not attenuate sinus tachycardia."
  );

  const [soapNote, setSoapNote] = useState({
    subjective: "68yo male reports improved sleep on CPAP (9h 25m total sleep). Denies orthopnea, PND, or syncope. Reports mild palpitations post-breakfast.",
    objective: "Vitals: HR 105 bpm (sinus tachycardia), BP 130/85 mmHg, SpO2 97% on room air, Temp 36.6°C. Lungs: Mild bibasilar diminished sounds, no wheezes. Heart: Regular tachycardic, S1/S2 present, no S3 gallop.",
    assessment: "1. Hypertensive Cardiomyopathy with symptomatic sinus tachycardia, likely exacerbated by post-prandial autonomic shifts and mild volume deficit. 2. Severe peanut and penicillin allergy.",
    plan: "1. Administer 500 mL Normal Saline IV bolus. 2. Titrate Metoprolol Succinate to 75 mg daily if HR > 95 at 12:00. 3. Repeat 2D Doppler Echocardiogram tomorrow.",
  });

  const analysis: AIAssistantAnalysis = MOCK_AI_ANALYSIS[patient.id] || {
    patientId: patient.id,
    summary: `${patient.name} (${patient.age}y ${patient.gender}) presents with ${patient.diagnosis}. Vitals show HR ${patient.vitals.heartRate} BPM, BP ${patient.vitals.bpSystolic}/${patient.vitals.bpDiastolic}.`,
    keyFindings: [
      `Active diagnosis: ${patient.diagnosis}`,
      `Vitals stability index: 94% normal range`,
      `Documented allergies: ${patient.allergies.map(a => a.allergen).join(', ')}`,
    ],
    riskDetections: [
      { risk: 'Telemetry Monitoring Alert', level: 'Moderate', evidence: 'Heart rate elevated above baseline threshold.' },
    ],
    drugInteractions: [],
    recommendedNextSteps: [
      'Perform targeted clinical assessment',
      'Follow up on ordered diagnostic lab panels',
    ],
  };

  const handleStartDictation = () => {
    setIsDictating(true);
    sounds.playHeartbeat();
    setTimeout(() => {
      setIsDictating(false);
      sounds.playBiometricSuccess();
    }, 2500);
  };

  const handleRegenerateAnalysis = () => {
    setIsGenerating(true);
    sounds.playHeartbeat();
    setTimeout(() => {
      setIsGenerating(false);
      sounds.playBiometricSuccess();
    }, 1200);
  };

  const handleCopySoap = () => {
    setCopied(true);
    sounds.playBiometricSuccess();
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="h-full flex flex-col bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 shadow-xs">
      
      {/* Top Header */}
      <div className="p-4 bg-gradient-to-r from-purple-500/10 via-indigo-500/10 to-blue-500/10 dark:from-purple-950/40 dark:to-indigo-950/40 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-purple-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                MediConnect Clinical AI Assistant
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300">
                Medical Decision Support (CDS)
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Grounded on Patient EHR, 3T MRI DICOM & Vital Telemetry Stream
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRegenerateAnalysis}
            disabled={isGenerating}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin text-purple-500' : ''}`} />
            <span>Re-Analyze Case</span>
          </button>

          {onClose && (
            <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 px-4 pt-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
        {[
          { id: 'synthesis', label: 'Case Synthesis & Risk' },
          { id: 'interactions', label: 'Drug Interactions' },
          { id: 'dictation', label: 'Voice Dictation → SOAP' },
          { id: 'trials', label: 'Guideline & Trial Matches' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as typeof activeTab)}
            className={`px-4 py-2 text-xs font-bold rounded-t-xl transition ${
              activeTab === t.id
                ? 'bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-300 border-t-2 border-purple-600 shadow-2xs'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        
        {/* Tab 1: Synthesis & Risk Detection */}
        {activeTab === 'synthesis' && (
          <div className="space-y-6">
            
            {/* Executive Case Summary */}
            <div className="p-4 rounded-2xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-200/80 dark:border-purple-900/50 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-800 dark:text-purple-300 flex items-center gap-1.5">
                <Bot className="w-4 h-4" />
                <span>Executive Clinical Synthesis for {patient.name}</span>
              </span>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                {analysis.summary}
              </p>
            </div>

            {/* Key Clinical Findings */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Automated EHR Key Findings
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {analysis.keyFindings.map((finding, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 flex items-start gap-2.5 text-xs text-slate-800 dark:text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{finding}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Risk Detection Engine */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Multi-Factor Clinical Risk Detections
              </h3>
              <div className="space-y-2.5">
                {analysis.riskDetections.map((risk, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <AlertTriangle className={`w-4 h-4 ${risk.level === 'Critical' ? 'text-rose-500' : 'text-amber-500'}`} />
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white">{risk.risk}</h4>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">{risk.evidence}</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase shrink-0 ${
                      risk.level === 'Critical' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300' :
                      risk.level === 'Moderate' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' :
                      'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                    }`}>
                      {risk.level} Risk
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Next Steps */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Evidence-Based Next Steps Recommendation
              </h3>
              <div className="space-y-2">
                {analysis.recommendedNextSteps.map((step, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-[#1a504c]/10 dark:bg-[#1a504c]/20 border border-[#1a504c]/20 text-xs text-[#1a504c] dark:text-[#85d5cc] flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#1a504c] text-white font-bold text-[10px] flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="text-slate-800 dark:text-slate-200">{step}</span>
                    </span>
                    <button className="text-[11px] font-bold text-[#1a504c] dark:text-[#85d5cc] hover:underline cursor-pointer">
                      Order / Accept
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* Tab 2: Drug-Drug Interactions */}
        {activeTab === 'interactions' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
              <span className="font-bold block mb-1">EHR Active Medication Cross-Check</span>
              <p className="text-slate-500">
                Evaluating {patient.currentMedications.length} active prescriptions against documented allergy profile (Peanuts, Penicillin).
              </p>
            </div>

            {analysis.drugInteractions.map((inter, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 space-y-2">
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
            ))}
          </div>
        )}

        {/* Tab 3: Voice Note Transcription & Auto-SOAP Note */}
        {activeTab === 'dictation' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Mic className="w-4 h-4 text-purple-500" />
                    <span>Hands-Free Clinical Voice Dictation</span>
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Natural speech-to-text with automated medical ontology extraction
                  </p>
                </div>

                <button
                  onClick={handleStartDictation}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
                    isDictating ? 'bg-rose-500 text-white animate-pulse' : 'bg-purple-600 text-white hover:bg-purple-700'
                  }`}
                >
                  <Mic className="w-4 h-4" />
                  <span>{isDictating ? 'Transcribing...' : 'Record Ward Round'}</span>
                </button>
              </div>

              {/* Dictated Raw Transcript */}
              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 italic">
                "{dictatedText}"
              </div>
            </div>

            {/* Generated SOAP Note */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-850 border-2 border-purple-500/30 shadow-lg space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
                  <FileText className="w-4 h-4" />
                  <span>Structured Medical SOAP Note (Generated by MediConnect AI)</span>
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopySoap}
                    className="flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-purple-600 transition"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </button>

                  <button
                    onClick={() => {
                      if (onApplySoapNote) onApplySoapNote(soapNote);
                      sounds.playBiometricSuccess();
                      setIsSigned(true);
                      setTimeout(() => setIsSigned(false), 3000);
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                  >
                    {isSigned ? '✓ Appended to Chart' : 'Sign & Append to Chart'}
                  </button>
                </div>
              </div>

              {isSigned && (
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>SOAP Note successfully authenticated with HL7 FHIR and appended to patient chart.</span>
                </div>
              )}

              <div className="text-xs space-y-2.5 text-slate-800 dark:text-slate-200 divide-y divide-slate-100 dark:divide-slate-800">
                <div className="pt-1"><strong className="text-purple-600 dark:text-purple-400">S (Subjective):</strong> {soapNote.subjective}</div>
                <div className="pt-2"><strong className="text-purple-600 dark:text-purple-400">O (Objective):</strong> {soapNote.objective}</div>
                <div className="pt-2"><strong className="text-purple-600 dark:text-purple-400">A (Assessment):</strong> {soapNote.assessment}</div>
                <div className="pt-2"><strong className="text-purple-600 dark:text-purple-400">P (Plan):</strong> {soapNote.plan}</div>
              </div>
            </div>

          </div>
        )}

        {/* Tab 4: Guidelines & Trials */}
        {activeTab === 'trials' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <span className="text-xs font-bold text-slate-900 dark:text-white block mb-1">
                Clinical Trial Eligibility Engine
              </span>
              <p className="text-xs text-slate-500">
                Cross-referencing Australia & Global registry criteria for patients with {patient.diagnosis}.
              </p>
            </div>

            {analysis.clinicalTrialMatches?.map((trial, i) => (
              <div key={i} className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-indigo-900 dark:text-indigo-200">{trial}</h4>
                  <span className="text-[11px] text-indigo-700/80 dark:text-indigo-400">Phase 3 Open Enrollment</span>
                </div>
                <button className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold">
                  Review Protocol
                </button>
              </div>
            ))}
          </div>
        )}

      </div>

    </div>
  );
};
