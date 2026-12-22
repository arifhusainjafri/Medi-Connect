import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import {
  AIAssistantAnalysis,
  Appointment,
  CaseChannel,
  CaseMessage,
  ClinicalNote,
  EmergencyCase,
  Patient,
  Prescription,
  Referral,
  UserProfile,
  UserRole,
} from '../types';
import * as db from '../services/database';

interface DatabaseContextValue {
  isConfigured: boolean;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
  refreshAll: () => Promise<void>;

  userProfiles: UserProfile[];
  getProfileForRole: (role: UserRole) => UserProfile;

  patients: Patient[];
  addPatient: (patient: Omit<Patient, 'id'>) => Promise<Patient>;
  editPatient: (id: string, updates: Partial<Patient>) => Promise<Patient>;
  removePatient: (id: string) => Promise<void>;
  updateVitals: (patient: Patient, newVitals: Partial<Patient['vitals']>) => Promise<Patient>;
  addPatientNote: (patient: Patient, note: ClinicalNote) => Promise<Patient>;

  referrals: Referral[];
  addReferral: (referral: Omit<Referral, 'id'>) => Promise<Referral>;
  setReferralStatus: (id: string, status: Referral['status']) => Promise<Referral>;
  removeReferral: (id: string) => Promise<void>;

  appointments: Appointment[];
  addAppointment: (appointment: Omit<Appointment, 'id'>) => Promise<Appointment>;
  setAppointmentStatus: (id: string, status: Appointment['status']) => Promise<Appointment>;
  removeAppointment: (id: string) => Promise<void>;

  prescriptions: Prescription[];
  addPrescription: (rx: Omit<Prescription, 'id' | 'createdAt'>) => Promise<Prescription>;
  removePrescription: (id: string) => Promise<void>;

  channels: CaseChannel[];
  messagesByChannel: Record<string, CaseMessage[]>;
  loadMessages: (channelId: string) => Promise<CaseMessage[]>;
  addChannel: (channel: Omit<CaseChannel, 'id'>) => Promise<CaseChannel>;
  removeChannel: (id: string) => Promise<void>;
  sendMessage: (message: Omit<CaseMessage, 'id'>) => Promise<CaseMessage>;
  removeMessage: (id: string, channelId: string) => Promise<void>;

  emergencyCases: EmergencyCase[];
  addEmergencyCase: (emergency: Omit<EmergencyCase, 'id'>) => Promise<EmergencyCase>;
  setEmergencyCaseStatus: (id: string, status: EmergencyCase['status']) => Promise<EmergencyCase>;
  removeEmergencyCase: (id: string) => Promise<void>;

  loadAiAnalysis: (patientId: string) => Promise<AIAssistantAnalysis | null>;
  saveAiAnalysis: (analysis: AIAssistantAnalysis) => Promise<AIAssistantAnalysis>;
}

const DatabaseContext = createContext<DatabaseContextValue | undefined>(undefined);

export const DatabaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user: authUser, directoryUsers, isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [userProfiles, setUserProfiles] = useState<UserProfile[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [channels, setChannels] = useState<CaseChannel[]>([]);
  const [messagesByChannel, setMessagesByChannel] = useState<Record<string, CaseMessage[]>>({});
  const [emergencyCases, setEmergencyCases] = useState<EmergencyCase[]>([]);

  const clearError = useCallback(() => setError(null), []);

  useEffect(() => {
    setUserProfiles(directoryUsers);
  }, [directoryUsers]);

  const refreshAll = useCallback(async () => {
    if (!isSupabaseConfigured || !isAuthenticated) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const [pats, refs, apts, rxs, chans, ems] = await Promise.all([
        db.fetchPatients(),
        db.fetchReferrals(),
        db.fetchAppointments(),
        db.fetchPrescriptions(),
        db.fetchCaseChannels(),
        db.fetchEmergencyCases(),
      ]);
      setPatients(pats);
      setReferrals(refs);
      setAppointments(apts);
      setPrescriptions(rxs);
      setChannels(chans);
      setEmergencyCases(ems);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect to Supabase.');
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshAll();
    } else {
      setPatients([]);
      setReferrals([]);
      setAppointments([]);
      setPrescriptions([]);
      setChannels([]);
      setMessagesByChannel({});
      setEmergencyCases([]);
    }
  }, [isAuthenticated, refreshAll]);

  // Subscribe to Supabase Realtime updates across core clinical tables
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !isAuthenticated) return;

    const client = supabase;
    const channel = client
      .channel('mediconnect-live-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'patients' }, () => {
        db.fetchPatients().then(setPatients).catch(() => {});
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'referrals' }, () => {
        db.fetchReferrals().then(setReferrals).catch(() => {});
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'appointments' }, () => {
        db.fetchAppointments().then(setAppointments).catch(() => {});
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'prescriptions' }, () => {
        db.fetchPrescriptions().then(setPrescriptions).catch(() => {});
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'case_channels' }, () => {
        db.fetchCaseChannels().then(setChannels).catch(() => {});
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'case_messages' }, (payload) => {
        const record = (payload.new || payload.old) as { channel_id?: string } | null;
        const chanId = record?.channel_id;
        if (chanId) {
          db.fetchCaseMessages(chanId)
            .then((msgs) => setMessagesByChannel((prev) => ({ ...prev, [chanId]: msgs })))
            .catch(() => {});
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'emergency_cases' }, () => {
        db.fetchEmergencyCases().then(setEmergencyCases).catch(() => {});
      })
      .subscribe();

    return () => {
      client.removeChannel(channel);
    };
  }, [isAuthenticated]);

  const getProfileForRole = useCallback(
    (role: UserRole): UserProfile => {
      if (authUser && authUser.role === role) return authUser;
      if (authUser) return authUser;
      return (
        userProfiles.find((u) => u.role === role) ||
        userProfiles[0] ||
        db.createEmptyRoleProfile(role)
      );
    },
    [authUser, userProfiles]
  );

  // Patients
  const addPatient = useCallback(async (input: Omit<Patient, 'id'>) => {
    const created = await db.createPatient(input);
    setPatients((prev) => [created, ...prev.filter((p) => p.id !== created.id)]);
    return created;
  }, []);

  const editPatient = useCallback(async (id: string, updates: Partial<Patient>) => {
    const updated = await db.updatePatient(id, updates);
    setPatients((prev) => prev.map((p) => (p.id === id ? updated : p)));
    return updated;
  }, []);

  const removePatient = useCallback(async (id: string) => {
    await db.deletePatient(id);
    setPatients((prev) => prev.filter((p) => p.id !== id));
    setReferrals((prev) => prev.filter((r) => r.patientId !== id));
    setAppointments((prev) => prev.filter((a) => a.patientId !== id));
    setPrescriptions((prev) => prev.filter((rx) => rx.patientId !== id));
    setChannels((prev) => prev.filter((c) => c.patientId !== id));
    setEmergencyCases((prev) => prev.filter((e) => e.patientId !== id));
  }, []);

  const updateVitals = useCallback(async (patient: Patient, newVitals: Partial<Patient['vitals']>) => {
    const updated = await db.updatePatientVitals(patient, newVitals);
    setPatients((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    return updated;
  }, []);

  const addPatientNote = useCallback(async (patient: Patient, note: ClinicalNote) => {
    const updated = await db.appendPatientNote(patient, note);
    setPatients((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    return updated;
  }, []);

  // Referrals
  const addReferral = useCallback(async (input: Omit<Referral, 'id'>) => {
    const created = await db.createReferral(input);
    setReferrals((prev) => [created, ...prev.filter((r) => r.id !== created.id)]);
    return created;
  }, []);

  const setReferralStatus = useCallback(async (id: string, status: Referral['status']) => {
    const updated = await db.updateReferralStatus(id, status);
    setReferrals((prev) => prev.map((r) => (r.id === id ? updated : r)));
    return updated;
  }, []);

  const removeReferral = useCallback(async (id: string) => {
    await db.deleteReferral(id);
    setReferrals((prev) => prev.filter((r) => r.id !== id));
  }, []);

  // Appointments
  const addAppointment = useCallback(async (input: Omit<Appointment, 'id'>) => {
    const created = await db.createAppointment(input);
    setAppointments((prev) => [...prev.filter((a) => a.id !== created.id), created]);
    return created;
  }, []);

  const setAppointmentStatus = useCallback(async (id: string, status: Appointment['status']) => {
    const updated = await db.updateAppointmentStatus(id, status);
    setAppointments((prev) => prev.map((a) => (a.id === id ? updated : a)));
    return updated;
  }, []);

  const removeAppointment = useCallback(async (id: string) => {
    await db.deleteAppointment(id);
    setAppointments((prev) => prev.filter((a) => a.id !== id));
  }, []);

  // Prescriptions
  const addPrescription = useCallback(async (input: Omit<Prescription, 'id' | 'createdAt'>) => {
    const created = await db.createPrescription(input);
    setPrescriptions((prev) => [created, ...prev.filter((rx) => rx.id !== created.id)]);
    return created;
  }, []);

  const removePrescription = useCallback(async (id: string) => {
    await db.deletePrescription(id);
    setPrescriptions((prev) => prev.filter((rx) => rx.id !== id));
  }, []);

  // Channels & Messages
  const loadMessages = useCallback(async (channelId: string) => {
    const msgs = await db.fetchCaseMessages(channelId);
    setMessagesByChannel((prev) => ({ ...prev, [channelId]: msgs }));
    return msgs;
  }, []);

  const addChannel = useCallback(async (input: Omit<CaseChannel, 'id'>) => {
    const created = await db.createCaseChannel(input);
    setChannels((prev) => [created, ...prev.filter((c) => c.id !== created.id)]);
    return created;
  }, []);

  const removeChannel = useCallback(async (id: string) => {
    await db.deleteCaseChannel(id);
    setChannels((prev) => prev.filter((c) => c.id !== id));
    setMessagesByChannel((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  }, []);

  const sendMessage = useCallback(async (input: Omit<CaseMessage, 'id'>) => {
    const created = await db.createCaseMessage(input);
    setMessagesByChannel((prev) => {
      const existing = prev[input.channelId] || [];
      return {
        ...prev,
        [input.channelId]: [...existing.filter((m) => m.id !== created.id), created],
      };
    });
    setChannels((prev) =>
      prev.map((c) =>
        c.id === input.channelId
          ? { ...c, lastMessage: created.content, lastMessageTime: created.timestamp }
          : c
      )
    );
    return created;
  }, []);

  const removeMessage = useCallback(async (id: string, channelId: string) => {
    await db.deleteCaseMessage(id);
    setMessagesByChannel((prev) => ({
      ...prev,
      [channelId]: (prev[channelId] || []).filter((m) => m.id !== id),
    }));
  }, []);

  // Emergency Cases
  const addEmergencyCase = useCallback(async (input: Omit<EmergencyCase, 'id'>) => {
    const created = await db.createEmergencyCase(input);
    setEmergencyCases((prev) => [created, ...prev.filter((e) => e.id !== created.id)]);
    return created;
  }, []);

  const setEmergencyCaseStatus = useCallback(async (id: string, status: EmergencyCase['status']) => {
    const updated = await db.updateEmergencyCaseStatus(id, status);
    setEmergencyCases((prev) => prev.map((e) => (e.id === id ? updated : e)));
    return updated;
  }, []);

  const removeEmergencyCase = useCallback(async (id: string) => {
    await db.deleteEmergencyCase(id);
    setEmergencyCases((prev) => prev.filter((e) => e.id !== id));
  }, []);

  // AI Analyses
  const loadAiAnalysis = useCallback(async (patientId: string) => {
    return db.fetchAiAnalysis(patientId);
  }, []);

  const saveAiAnalysis = useCallback(async (analysis: AIAssistantAnalysis) => {
    return db.upsertAiAnalysis(analysis);
  }, []);

  return (
    <DatabaseContext.Provider
      value={{
        isConfigured: isSupabaseConfigured,
        isLoading,
        error,
        clearError,
        refreshAll,
        userProfiles,
        getProfileForRole,
        patients,
        addPatient,
        editPatient,
        removePatient,
        updateVitals,
        addPatientNote,
        referrals,
        addReferral,
        setReferralStatus,
        removeReferral,
        appointments,
        addAppointment,
        setAppointmentStatus,
        removeAppointment,
        prescriptions,
        addPrescription,
        removePrescription,
        channels,
        messagesByChannel,
        loadMessages,
        addChannel,
        removeChannel,
        sendMessage,
        removeMessage,
        emergencyCases,
        addEmergencyCase,
        setEmergencyCaseStatus,
        removeEmergencyCase,
        loadAiAnalysis,
        saveAiAnalysis,
      }}
    >
      {children}
    </DatabaseContext.Provider>
  );
};

export function useDatabase(): DatabaseContextValue {
  const ctx = useContext(DatabaseContext);
  if (!ctx) {
    throw new Error('useDatabase must be used within a DatabaseProvider');
  }
  return ctx;
}
