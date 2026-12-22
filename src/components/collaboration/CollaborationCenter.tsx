import React, { useEffect, useState } from 'react';
import {
  MessageSquare,
  Phone,
  Video,
  Send,
  Mic,
  Paperclip,
  Search,
  Layers,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import { CaseChannel, Patient, UserRole } from '../../types';
import { useDatabase } from '../../context/DataContext';
import { sounds } from '../../utils/audio';
import { Avatar } from '../common/Avatar';

interface CollaborationCenterProps {
  currentRole: UserRole;
  selectedPatientId?: string;
  onStartVideoConsult: (patient: Patient) => void;
  onOpenDicomViewer: (recordId?: string) => void;
  isDarkMode: boolean;
}

export const CollaborationCenter: React.FC<CollaborationCenterProps> = ({
  currentRole,
  selectedPatientId,
  onStartVideoConsult,
  onOpenDicomViewer,
}) => {
  const {
    patients,
    channels,
    messagesByChannel,
    loadMessages,
    addChannel,
    sendMessage,
    removeMessage,
    getProfileForRole,
    isConfigured,
    isLoading,
  } = useDatabase();

  const [activeChannelId, setActiveChannelId] = useState<string>('');
  const [inputText, setInputText] = useState('');
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateChannelOpen, setIsCreateChannelOpen] = useState(false);
  const [newChannelPatientId, setNewChannelPatientId] = useState('');
  const [newChannelTitle, setNewChannelTitle] = useState('');
  const [newChannelDept, setNewChannelDept] = useState('Cardiology');
  const [newChannelUrgent, setNewChannelUrgent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const currentUser = getProfileForRole(currentRole);

  useEffect(() => {
    if (channels.length === 0) {
      setActiveChannelId('');
      return;
    }
    const matching = selectedPatientId
      ? channels.find((c) => c.patientId === selectedPatientId)
      : undefined;
    if (matching && !activeChannelId) {
      setActiveChannelId(matching.id);
    } else if (!activeChannelId || !channels.some((c) => c.id === activeChannelId)) {
      setActiveChannelId(channels[0].id);
    }
  }, [channels, selectedPatientId, activeChannelId]);

  useEffect(() => {
    if (activeChannelId && isConfigured) {
      loadMessages(activeChannelId).catch((err) => {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to load messages.');
      });
    }
  }, [activeChannelId, isConfigured, loadMessages]);

  useEffect(() => {
    if (!newChannelPatientId && patients[0]?.id) {
      setNewChannelPatientId(patients[0].id);
    }
  }, [patients, newChannelPatientId]);

  const filteredChannels = channels.filter(
    (c) =>
      c.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const currentChannel: CaseChannel | null =
    channels.find((c) => c.id === activeChannelId) || channels[0] || null;
  const channelMessages = currentChannel ? messagesByChannel[currentChannel.id] || [] : [];
  const activePatient =
    patients.find((p) => p.id === currentChannel?.patientId) || null;

  const handleCreateChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find((p) => p.id === newChannelPatientId) || patients[0];
    if (!patient) return;

    setErrorMsg(null);
    try {
      const created = await addChannel({
        patientId: patient.id,
        patientName: patient.name,
        title: newChannelTitle.trim() || `${patient.name} Care Team`,
        department: newChannelDept.trim() || 'General',
        unreadCount: 0,
        lastMessage: 'Channel created',
        lastMessageTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isUrgent: newChannelUrgent,
        participants: [],
      });
      setActiveChannelId(created.id);
      setNewChannelTitle('');
      setNewChannelUrgent(false);
      setIsCreateChannelOpen(false);
      sounds.playBiometricSuccess();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to create channel.');
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !currentChannel) return;

    setErrorMsg(null);
    try {
      await sendMessage({
        channelId: currentChannel.id,
        authorId: currentUser.id,
        authorName: currentUser.name,
        authorRole: currentUser.title,
        authorAvatar: currentUser.avatar,
        content: inputText.trim(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        reactions: [],
        mentions: inputText.includes('@') ? ['Specialist Team'] : [],
      });
      setInputText('');
      sounds.playBiometricSuccess();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send message.');
    }
  };

  const handleSendVoiceNote = () => {
    if (!currentChannel) return;
    setIsRecordingVoice(true);
    sounds.playHeartbeat();

    setTimeout(async () => {
      setIsRecordingVoice(false);
      try {
        await sendMessage({
          channelId: currentChannel.id,
          authorId: currentUser.id,
          authorName: currentUser.name,
          authorRole: currentUser.title,
          authorAvatar: currentUser.avatar,
          content: 'Clinical Voice Note logged during bedside review.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          reactions: [],
          isVoiceNote: true,
          voiceDuration: '0:38',
        });
        sounds.playBiometricSuccess();
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to send voice note.');
      }
    }, 1200);
  };

  return (
    <div className="h-full flex rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
      {/* Left Sidebar: Case Discussion Channels */}
      <div className="w-80 border-r border-slate-200 dark:border-slate-800 flex flex-col bg-slate-50/70 dark:bg-slate-900/60 shrink-0">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#1a504c] dark:text-[#85d5cc]" />
              <span>Case Discussions</span>
            </h2>
            <button
              onClick={() => setIsCreateChannelOpen(true)}
              disabled={!isConfigured || patients.length === 0}
              className="p-1.5 rounded-full bg-[#1a504c] hover:bg-[#256661] disabled:opacity-40 text-white cursor-pointer"
              title="New Case Channel"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cases, departments..."
              className="w-full pl-8 pr-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:ring-1 focus:ring-[#1a504c]"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredChannels.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              {isLoading ? 'Loading channels...' : 'No case channels yet.'}
            </div>
          ) : (
            filteredChannels.map((chan) => {
              const isSelected = chan.id === currentChannel?.id;
              return (
                <button
                  key={chan.id}
                  onClick={() => setActiveChannelId(chan.id)}
                  className={`w-full p-3 rounded-2xl text-left transition flex flex-col gap-1 cursor-pointer ${
                    isSelected
                      ? 'bg-[#1a504c] text-white shadow-xs'
                      : 'hover:bg-slate-200/60 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold truncate ${isSelected ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                      {chan.patientName}
                    </span>
                    <span className={`text-[10px] font-mono ${isSelected ? 'text-[#c4ebe6]' : 'text-slate-400'}`}>
                      {chan.lastMessageTime}
                    </span>
                  </div>

                  <p className={`text-[11px] truncate ${isSelected ? 'text-[#c4ebe6]' : 'text-slate-500 dark:text-slate-400'}`}>
                    {chan.lastMessage}
                  </p>

                  <div className="flex items-center justify-between pt-1">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        isSelected ? 'bg-[#236560] text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {chan.department.split('/')[0]}
                    </span>
                    {chan.isUrgent && (
                      <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">
                        URGENT
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="p-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>{channels.length} Active Channel(s)</span>
          </span>
        </div>
      </div>

      {/* Main Conversation Window */}
      <div className="flex-1 flex flex-col bg-white dark:bg-slate-900">
        {currentChannel ? (
          <>
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {currentChannel.title}
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {currentChannel.department}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                  <span>Patient: {currentChannel.patientName}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => sounds.playCallChime()}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition cursor-pointer"
                  title="Start Audio Conference"
                >
                  <Phone className="w-4 h-4 text-emerald-500" />
                </button>

                {activePatient && (
                  <button
                    onClick={() => onStartVideoConsult(activePatient)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1a504c] hover:bg-[#236560] text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                  >
                    <Video className="w-4 h-4" />
                    <span>Launch Video Consult</span>
                  </button>
                )}

                <button
                  onClick={() => onOpenDicomViewer()}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition cursor-pointer"
                  title="Open DICOM Viewer"
                >
                  <Layers className="w-4 h-4 text-[#1a504c] dark:text-[#85d5cc]" />
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="mx-4 mt-3 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                {errorMsg}
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {channelMessages.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-12">
                  No messages yet in this case channel. Start the discussion below.
                </p>
              ) : (
                channelMessages.map((msg) => (
                  <div key={msg.id} className="flex items-start gap-3 group">
                    <Avatar
                      src={msg.authorAvatar}
                      name={msg.authorName}
                      className="w-9 h-9 rounded-xl shrink-0 mt-0.5"
                    />

                    <div className="flex-1 max-w-2xl">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-baseline gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            {msg.authorName}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            {msg.authorRole} • {msg.timestamp}
                          </span>
                        </div>
                        <button
                          onClick={() =>
                            removeMessage(msg.id, currentChannel.id).catch((e) =>
                              setErrorMsg(e.message)
                            )
                          }
                          className="opacity-0 group-hover:opacity-100 p-1 rounded text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                          title="Delete message"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                        {msg.content}

                        {msg.isVoiceNote && (
                          <div className="mt-2 p-2.5 rounded-xl bg-[#1a504c]/10 dark:bg-[#1a504c]/20 border border-[#1a504c]/20 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => sounds.playBiometricSuccess()}
                                className="w-7 h-7 rounded-full bg-[#1a504c] text-white flex items-center justify-center shadow-xs cursor-pointer"
                              >
                                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                              </button>
                              <span className="font-mono text-xs text-[#1a504c] dark:text-[#85d5cc] font-semibold">
                                Voice Dictation ({msg.voiceDuration || '0:38'})
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
              <form onSubmit={handleSendMessage} className="space-y-2">
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Message multidisciplinary team... (Type @ to mention specialists)"
                    className="w-full pl-4 pr-32 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#1a504c]"
                  />

                  <div className="absolute right-2 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handleSendVoiceNote}
                      className={`p-2 rounded-lg transition cursor-pointer ${
                        isRecordingVoice
                          ? 'bg-rose-500 text-white animate-pulse'
                          : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                      title="Log Clinical Voice Note"
                    >
                      <Mic className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenDicomViewer()}
                      className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                      title="Open DICOM Viewer"
                    >
                      <Paperclip className="w-4 h-4" />
                    </button>

                    <button
                      type="submit"
                      disabled={!inputText.trim()}
                      className="p-2.5 rounded-full bg-[#1a504c] disabled:opacity-40 text-white transition hover:bg-[#256661] cursor-pointer shadow-xs"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-400">
            <MessageSquare className="w-12 h-12 mb-3 opacity-30" />
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200">
              No active case discussion channel
            </h3>
            <p className="text-xs mt-1 max-w-sm">
              {patients.length === 0
                ? 'Admit a patient first, then create a multidisciplinary case discussion channel.'
                : 'Create a new channel linked to a patient to collaborate in real time.'}
            </p>
            {patients.length > 0 && isConfigured && (
              <button
                onClick={() => setIsCreateChannelOpen(true)}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1a504c] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create Case Channel</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Create Channel Modal */}
      {isCreateChannelOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
            <h3 className="text-lg font-bold mb-1">New Case Discussion Channel</h3>
            <p className="text-xs text-slate-500 mb-4">Links a real-time Supabase channel to a patient record</p>

            <form onSubmit={handleCreateChannel} className="space-y-3">
              <div>
                <label className="text-xs font-semibold">Patient</label>
                <select
                  value={newChannelPatientId}
                  onChange={(e) => setNewChannelPatientId(e.target.value)}
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (MRN: {p.mrn})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold">Channel Title</label>
                <input
                  type="text"
                  required
                  value={newChannelTitle}
                  onChange={(e) => setNewChannelTitle(e.target.value)}
                  placeholder="e.g. Ward 4B Cardiology Consult"
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-semibold">Department</label>
                <input
                  type="text"
                  value={newChannelDept}
                  onChange={(e) => setNewChannelDept(e.target.value)}
                  className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={newChannelUrgent}
                  onChange={(e) => setNewChannelUrgent(e.target.checked)}
                />
                <span>Flag channel as urgent</span>
              </label>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateChannelOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-[#1a504c] hover:bg-[#256661] text-white text-xs font-semibold cursor-pointer"
                >
                  Create Channel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
