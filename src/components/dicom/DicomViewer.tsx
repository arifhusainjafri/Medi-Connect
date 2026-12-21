import React, { useState, useRef, useEffect } from 'react';
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  Sun, 
  Sliders, 
  Maximize2, 
  SplitSquareVertical, 
  PenTool, 
  Ruler, 
  MousePointer, 
  RotateCcw, 
  Eye, 
  Sparkles, 
  Share2, 
  Download, 
  Layers, 
  ChevronLeft, 
  ChevronRight,
  Info,
  CheckCircle2
} from 'lucide-react';
import { sounds } from '../../utils/audio';

interface DicomViewerProps {
  onClose?: () => void;
  isDarkMode: boolean;
}

interface Annotation {
  id: string;
  type: 'line' | 'pencil' | 'arrow';
  points: { x: number; y: number }[];
  text?: string;
  color: string;
}

export const DicomViewer: React.FC<DicomViewerProps> = ({ onClose, isDarkMode }) => {
  // DICOM Viewer State
  const [activeSeries, setActiveSeries] = useState<'mri_brain' | 'cxr_chest' | 'ct_abdomen'>('mri_brain');
  const [currentSlice, setCurrentSlice] = useState(12);
  const totalSlices = activeSeries === 'mri_brain' ? 24 : activeSeries === 'ct_abdomen' ? 36 : 2;

  // Image manipulation parameters
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [isInverted, setIsInverted] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Tools & Annotations
  const [activeTool, setActiveTool] = useState<'pointer' | 'measure' | 'pencil' | 'pan'>('pointer');
  const [annotations, setAnnotations] = useState<Annotation[]>([
    {
      id: 'ann-1',
      type: 'line',
      points: [{ x: 260, y: 180 }, { x: 380, y: 180 }],
      text: 'Biparietal Diameter: 122.4 mm',
      color: '#00ACC1',
    },
  ]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPoints, setCurrentPoints] = useState<{ x: number; y: number }[]>([]);

  // Split Screen Comparison
  const [isCompareMode, setIsCompareMode] = useState(false);
  const [compareSlice, setCompareSlice] = useState(6);

  // AI Pathology Assistance Overlay
  const [showAiOverlay, setShowAiOverlay] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const canvasRef = useRef<HTMLDivElement>(null);

  // Sample clinical medical scan imagery
  const seriesData = {
    mri_brain: {
      title: 'Brain 3T MRI Axial T2/FLAIR',
      patient: 'Alex Murphy (AHBP009)',
      hospital: 'Royal Melbourne Hospital PACS',
      date: '2026-10-04 08:30:12',
      modality: 'MR • 3.0 Tesla • Echo Time 90ms • Repetition Time 9000ms',
      image: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&w=1000&q=80',
      compareImage: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=1000&q=80',
      aiFinding: 'No acute intracranial hemorrhage or territorial infarction detected. Symmetrical basal ganglia. Confidence: 99.4%',
    },
    cxr_chest: {
      title: 'Chest Radiography PA / Lateral',
      patient: 'Alex Murphy (AHBP009)',
      hospital: 'Royal Melbourne Hospital PACS',
      date: '2026-10-03 14:15:00',
      modality: 'CR • Digital Radiography • 120 kVp • 2.5 mAs',
      image: 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?auto=format&fit=crop&w=1000&q=80',
      compareImage: 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?auto=format&fit=crop&w=1000&q=80',
      aiFinding: 'Cardiothoracic ratio 0.53 (borderline cardiomegaly). Costophrenic angles sharp. Confidence: 96.8%',
    },
    ct_abdomen: {
      title: 'Abdomen & Pelvis CT with IV Contrast',
      patient: 'Elena Gomez (AHBP014)',
      hospital: 'Royal Melbourne Hospital PACS',
      date: '2026-10-04 11:20:05',
      modality: 'CT • 64-Slice Helical • 100 mAs • Pitch 0.9',
      image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1000&q=80',
      compareImage: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1000&q=80',
      aiFinding: 'No free peritoneal air. Hepatosplenomegaly absent. Surgical clips intact. Confidence: 98.1%',
    },
  };

  const currentData = seriesData[activeSeries];

  const handleResetFilters = () => {
    setZoom(1);
    setRotation(0);
    setBrightness(100);
    setContrast(100);
    setIsInverted(false);
    setPan({ x: 0, y: 0 });
    sounds.playBiometricSuccess();
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (activeTool === 'pan') {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    } else if (activeTool === 'pencil' || activeTool === 'measure') {
      setIsDrawing(true);
      setCurrentPoints([{ x, y }]);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (activeTool === 'pan' && isDragging) {
      setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
    } else if (isDrawing) {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setCurrentPoints((prev) => [...prev, { x, y }]);
    }
  };

  const handleMouseUp = () => {
    if (isDragging) setIsDragging(false);
    if (isDrawing) {
      setIsDrawing(false);
      if (currentPoints.length > 1) {
        if (activeTool === 'measure') {
          const p1 = currentPoints[0];
          const p2 = currentPoints[currentPoints.length - 1];
          const distPx = Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
          const mm = (distPx * 0.42).toFixed(1); // Calibration factor: 0.42mm/pixel
          setAnnotations((prev) => [
            ...prev,
            {
              id: `ann-${Date.now()}`,
              type: 'line',
              points: [p1, p2],
              text: `${mm} mm`,
              color: '#00ACC1',
            },
          ]);
        } else if (activeTool === 'pencil') {
          setAnnotations((prev) => [
            ...prev,
            {
              id: `ann-${Date.now()}`,
              type: 'pencil',
              points: currentPoints,
              color: '#FB8C00',
            },
          ]);
        }
      }
      setCurrentPoints([]);
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-950 text-white rounded-2xl overflow-hidden border border-slate-800 shadow-2xl relative select-none">
      
      {/* Top Header / PACS Series Bar */}
      <div className="bg-slate-900/90 backdrop-blur-md px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white tracking-wide">
                {currentData.title}
              </h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-900/80 text-blue-300 border border-blue-700">
                DICOM 3.0 COMPLIANT
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono">
              {currentData.patient} • {currentData.hospital} • {currentData.date}
            </p>
          </div>
        </div>

        {/* Series Switcher Tabs */}
        <div className="flex items-center gap-1.5 bg-slate-800/80 p-1 rounded-xl">
          <button
            onClick={() => { setActiveSeries('mri_brain'); setCurrentSlice(12); }}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
              activeSeries === 'mri_brain' ? 'bg-[#1a504c] text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            Brain 3T MRI
          </button>
          <button
            onClick={() => { setActiveSeries('cxr_chest'); setCurrentSlice(1); }}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
              activeSeries === 'cxr_chest' ? 'bg-[#1a504c] text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            Chest X-Ray
          </button>
          <button
            onClick={() => { setActiveSeries('ct_abdomen'); setCurrentSlice(18); }}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
              activeSeries === 'ct_abdomen' ? 'bg-[#1a504c] text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            Abdomen CT
          </button>
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowAiOverlay(!showAiOverlay)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              showAiOverlay ? 'bg-purple-600 text-white ring-2 ring-purple-400' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Assist</span>
          </button>

          <button
            onClick={() => setIsCompareMode(!isCompareMode)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              isCompareMode ? 'bg-[#1a504c] text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <SplitSquareVertical className="w-3.5 h-3.5" />
            <span>Side-by-Side</span>
          </button>

          <button
            onClick={() => { 
              sounds.playBiometricSuccess(); 
              setToastMessage('Snapshot exported with DICOM metadata tags.'); 
            }}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            title="Download Snapshot"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Toolbar Controls (Apple Pencil, Zoom, Invert, Window Level) */}
      <div className="bg-slate-900/60 px-4 py-2 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
        
        {/* Tool Selectors */}
        <div className="flex items-center gap-1 bg-slate-800/60 p-1 rounded-xl">
          <button
            onClick={() => setActiveTool('pointer')}
            className={`p-1.5 rounded-lg transition ${activeTool === 'pointer' ? 'bg-[#1a504c] text-white' : 'text-slate-400 hover:text-white'}`}
            title="Pointer / Select"
          >
            <MousePointer className="w-4 h-4" />
          </button>
          <button
            onClick={() => setActiveTool('pan')}
            className={`p-1.5 rounded-lg transition ${activeTool === 'pan' ? 'bg-[#1a504c] text-white' : 'text-slate-400 hover:text-white'}`}
            title="Pan & Move"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => setActiveTool('measure')}
            className={`p-1.5 rounded-lg transition ${activeTool === 'measure' ? 'bg-[#1a504c] text-white' : 'text-slate-400 hover:text-white'}`}
            title="Caliper Measurement (mm)"
          >
            <Ruler className="w-4 h-4" />
          </button>
          <button
            onClick={() => setActiveTool('pencil')}
            className={`p-1.5 rounded-lg transition ${activeTool === 'pencil' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'}`}
            title="Apple Pencil Annotation"
          >
            <PenTool className="w-4 h-4" />
          </button>
        </div>

        {/* Sliders: Zoom, Brightness, Contrast */}
        <div className="flex items-center gap-4">
          {/* Zoom */}
          <div className="flex items-center gap-1.5">
            <button onClick={() => setZoom((z) => Math.max(0.5, z - 0.2))} className="p-1 hover:text-blue-400">
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-[11px] w-10 text-center">{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom((z) => Math.min(3, z + 0.2))} className="p-1 hover:text-blue-400">
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Brightness */}
          <div className="flex items-center gap-1.5">
            <Sun className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="range"
              min="40"
              max="180"
              value={brightness}
              onChange={(e) => setBrightness(Number(e.target.value))}
              className="w-18 accent-blue-500 cursor-pointer h-1"
            />
          </div>

          {/* Contrast */}
          <div className="flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="range"
              min="50"
              max="200"
              value={contrast}
              onChange={(e) => setContrast(Number(e.target.value))}
              className="w-18 accent-blue-500 cursor-pointer h-1"
            />
          </div>

          {/* Invert */}
          <button
            onClick={() => setIsInverted(!isInverted)}
            className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition ${
              isInverted ? 'bg-white text-slate-900 border-white' : 'border-slate-700 text-slate-300 hover:border-slate-500'
            }`}
          >
            Invert
          </button>

          {/* Rotate */}
          <button
            onClick={() => setRotation((r) => (r + 90) % 360)}
            className="p-1.5 rounded-md hover:bg-slate-800 text-slate-300"
            title="Rotate 90°"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>

          {/* Reset */}
          <button
            onClick={handleResetFilters}
            className="p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white"
            title="Reset Filters"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Clear Annotations */}
        {annotations.length > 0 && (
          <button
            onClick={() => setAnnotations([])}
            className="text-[11px] text-rose-400 hover:text-rose-300 underline"
          >
            Clear Markings ({annotations.length})
          </button>
        )}
      </div>

      {/* Main Visual Canvas Area */}
      <div 
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        className={`flex-1 relative overflow-hidden flex items-center justify-center bg-black cursor-${
          activeTool === 'pan' ? 'grab' : activeTool === 'measure' ? 'crosshair' : activeTool === 'pencil' ? 'crosshair' : 'default'
        }`}
      >
        
        {/* Comparison Split Mode or Single Mode */}
        <div className={`w-full h-full flex ${isCompareMode ? 'divide-x divide-slate-800' : ''}`}>
          
          {/* Main Primary Viewport */}
          <div className="flex-1 h-full relative flex items-center justify-center overflow-hidden">
            <div 
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom}) rotate(${rotation}deg)`,
                filter: `brightness(${brightness}%) contrast(${contrast}%) ${isInverted ? 'invert(1)' : ''}`,
                transition: isDragging ? 'none' : 'transform 0.1s ease-out',
              }}
              className="relative max-w-full max-h-full flex items-center justify-center"
            >
              <img
                src={currentData.image}
                alt="Medical DICOM"
                className="max-h-[70vh] object-contain pointer-events-none rounded shadow-2xl"
              />

              {/* AI Detection Heatmap Overlay */}
              {showAiOverlay && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="w-36 h-36 rounded-full border-2 border-purple-400/80 bg-purple-500/20 animate-pulse flex items-center justify-center">
                    <span className="text-[10px] font-bold text-white bg-purple-900/80 px-2 py-0.5 rounded shadow">
                      AI: Region of Interest (ROI)
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Overlaid Vector Annotation SVG Canvas */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {annotations.map((ann) => {
                if (ann.type === 'line' && ann.points.length >= 2) {
                  const [p1, p2] = ann.points;
                  const midX = (p1.x + p2.x) / 2;
                  const midY = (p1.y + p2.y) / 2;
                  return (
                    <g key={ann.id}>
                      <line
                        x1={p1.x}
                        y1={p1.y}
                        x2={p2.x}
                        y2={p2.y}
                        stroke={ann.color}
                        strokeWidth="2.5"
                        strokeDasharray="4 2"
                      />
                      <circle cx={p1.x} cy={p1.y} r="4" fill={ann.color} />
                      <circle cx={p2.x} cy={p2.y} r="4" fill={ann.color} />
                      {ann.text && (
                        <text
                          x={midX}
                          y={midY - 8}
                          fill={ann.color}
                          fontSize="11"
                          fontWeight="bold"
                          textAnchor="middle"
                          className="font-mono bg-black"
                        >
                          {ann.text}
                        </text>
                      )}
                    </g>
                  );
                }
                if (ann.type === 'pencil' && ann.points.length > 1) {
                  const pathData = ann.points.reduce((acc, pt, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`, '');
                  return (
                    <path
                      key={ann.id}
                      d={pathData}
                      fill="none"
                      stroke={ann.color}
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  );
                }
                return null;
              })}

              {/* In-progress drawing preview */}
              {isDrawing && currentPoints.length > 1 && (
                <path
                  d={currentPoints.reduce((acc, pt, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`, '')}
                  fill="none"
                  stroke={activeTool === 'measure' ? '#00ACC1' : '#FB8C00'}
                  strokeWidth="2.5"
                  strokeDasharray={activeTool === 'measure' ? '4 2' : 'none'}
                />
              )}
            </svg>

            {/* Standard DICOM On-Screen Display (OSD) HUD in 4 Corners */}
            <div className="absolute top-3 left-3 text-[11px] font-mono text-cyan-400/90 pointer-events-none drop-shadow">
              <div>{currentData.patient}</div>
              <div>ID: AHBP009</div>
              <div>Series: {activeSeries.toUpperCase()}</div>
              <div>Slice: {currentSlice} / {totalSlices}</div>
            </div>

            <div className="absolute top-3 right-3 text-[11px] font-mono text-cyan-400/90 text-right pointer-events-none drop-shadow">
              <div>{currentData.hospital}</div>
              <div>ZOOM: {Math.round(zoom * 100)}%</div>
              <div>ROT: {rotation}°</div>
            </div>

            <div className="absolute bottom-3 left-3 text-[11px] font-mono text-cyan-400/90 pointer-events-none drop-shadow">
              <div>W: {contrast * 4} L: {brightness * 2}</div>
              <div>Thickness: 2.0 mm</div>
              <div>FOV: 240 mm</div>
            </div>

            <div className="absolute bottom-3 right-3 text-[11px] font-mono text-cyan-400/90 text-right pointer-events-none drop-shadow">
              <div>Modality: {currentData.modality.split('•')[0]}</div>
              <div>FS: 3.0T</div>
            </div>
          </div>

          {/* Secondary Viewport (If Side-by-Side Comparison Active) */}
          {isCompareMode && (
            <div className="flex-1 h-full relative flex items-center justify-center overflow-hidden bg-slate-950">
              <div 
                style={{
                  transform: `scale(${zoom})`,
                  filter: `brightness(${brightness}%) contrast(${contrast}%)`,
                }}
                className="max-w-full max-h-full flex items-center justify-center"
              >
                <img
                  src={currentData.compareImage}
                  alt="Comparison Scan"
                  className="max-h-[70vh] object-contain rounded shadow-2xl"
                />
              </div>

              <div className="absolute top-3 left-3 text-[11px] font-mono text-amber-400/90 pointer-events-none drop-shadow">
                <div>[PRIOR STUDY - BASELINE]</div>
                <div>Date: 2026-08-15</div>
                <div>Slice: {compareSlice} / {totalSlices}</div>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* AI Clinical Diagnostic Banner (if active) */}
      {showAiOverlay && (
        <div className="bg-purple-950/90 border-t border-purple-800 px-4 py-2 flex items-center justify-between text-xs text-purple-200 shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
            <span><strong>MediConnect AI Finding:</strong> {currentData.aiFinding}</span>
          </div>
          <button 
            onClick={() => setShowAiOverlay(false)}
            className="text-[11px] font-semibold text-purple-300 hover:text-white underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Bottom Multi-Slice Scrubbing Navigation Slider */}
      <div className="bg-slate-900 px-4 py-2.5 border-t border-slate-800 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-medium">Series Scrub:</span>
          <span className="text-xs font-mono font-bold text-blue-400">
            Slice {currentSlice} of {totalSlices}
          </span>
        </div>

        <div className="flex-1 max-w-xl flex items-center gap-2">
          <button
            onClick={() => setCurrentSlice((s) => Math.max(1, s - 1))}
            className="p-1 rounded hover:bg-slate-800 text-slate-300"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <input
            type="range"
            min="1"
            max={totalSlices}
            value={currentSlice}
            onChange={(e) => setCurrentSlice(Number(e.target.value))}
            className="w-full accent-blue-500 h-1.5 rounded-lg bg-slate-800 cursor-pointer"
          />

          <button
            onClick={() => setCurrentSlice((s) => Math.min(totalSlices, s + 1))}
            className="p-1 rounded hover:bg-slate-800 text-slate-300"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
          <span>Speed: 30 FPS</span>
          <span>•</span>
          <button 
            onClick={() => {
              const next = currentSlice >= totalSlices ? 1 : currentSlice + 1;
              setCurrentSlice(next);
            }} 
            className="text-[#85d5cc] hover:underline"
          >
            Step +1
          </button>
        </div>
      </div>

      {/* Material 3 Toast Notification */}
      {toastMessage && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#1a504c] text-white shadow-xl border border-white/20 animate-fade-in text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 text-[#85d5cc]" />
          <span>{toastMessage}</span>
        </div>
      )}

    </div>
  );
};
