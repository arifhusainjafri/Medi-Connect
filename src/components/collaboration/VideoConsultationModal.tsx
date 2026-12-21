import React, { useState, useEffect } from 'react';
import { 
  Mic, 
  MicOff, 
  Video as VideoIcon, 
  VideoOff, 
  PhoneOff, 
  Share2, 
  MessageSquare, 
  Users, 
  Settings, 
  Sparkles, 
  Circle, 
  PenTool, 
  MousePointer, 
  Maximize2,
  Minimize2,
  Volume2,
  FileText,
  Activity,
  CheckCircle2,
  Camera
} from 'lucide-react';
import { Patient, UserRole } from '../../types';
import { sounds } from '../../utils/audio';

interface VideoConsultationModalProps {
  patient: Patient;
  currentRole: UserRole;
  onClose: () => void;
  isDarkMode: boolean;
}

export const VideoConsultationModal: React.FC<VideoConsultationModalProps> = ({
  patient,
  currentRole,
  onClose,
  isDarkMode,
}) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isRecording, setIsRecording] = useState(true);
  const [isSharingScreen, setIsSharingScreen] = useState(true); // Default sharing DICOM MRI!
  const [virtualBg, setVirtualBg] = useState<'none' | 'hospital' | 'blur'>('blur');
  const [annotationTool, setAnnotationTool] = useState<'pointer' | 'pen'>('pointer');
  const [pointerPos, setPointerPos] = useState({ x: 50, y: 50 });
  const [recordingSeconds, setRecordingSeconds] = useState(145);
  const [activeSidePanel, setActiveSidePanel] = useState<'chat' | 'participants' | 'notes' | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [liveChat, setLiveChat] = useState([
    { author: 'Dr. Marcus Vance', text: 'Telemetry HR is down to 98 BPM with IV saline.', time: '10:32 AM' },
    { author: 'Elena Rostova, RN', text: 'Echocardiogram team is standing by.', time: '10:33 AM' },
  ]);

  useEffect(() => {
    sounds.playCallChime();
    const interval = setInterval(() => {
      setRecordingSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const participants = [
    {
      name: 'Dr. Louisa Callaghan',
      role: 'Attending Cardiologist',
      avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=300&q=80',
      isMe: currentRole === 'doctor',
      isSpeaking: true,
    },
    {
      name: 'Dr. Marcus Vance',
      role: 'Interventional Neurosurgeon',
      avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=300&q=80',
      isMe: currentRole === 'specialist',
      isSpeaking: false,
    },
    {
      name: 'Elena Rostova, RN',
      role: 'Lead ICU Nurse',
      avatar: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=300&q=80',
      isMe: currentRole === 'nurse',
      isSpeaking: false,
    },
    {
      name: `${patient.name} (Patient)`,
      role: `Bedside Telehealth • Room ${patient.room.split('-')[0]}`,
      avatar: patient.avatar,
      isMe: false,
      isSpeaking: false,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col text-white animate-fade-in select-none">
      
      {/* Top Telemedicine Bar */}
      <div className="h-14 bg-slate-950/80 px-6 border-b border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <h2 className="text-sm font-bold text-white tracking-wide">
              Case Consultation: {patient.name} (MRN: {patient.mrn})
            </h2>
          </div>

          <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-900/60 text-blue-300 border border-blue-700 font-mono">
            WebRTC Encrypted (AES-256)
          </span>

          {isRecording && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-rose-950/80 border border-rose-800 text-rose-400 text-xs font-mono">
              <Circle className="w-2.5 h-2.5 fill-current animate-ping" />
              <span>REC {formatTime(recordingSeconds)}</span>
            </div>
          )}
        </div>

        {/* Telemetry live ticker in call */}
        <div className="hidden md:flex items-center gap-4 text-xs font-mono text-slate-300">
          <span className="flex items-center gap-1">
            <Activity className="w-3.5 h-3.5 text-rose-500" />
            <span>HR: {patient.vitals.heartRate} BPM</span>
          </span>
          <span>•</span>
          <span>BP: {patient.vitals.bpSystolic}/{patient.vitals.bpDiastolic}</span>
          <span>•</span>
          <span>SpO2: {patient.vitals.spo2}%</span>
        </div>
      </div>

      {/* Main Video Grid and Shared Screen View */}
      <div className="flex-1 flex overflow-hidden p-3 gap-3">
        
        {/* Central Stage: Either Shared DICOM Scan or Big Video Feed */}
        <div className="flex-1 bg-slate-900 rounded-2xl relative overflow-hidden flex flex-col border border-slate-800 shadow-2xl">
          
          {isSharingScreen ? (
            /* Screen Sharing Mode: High-Res Medical DICOM Screen with Interactive Pointer */
            <div 
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setPointerPos({
                  x: ((e.clientX - rect.left) / rect.width) * 100,
                  y: ((e.clientY - rect.top) / rect.height) * 100,
                });
              }}
              className="w-full h-full relative flex items-center justify-center bg-black cursor-crosshair group"
            >
              <img
                src="https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&w=1200&q=80"
                alt="Shared DICOM Screen"
                className="max-h-full max-w-full object-contain pointer-events-none"
              />

              {/* Shared Screen Watermark & OSD */}
              <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-sky-400 font-mono">
                <span>Dr. Louisa Callaghan is sharing: 3T Brain MRI (Axial Series)</span>
              </div>

              {/* Interactive Shared Collaborative Pointer */}
              <div 
                style={{ left: `${pointerPos.x}%`, top: `${pointerPos.y}%` }}
                className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5"
              >
                <div className="w-6 h-6 rounded-full border-2 border-amber-400 bg-amber-400/30 flex items-center justify-center animate-ping">
                  <div className="w-2 h-2 rounded-full bg-amber-400"></div>
                </div>
                <span className="text-[10px] font-bold bg-amber-500 text-slate-950 px-1.5 py-0.5 rounded shadow">
                  Dr. Callaghan's Laser
                </span>
              </div>

              {/* Share Floating Control Bar */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-slate-950/80 backdrop-blur-md px-4 py-2 rounded-xl border border-slate-700 flex items-center gap-3 text-xs">
                <span className="text-slate-400">Annotate Screen:</span>
                <button
                  onClick={() => setAnnotationTool('pointer')}
                  className={`p-1.5 rounded-lg ${annotationTool === 'pointer' ? 'bg-[#1a504c] text-white' : 'text-slate-400'}`}
                >
                  <MousePointer className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setAnnotationTool('pen')}
                  className={`p-1.5 rounded-lg ${annotationTool === 'pen' ? 'bg-amber-600 text-white' : 'text-slate-400'}`}
                >
                  <PenTool className="w-4 h-4" />
                </button>
                <span className="text-slate-600">|</span>
                <button
                  onClick={() => setIsSharingScreen(false)}
                  className="text-rose-400 hover:text-rose-300 font-medium"
                >
                  Stop Screen Share
                </button>
              </div>
            </div>
          ) : (
            /* Multi-Participant Gallery Grid */
            <div className="w-full h-full grid grid-cols-2 gap-3 p-3">
              {participants.map((p, idx) => (
                <div key={idx} className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center">
                  <img src={p.avatar} alt={p.name} className="w-full h-full object-cover opacity-90" />
                  
                  {p.isSpeaking && (
                    <div className="absolute inset-0 border-2 border-emerald-500 rounded-xl pointer-events-none"></div>
                  )}

                  <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded-md text-xs flex items-center gap-2">
                    <span className="font-semibold">{p.name}</span>
                    <span className="text-[10px] text-slate-400">{p.isMe ? '(You)' : ''}</span>
                    {p.isSpeaking && <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Participant Thumbnail Ribbon (Bottom overlay when screen share active) */}
          {isSharingScreen && (
            <div className="absolute top-4 right-4 flex flex-col gap-2 w-40">
              {participants.map((p, idx) => (
                <div key={idx} className="h-24 rounded-xl overflow-hidden bg-slate-950 border border-slate-700/80 relative shadow-lg">
                  <img src={p.avatar} alt={p.name} className="w-full h-full object-cover" />
                  <div className="absolute bottom-1 left-1 right-1 bg-black/70 px-1.5 py-0.5 rounded text-[10px] truncate text-slate-200">
                    {p.name.split(' ')[1] || p.name}
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

        {/* Right Drawer (Chat / Participants / Clinical Notes) */}
        {activeSidePanel && (
          <div className="w-80 bg-slate-900 rounded-2xl border border-slate-800 flex flex-col overflow-hidden animate-slide-left">
            <div className="p-3 border-b border-slate-800 flex items-center justify-between text-xs font-bold uppercase tracking-wider">
              <span>{activeSidePanel}</span>
              <button onClick={() => setActiveSidePanel(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            {activeSidePanel === 'chat' && (
              <div className="flex-1 flex flex-col p-3">
                <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                  {liveChat.map((msg, i) => (
                    <div key={i} className="text-xs space-y-1">
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span className="font-semibold text-blue-400">{msg.author}</span>
                        <span>{msg.time}</span>
                      </div>
                      <p className="p-2.5 rounded-xl bg-slate-800 text-slate-200">{msg.text}</p>
                    </div>
                  ))}
                </div>

                <div className="pt-2 flex gap-1.5">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Type message to team..."
                    className="flex-1 bg-slate-800 rounded-full px-4 py-2 text-xs text-white outline-none focus:ring-1 focus:ring-[#1a504c]"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && chatInput) {
                        setLiveChat((prev) => [...prev, { author: 'You', text: chatInput, time: 'Just now' }]);
                        setChatInput('');
                      }
                    }}
                  />
                  <button
                    onClick={() => {
                      if (chatInput) {
                        setLiveChat((prev) => [...prev, { author: 'You', text: chatInput, time: 'Just now' }]);
                        setChatInput('');
                      }
                    }}
                    className="px-4 py-2 bg-[#1a504c] hover:bg-[#236560] text-white rounded-full text-xs font-semibold shadow-xs cursor-pointer transition"
                  >
                    Send
                  </button>
                </div>
              </div>
            )}

            {activeSidePanel === 'participants' && (
              <div className="p-3 space-y-3 overflow-y-auto">
                {participants.map((p, i) => (
                  <div key={i} className="flex items-center gap-3 p-2 rounded-xl bg-slate-800/60">
                    <img src={p.avatar} alt={p.name} className="w-9 h-9 rounded-full object-cover" />
                    <div>
                      <h4 className="text-xs font-bold">{p.name}</h4>
                      <p className="text-[10px] text-slate-400">{p.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {/* Bottom Main Call Controls */}
      <div className="h-20 bg-slate-950 px-6 border-t border-slate-800 flex items-center justify-between shrink-0">
        
        {/* Left: Device & Background Settings */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setVirtualBg(virtualBg === 'blur' ? 'none' : 'blur')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold border transition ${
              virtualBg === 'blur' ? 'bg-slate-800 border-blue-500 text-blue-400' : 'border-slate-800 text-slate-400'
            }`}
          >
            Virtual BG: {virtualBg}
          </button>
        </div>

        {/* Center: Audio, Video, Screen Share, End Call */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`p-3.5 rounded-full transition cursor-pointer ${
              isMuted ? 'bg-rose-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-white'
            }`}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <button
            onClick={() => setIsVideoOff(!isVideoOff)}
            className={`p-3.5 rounded-full transition cursor-pointer ${
              isVideoOff ? 'bg-rose-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-white'
            }`}
            title={isVideoOff ? 'Start Video' : 'Stop Video'}
          >
            {isVideoOff ? <VideoOff className="w-5 h-5" /> : <VideoIcon className="w-5 h-5" />}
          </button>

          <button
            onClick={() => setIsSharingScreen(!isSharingScreen)}
            className={`p-3.5 rounded-full transition cursor-pointer ${
              isSharingScreen ? 'bg-[#1a504c] text-white ring-2 ring-[#85d5cc]' : 'bg-slate-800 hover:bg-slate-700 text-white'
            }`}
            title="Share DICOM / Screen"
          >
            <Share2 className="w-5 h-5" />
          </button>

          <button
            onClick={() => setIsRecording(!isRecording)}
            className={`p-3.5 rounded-full transition cursor-pointer ${
              isRecording ? 'bg-rose-950 text-rose-400 border border-rose-600' : 'bg-slate-800 hover:bg-slate-700 text-white'
            }`}
            title="Toggle Recording"
          >
            <Circle className="w-5 h-5 fill-current" />
          </button>

          <button
            onClick={() => { sounds.playCallChime(); onClose(); }}
            className="px-6 py-3.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-rose-600/30 transition cursor-pointer ml-3"
          >
            <PhoneOff className="w-4 h-4" />
            <span>Leave Consultation</span>
          </button>
        </div>

        {/* Right: Sidepanel toggles */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSidePanel(activeSidePanel === 'chat' ? null : 'chat')}
            className={`p-2.5 rounded-xl transition cursor-pointer ${activeSidePanel === 'chat' ? 'bg-[#1a504c] text-white' : 'bg-slate-800 text-slate-300'}`}
            title="Meeting Chat"
          >
            <MessageSquare className="w-4 h-4" />
          </button>

          <button
            onClick={() => setActiveSidePanel(activeSidePanel === 'participants' ? null : 'participants')}
            className={`p-2.5 rounded-xl transition cursor-pointer ${activeSidePanel === 'participants' ? 'bg-[#1a504c] text-white' : 'bg-slate-800 text-slate-300'}`}
            title="Participants"
          >
            <Users className="w-4 h-4" />
          </button>
        </div>

      </div>

    </div>
  );
};
