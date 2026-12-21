import React, { useState } from 'react';
import { 
  TrendingUp, 
  Users, 
  Activity, 
  DollarSign, 
  Calendar, 
  Award, 
  Share2, 
  Bed, 
  BarChart3, 
  PieChart, 
  ArrowUpRight, 
  ArrowDownRight,
  ShieldCheck,
  Building2
} from 'lucide-react';
import { UserRole } from '../../types';

interface AnalyticsModuleProps {
  currentRole: UserRole;
  isDarkMode: boolean;
}

export const AnalyticsModule: React.FC<AnalyticsModuleProps> = ({ currentRole, isDarkMode }) => {
  const [tab, setTab] = useState<'doctor' | 'hospital'>('doctor');

  return (
    <div className="h-full flex flex-col space-y-4 overflow-y-auto pr-1">
      
      {/* Top Header */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#1a504c] dark:text-[#85d5cc]" />
              <span>Enterprise Clinical & Operational Intelligence</span>
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300">
              Real-Time BI
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Benchmarks across patient recovery, bed utilization, follow-up compliance, and revenue cycle
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex items-center gap-1 bg-[#edf3f2] dark:bg-[#1a2524] p-1 rounded-full border border-[#dbe5e3] dark:border-[#2b3a38]">
          <button
            onClick={() => setTab('doctor')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              tab === 'doctor' 
                ? 'bg-[#1a504c] text-white shadow-xs' 
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Doctor Performance
          </button>
          <button
            onClick={() => setTab('hospital')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              tab === 'hospital' 
                ? 'bg-[#1a504c] text-white shadow-xs' 
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Hospital & Network Ops
          </button>
        </div>
      </div>

      {tab === 'doctor' && (
        <div className="space-y-4 pb-8">
          {/* Doctor KPI Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { label: 'Active Inpatients Managed', val: '42', change: '+12% MoM', isPos: true },
              { label: 'Average Recovery Time', val: '4.8 Days', change: '-0.6 Days', isPos: true },
              { label: 'Follow-up Compliance', val: '94.2%', change: '+3.1%', isPos: true },
              { label: 'Specialist Referrals Sent', val: '28', change: '8 Accepted', isPos: true },
              { label: 'Telehealth Completed', val: '116', change: '4.9★ Rating', isPos: true },
            ].map((kpi, idx) => (
              <div key={idx} className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200/80 dark:border-slate-800">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  {kpi.label}
                </span>
                <span className="text-2xl font-black font-mono text-slate-900 dark:text-white block">
                  {kpi.val}
                </span>
                <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-0.5">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>{kpi.change}</span>
                </span>
              </div>
            ))}
          </div>

          {/* Recovery Trend Chart */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Monthly Patient Recovery Rate (%)
              </h3>
              <div className="h-44 flex items-end justify-between gap-3 pt-6 pb-2 border-b border-slate-100 dark:border-slate-800">
                {[
                  { month: 'May', val: 78 },
                  { month: 'Jun', val: 82 },
                  { month: 'Jul', val: 86 },
                  { month: 'Aug', val: 89 },
                  { month: 'Sep', val: 93 },
                  { month: 'Oct', val: 96 },
                ].map((bar, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-[10px] font-mono font-bold text-slate-600 dark:text-slate-400">{bar.val}%</span>
                    <div 
                      className="w-full bg-gradient-to-t from-blue-600 to-sky-400 rounded-t-lg transition-all"
                      style={{ height: `${bar.val}%` }}
                    />
                    <span className="text-[11px] font-semibold text-slate-500">{bar.month}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Consultation Case Distribution
              </h3>
              <div className="space-y-3 pt-2">
                {[
                  { label: 'Cardiology & Heart Failure', pct: 45, color: 'bg-rose-500' },
                  { label: 'Neurosurgery & Stroke Follow-up', pct: 25, color: 'bg-blue-500' },
                  { label: 'Pulmonary / Sleep Apnea CPAP', pct: 18, color: 'bg-teal-500' },
                  { label: 'Elective Telehealth Checkups', pct: 12, color: 'bg-amber-500' },
                ].map((item, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span>{item.label}</span>
                      <span className="font-mono">{item.pct}%</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div className={`h-full ${item.color}`} style={{ width: `${item.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'hospital' && (
        <div className="space-y-4 pb-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Hospital Bed Occupancy', val: '88.4%', sub: '412 / 466 Beds Active' },
              { label: 'Average ER Wait Time', val: '14 Mins', sub: 'Trauma Triage Level 1' },
              { label: 'Monthly Inpatient Admissions', val: '1,420', sub: '+8.4% vs Previous Month' },
              { label: 'Revenue Realization', val: '$4.28M', sub: 'Medicare & Private Insurance' },
            ].map((stat, i) => (
              <div key={i} className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-xs border border-slate-200/80 dark:border-slate-800">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  {stat.label}
                </span>
                <span className="text-2xl font-black font-mono text-slate-900 dark:text-white block">
                  {stat.val}
                </span>
                <span className="text-[11px] text-slate-500 mt-1 block">
                  {stat.sub}
                </span>
              </div>
            ))}
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Department Performance Matrix (Royal Melbourne Hospital Network)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="p-3 rounded-l-xl">Department</th>
                    <th className="p-3">Bed Capacity</th>
                    <th className="p-3">Current Census</th>
                    <th className="p-3">Avg Stay</th>
                    <th className="p-3">Recovery Index</th>
                    <th className="p-3 rounded-r-xl">Staff On-Duty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {[
                    { dept: 'Cardiology & CVICU', cap: '64 Beds', census: '58 (90%)', stay: '3.8 Days', rec: '96.2%', staff: '24 Clinicians' },
                    { dept: 'Neurosurgery & Stroke Unit', cap: '48 Beds', census: '42 (87%)', stay: '5.2 Days', rec: '94.0%', staff: '18 Clinicians' },
                    { dept: 'General Medicine & Inpatient Wards', cap: '180 Beds', census: '162 (90%)', stay: '4.1 Days', rec: '95.1%', staff: '46 Clinicians' },
                    { dept: 'Pediatric Pulmonary', cap: '32 Beds', census: '22 (68%)', stay: '2.9 Days', rec: '98.5%', staff: '12 Clinicians' },
                  ].map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                      <td className="p-3 font-bold text-slate-900 dark:text-white">{row.dept}</td>
                      <td className="p-3">{row.cap}</td>
                      <td className="p-3 font-mono font-bold text-[#1a504c] dark:text-[#85d5cc]">{row.census}</td>
                      <td className="p-3 font-mono">{row.stay}</td>
                      <td className="p-3 font-mono text-emerald-600 font-bold">{row.rec}</td>
                      <td className="p-3 text-slate-500">{row.staff}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
