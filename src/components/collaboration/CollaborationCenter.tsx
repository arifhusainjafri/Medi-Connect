import React, { useState } from 'react';
import { 
  MessageSquare, 
  Phone, 
  Video, 
  Send, 
  Mic, 
  Paperclip, 
  Smile, 
  Search, 
  AtSign, 
  Layers, 
  Clock, 
  CheckCircle2, 
  UserCheck, 
  FileText, 
  Sparkles,
  Play,
  Share2
} from 'lucide-react';
import { CaseChannel, CaseMessage, Patient, UserRole } from '../../types';
import { MOCK_CHANNELS, MOCK_MESSAGES, MOCK_PATIENTS } from '../../data/mockData';
import { sounds } from '../../utils/audio';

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
  isDarkMode,
}) => {
  const [channels, setChannels] = useState<CaseChannel[]>(MOCK_CHANNELS);
  const [activeChannelId, setActiveChannelId] = useState<string>(
    selectedPatientId === 'pat-ahbp014' ? 'chan-elena-gomez' : 'chan-alex-murphy'
  );
  const [messages, setMessages] = useState<Record<string, CaseMessage[]>>(MOCK_MESSAGES);
  const [inputText, setInputText] = useState('');
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const currentChannel = channels.find((c) => c.id === activeChannelId) || channels[0];
  const channelMessages = messages[activeChannelId] || [];

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMessage: CaseMessage = {
      id: `msg-${Date.now()}`,
      channelId: activeChannelId,
      authorId: 'u-me',
      authorName: currentRole === 'doctor' ? 'Dr. Louisa Callaghan' : currentRole === 'specialist' ? 'Dr. Marcus Vance' : 'Elena Rostova, RN',
      authorRole: currentRole === 'doctor' ? 'Consultant Cardiologist' : currentRole === 'specialist' ? 'Chief Neurosurgeon' : 'Lead ICU Nurse',
      authorAvatar: currentRole === 'doctor' 
        ? 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=300&q=80'
        : 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=300&q=80',
      content: inputText,
      timestamp: 'Just now',
      reactions: [],
      mentions: inputText.includes('@') ? ['Specialist Team'] : [],
    };

    setMessages((prev) => ({
      ...prev,
      [activeChannelId]: [...(prev[activeChannelId] || []), newMessage],
    }));

    setInputText('');
    sounds.playBiometricSuccess();
  };

  const handleSendVoiceNote = () => {
    setIsRecordingVoice(true);
    sounds.playHeartbeat();

    setTimeout(() => {
      setIsRecordingVoice(false);
      const voiceMsg: CaseMessage = {
        id: `msg-${Date.now()}`,
        channelId: activeChannelId,
        authorId: 'u-me',
        authorName: 'Dr. Louisa Callaghan',
        authorRole: 'Consultant Cardiologist',
        authorAvatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=300&q=80',
        content: 'Clinical Voice Note: Recorded during morning bedside ward rounds regarding patient telemetry adjustment.',
        timestamp: 'Just now',
        reactions: [{ emoji: '🎧', count: 1, users: ['Elena Rostova, RN'] }],
        isVoiceNote: true,
        voiceDuration: '0:38',
      };

      setMessages((prev) => ({
        ...prev,
        [activeChannelId]: [...(prev[activeChannelId] || []), voiceMsg],
      }));
      sounds.playBiometricSuccess();
    }, 1800);
  };

  const activePatient = MOCK_PATIENTS.find((p) => p.id === currentChannel?.patientId) || MOCK_PATIENTS[0];

  return (
    <div className="h-full flex rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
      
      {/* Left Sidebar: Case Discussion Channels & Patients (Teams Style) */}
      <div className="w-80 border-r border-slate-200 dark:border-slate-800 flex flex-col bg-slate-50/70 dark:bg-slate-900/60 shrink-0">
        
        {/* Header & Search */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-blue-600 dark:text-sky-400" />
              <span>Case Discussions</span>
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">
              3 Active
            </span>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cases, doctors..."
              className="w-full pl-8 pr-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:ring-1 focus:ring-[#1a504c]"
            />
          </div>
        </div>

        {/* Channels List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {channels.map((chan) => {
            const isSelected = chan.id === activeChannelId;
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
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    isSelected ? 'bg-[#236560] text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}>
                    {chan.department.split('/')[0]}
                  </span>
                  {chan.isUrgent && (
                    <span className="text-[10px] font-bold text-rose-500 uppercase tracking-wider">
                      URGENT STAT
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Team Availability Footer */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>4 Doctors On-Call</span>
          </span>
          <button onClick={() => sounds.playCallChime()} className="text-[#1a504c] dark:text-[#85d5cc] hover:underline cursor-pointer">
            Roster
          </button>
        </div>

      </div>

      {/* Main Conversation Window */}
      <div className="flex-1 flex flex-col bg-white dark:bg-slate-900">
        
        {/* Channel Header with Direct Call & Video Buttons */}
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
              <span>Care Team Participants:</span>
              <div className="flex -space-x-1.5 overflow-hidden ml-1">
                {currentChannel.participants.map((p, i) => (
                  <img
                    key={i}
                    src={p.avatar}
                    alt={p.name}
                    className="inline-block h-5 w-5 rounded-full ring-2 ring-white dark:ring-slate-900 object-cover"
                    title={p.name}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Quick Actions (Audio / Video / DICOM) */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => sounds.playCallChime()}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition"
              title="Start Audio Conference"
            >
              <Phone className="w-4 h-4 text-emerald-500" />
            </button>

            <button
              onClick={() => onStartVideoConsult(activePatient)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1a504c] hover:bg-[#236560] text-white text-xs font-semibold shadow-xs transition cursor-pointer"
            >
              <Video className="w-4 h-4" />
              <span>Launch Video Consult</span>
            </button>

            <button
              onClick={() => onOpenDicomViewer()}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition cursor-pointer"
              title="Open Attached DICOM"
            >
              <Layers className="w-4 h-4 text-[#1a504c] dark:text-[#85d5cc]" />
            </button>
          </div>
        </div>

        {/* Message Thread History */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {channelMessages.map((msg) => (
            <div key={msg.id} className="flex items-start gap-3 group">
              <img
                src={msg.authorAvatar}
                alt={msg.authorName}
                className="w-9 h-9 rounded-xl object-cover shrink-0 mt-0.5"
              />

              <div className="flex-1 max-w-2xl">
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {msg.authorName}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {msg.authorRole} • {msg.timestamp}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                  
                  {/* Mentions highlighting */}
                  {msg.content}

                  {/* Attached DICOM Series */}
                  {msg.attachments && (
                    <div className="mt-2.5 pt-2.5 border-t border-slate-200 dark:border-slate-700 space-y-1.5">
                      {msg.attachments.map((att) => (
                        <div
                          key={att.id}
                          onClick={() => onOpenDicomViewer()}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#1a504c] cursor-pointer transition"
                        >
                          <div className="flex items-center gap-2">
                            <Layers className="w-4 h-4 text-[#1a504c] dark:text-[#85d5cc]" />
                            <span className="font-semibold text-slate-900 dark:text-white">{att.name}</span>
                            <span className="text-[10px] text-slate-400">({att.size})</span>
                          </div>
                          <span className="text-[11px] font-bold text-[#1a504c] dark:text-[#85d5cc]">
                            Launch DICOM Viewer →
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Voice Note Audio Bar */}
                  {msg.isVoiceNote && (
                    <div className="mt-2 p-2.5 rounded-xl bg-[#1a504c]/10 dark:bg-[#1a504c]/20 border border-[#1a504c]/20 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => sounds.playBiometricSuccess()}
                          className="w-7 h-7 rounded-full bg-[#1a504c] text-white flex items-center justify-center shadow-xs"
                        >
                          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                        </button>
                        <span className="font-mono text-xs text-[#1a504c] dark:text-[#85d5cc] font-semibold">
                          Voice Dictation ({msg.voiceDuration})
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="w-1 h-3 bg-[#1a504c] dark:bg-[#85d5cc] rounded-full animate-pulse"></span>
                        <span className="w-1 h-5 bg-[#1a504c] dark:bg-[#85d5cc] rounded-full animate-pulse"></span>
                        <span className="w-1 h-2 bg-[#1a504c] dark:bg-[#85d5cc] rounded-full animate-pulse"></span>
                        <span className="w-1 h-4 bg-[#1a504c] dark:bg-[#85d5cc] rounded-full animate-pulse"></span>
                      </div>
                    </div>
                  )}

                  {/* Reactions */}
                  {msg.reactions && msg.reactions.length > 0 && (
                    <div className="flex items-center gap-1.5 mt-2">
                      {msg.reactions.map((r, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-xs font-medium cursor-pointer"
                        >
                          <span>{r.emoji}</span>
                          <span className="text-[10px]">{r.count}</span>
                        </span>
                      ))}
                    </div>
                  )}

                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Message Input Box with Tags, Attachments, and Voice Notes */}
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
                {/* Voice Note Button */}
                <button
                  type="button"
                  onClick={handleSendVoiceNote}
                  className={`p-2 rounded-lg transition ${
                    isRecordingVoice ? 'bg-rose-500 text-white animate-pulse' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                  }`}
                  title="Record Clinical Voice Note"
                >
                  <Mic className="w-4 h-4" />
                </button>

                {/* Attach File / DICOM */}
                <button
                  type="button"
                  onClick={() => onOpenDicomViewer()}
                  className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  title="Attach DICOM or Lab Report"
                >
                  <Paperclip className="w-4 h-4" />
                </button>

                {/* Send Button */}
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="p-2.5 rounded-full bg-[#1a504c] disabled:opacity-40 text-white transition hover:bg-[#256661] cursor-pointer shadow-xs"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
              <div className="flex items-center gap-2">
                <span>Quick Tags:</span>
                <button
                  type="button"
                  onClick={() => setInputText((t) => `${t} @Dr. Marcus Vance `)}
                  className="hover:text-blue-500 underline"
                >
                  @Dr. Marcus Vance
                </button>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => setInputText((t) => `${t} @Cardiology `)}
                  className="hover:text-blue-500 underline"
                >
                  @Cardiology
                </button>
              </div>
              <span>End-to-End Encrypted Medical Channel</span>
            </div>
          </form>
        </div>

      </div>

    </div>
  );
};
