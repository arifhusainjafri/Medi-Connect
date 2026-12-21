import React, { useState } from 'react';
import { 
  Layers, 
  Database, 
  Server, 
  ShieldCheck, 
  Users, 
  Workflow, 
  Code2, 
  CheckCircle2, 
  FileText, 
  Sparkles,
  ArrowRight,
  GitBranch,
  Lock,
  Cpu
} from 'lucide-react';

interface ArchitectureViewerProps {
  isDarkMode: boolean;
}

export const ArchitectureViewer: React.FC<ArchitectureViewerProps> = ({ isDarkMode }) => {
  const [activeDoc, setActiveDoc] = useState<'info_arch' | 'microservices' | 'db_schema' | 'rbac' | 'security'>('info_arch');

  return (
    <div className="h-full flex flex-col space-y-4 overflow-y-auto pr-1">
      
      {/* Top Header */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Code2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>MediConnect Pro Enterprise System Architecture</span>
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300">
              Technical Documentation & Deliverables
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Production microservices, HL7 FHIR R4 data schemas, WebRTC video calling pipeline, and HIPAA security controls
          </p>
        </div>

        {/* Documentation Section Switcher */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl overflow-x-auto">
          {[
            { id: 'info_arch', label: 'Info Architecture & Site Map' },
            { id: 'microservices', label: 'Microservices & WebRTC' },
            { id: 'db_schema', label: 'FHIR / PostgreSQL Schema' },
            { id: 'rbac', label: 'RBAC Roles Matrix' },
            { id: 'security', label: 'HIPAA & Encryption Specs' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveDoc(t.id as typeof activeDoc)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                activeDoc === t.id
                  ? 'bg-[#1a504c] text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Doc 1: Information Architecture & Site Map */}
      {activeDoc === 'info_arch' && (
        <div className="space-y-4 pb-8">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200/80 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <Workflow className="w-4 h-4 text-indigo-500" />
              <span>Enterprise Healthcare Information Architecture (IA)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <span className="font-extrabold text-[#1a504c] dark:text-[#85d5cc] block uppercase">
                  1. Clinical Triage Tier
                </span>
                <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                  <li>• Splash Screen & Face ID Authenticator</li>
                  <li>• Doctor / Specialist Role Workspace Switcher</li>
                  <li>• Executive Clinical Command Dashboard</li>
                  <li>• Emergency Code Blue & Trauma Alert Hub</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <span className="font-extrabold text-teal-600 dark:text-teal-400 block uppercase">
                  2. Patient Care Lifecycle Tier
                </span>
                <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                  <li>• Inpatient / Outpatient Master Directory</li>
                  <li>• 360° Profile (Alex Murphy AHBP009)</li>
                  <li>• Sleep Analytics Hypnogram & Body Organ Stats</li>
                  <li>• Active Medications & Pharmacokinetic Interaction</li>
                  <li>• DICOM PACS Multi-Slice Imaging Viewer</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <span className="font-extrabold text-purple-600 dark:text-purple-400 block uppercase">
                  3. Collaboration & Telehealth Tier
                </span>
                <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                  <li>• Inter-Specialist Consultation Threads</li>
                  <li>• WebRTC HD Video Consults & DICOM Screen Share</li>
                  <li>• Collaborative Laser Pointer & Pencil Annotations</li>
                  <li>• HL7 e-Referrals (Sent, Accepted, Completed)</li>
                  <li>• MediConnect AI Clinical Decision Support (CDS)</li>
                </ul>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Doc 2: Microservices & WebRTC Architecture */}
      {activeDoc === 'microservices' && (
        <div className="space-y-4 pb-8">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200/80 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <Server className="w-4 h-4 text-indigo-500" />
              <span>Backend Microservices & Real-Time Media Pipeline</span>
            </h3>

            <div className="p-4 rounded-xl bg-slate-950 font-mono text-xs text-sky-300 border border-slate-800 overflow-x-auto leading-relaxed">
              <pre>{`[ Client: iPadOS / iOS / Web SPA (React + Tailwind) ]
         │
         ├─── REST / gRPC API Gateway (Kong / Envoy + OAuth2 / mTLS)
         │       │
         │       ├──► Auth & Session Microservice (Node.js/NestJS + JWT + Apple Biometrics)
         │       ├──► Patient Master Index Service (PostgreSQL + FHIR R4 Engine)
         │       ├──► PACS DICOM Imaging Service (WADO-RS / Orthanc / AWS S3 Glacier)
         │       ├──► e-Referral & Clinical Orders Service (HL7 v2.5 / FHIR ServiceRequest)
         │       └──► Clinical AI Assistant Service (Gemini 2.5 Flash / Medical NLP)
         │
         ├─── WebSockets (Socket.IO Cluster) ──► Real-Time Telemetry & Case Chat
         │
         └─── SFU WebRTC Gateway (Mediasoup / LiveKit)
                 │
                 ├──► HD Multi-Party Video & Spatial Audio
                 ├──► 4K DICOM Screen Share with Zero Latency Pointer
                 └──► HIPAA End-to-End Media Stream Encryption (DTLS-SRTP)`}</pre>
            </div>
          </div>
        </div>
      )}

      {/* Doc 3: Database Schema (HL7 FHIR & PostgreSQL) */}
      {activeDoc === 'db_schema' && (
        <div className="space-y-4 pb-8">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200/80 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <Database className="w-4 h-4 text-indigo-500" />
              <span>Relational PostgreSQL & FHIR Resource Schema</span>
            </h3>

            <div className="p-4 rounded-xl bg-slate-950 font-mono text-xs text-emerald-300 border border-slate-800 overflow-x-auto leading-relaxed">
              <pre>{`-- PATIENTS TABLE (FHIR: Patient)
CREATE TABLE patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mrn VARCHAR(32) UNIQUE NOT NULL, -- e.g. 'AHBP009'
  name_given VARCHAR(128) NOT NULL,
  name_family VARCHAR(128) NOT NULL,
  dob DATE NOT NULL,
  gender VARCHAR(16) NOT NULL,
  blood_group VARCHAR(8) NOT NULL,
  hospital_id UUID REFERENCES hospitals(id),
  status VARCHAR(24) DEFAULT 'admitted', -- 'critical', 'admitted', 'discharged'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- CLINICAL OBSERVATIONS & VITALS (FHIR: Observation)
CREATE TABLE observations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  loinc_code VARCHAR(32) NOT NULL, -- '8867-4' (Heart Rate), '8480-6' (Systolic BP)
  val_numeric NUMERIC(8,2),
  unit VARCHAR(24), -- 'BPM', 'mmHg', 'degC'
  recorded_at TIMESTAMPTZ DEFAULT NOW(),
  recorded_by UUID REFERENCES users(id)
);

-- DICOM IMAGING STUDIES (FHIR: ImagingStudy)
CREATE TABLE imaging_studies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES patients(id),
  sop_instance_uid VARCHAR(128) UNIQUE NOT NULL,
  modality VARCHAR(16) NOT NULL, -- 'MR', 'CT', 'CR'
  series_count INT DEFAULT 1,
  slice_count INT DEFAULT 24,
  s3_bucket_uri TEXT NOT NULL,
  findings TEXT,
  impression TEXT
);`}</pre>
            </div>
          </div>
        </div>
      )}

      {/* Doc 4: Role-Based Access Control (RBAC) */}
      {activeDoc === 'rbac' && (
        <div className="space-y-4 pb-8">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200/80 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-500" />
              <span>Healthcare Role-Based Access Control (RBAC) Matrix</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="p-3 rounded-l-xl">Feature / Module</th>
                    <th className="p-3">Doctor</th>
                    <th className="p-3">Specialist</th>
                    <th className="p-3">Nurse</th>
                    <th className="p-3">Hospital Admin</th>
                    <th className="p-3 rounded-r-xl">Super Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {[
                    { feat: 'View Patient 360° EHR', doc: 'Full', spec: 'Assigned', nurse: 'Floor', adm: 'De-Identified', super: 'Audit Log' },
                    { feat: 'Digital Rx Prescriptions', doc: 'Write/Sign', spec: 'Write/Sign', nurse: 'Administer Only', adm: 'No Access', super: 'No Access' },
                    { feat: 'DICOM PACS & Pencil Annotation', doc: 'Full', spec: 'Full', nurse: 'Read Only', adm: 'Metadata Only', super: 'Storage Config' },
                    { feat: 'Specialist Referral Creation', doc: 'Create/Track', spec: 'Accept/Review', nurse: 'View Status', adm: 'Audit', super: 'Audit' },
                    { feat: 'Telemedicine Video Consultation', doc: 'Host/Join', spec: 'Host/Join', nurse: 'Join Bedside', adm: 'Monitor Capacity', super: 'License Mgmt' },
                    { feat: 'Emergency Code Blue Dispatch', doc: 'Trigger/ACLS', spec: 'Respond', nurse: 'Trigger Bedside', adm: 'Notify Network', super: 'Telemetry Logs' },
                  ].map((row, i) => (
                    <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                      <td className="p-3 font-bold text-slate-900 dark:text-white">{row.feat}</td>
                      <td className="p-3 text-emerald-600 font-semibold">{row.doc}</td>
                      <td className="p-3 text-[#1a504c] dark:text-[#85d5cc] font-semibold">{row.spec}</td>
                      <td className="p-3 text-teal-600 font-semibold">{row.nurse}</td>
                      <td className="p-3 text-slate-500">{row.adm}</td>
                      <td className="p-3 text-indigo-500 font-semibold">{row.super}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Doc 5: HIPAA & Security Specifications */}
      {activeDoc === 'security' && (
        <div className="space-y-4 pb-8">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200/80 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-indigo-500" />
              <span>HIPAA Security Rule & Technical Safeguard Checklist</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {[
                { title: 'Data at Rest Encryption', desc: 'AES-256 GCM encryption on all PostgreSQL partitions, S3 DICOM buckets, and local iPad CoreData / IndexedDB caches.' },
                { title: 'Data in Transit Encryption', desc: 'TLS 1.3 enforced for HTTPS API requests and DTLS-SRTP for all live WebRTC audio/video consultations.' },
                { title: 'Apple Biometric Trust Verification', desc: 'Secure Enclave backed Face ID / Touch ID validation required on app resumption and session unlock.' },
                { title: 'Comprehensive Audit Logging', desc: 'Every clinical chart view, export, DICOM slice download, and prescription generation is immutably signed to audit stream.' },
              ].map((item, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>{item.title}</span>
                  </span>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
