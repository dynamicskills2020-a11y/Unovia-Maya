/**
 * Unovia AI - Study Mode & Interactive Whiteboard Studio
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  PenTool,
  Highlighter,
  Eraser,
  Trash2,
  Download,
  RotateCcw,
  Volume2,
  Sparkles,
  Layers,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  HelpCircle
} from 'lucide-react';
import { Flashcard, LanguageCode } from '../types';
import { SAMPLE_FLASHCARDS } from '../data/mockData';
import { voiceEngine } from '../services/speech';

interface StudyModeViewProps {
  currentLanguage: LanguageCode;
}

export const StudyModeView: React.FC<StudyModeViewProps> = ({ currentLanguage }) => {
  const [subMode, setSubMode] = useState<'whiteboard' | 'flashcards'>('whiteboard');

  // Whiteboard Canvas State
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [activeTool, setActiveTool] = useState<'pen' | 'highlighter' | 'eraser'>('pen');
  const [strokeColor, setStrokeColor] = useState('#6366f1');
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [boardTitle, setBoardTitle] = useState('Photosynthesis & Cellular Mechanism');

  // Flashcards state
  const [flashcards, setFlashcards] = useState<Flashcard[]>(SAMPLE_FLASHCARDS);
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredIds, setMasteredIds] = useState<string[]>([]);

  // Setup Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set high DPI canvas resolution
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    ctx.scale(2, 2);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Fill dark chalkboard background
    ctx.fillStyle = '#030712';
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Draw initial sample diagram on first load
    drawInitialDiagram(ctx, rect.width, rect.height);
  }, [subMode]);

  const drawInitialDiagram = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = '#818cf8';
    ctx.font = 'bold 16px "Outfit", sans-serif';
    ctx.fillText('⚡ UNOVIA AI Interactive Whiteboard', 24, 36);

    ctx.fillStyle = '#9ca3af';
    ctx.font = '12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Topic: 6CO₂ + 6H₂O + Sunlight ➔ C₆H₁₂O₆ + 6O₂', 24, 60);

    // Draw simple plant cell box
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 90, 180, 120);

    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Chloroplast (Thylakoid)', 45, 120);

    ctx.fillStyle = '#a7f3d0';
    ctx.font = '11px sans-serif';
    ctx.fillText('• Light-Dependent Reactions', 45, 145);
    ctx.fillText('• Calvin Cycle (Stroma)', 45, 168);
    ctx.fillText('• ATP & NADPH Synthesis', 45, 190);

    // Arrow to Sugar
    ctx.strokeStyle = '#eab308';
    ctx.beginPath();
    ctx.moveTo(220, 150);
    ctx.lineTo(290, 150);
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('Glucose Energy', 305, 155);
  };

  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e) {
      const touch = e.touches[0];
      return { x: touch.clientX - rect.left, y: touch.clientY - rect.top };
    }
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const startDraw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCanvasCoords(e);
    setIsDrawing(true);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCanvasCoords(e);

    if (activeTool === 'eraser') {
      ctx.strokeStyle = '#030712';
      ctx.lineWidth = strokeWidth * 6;
    } else if (activeTool === 'highlighter') {
      ctx.strokeStyle = strokeColor + '40';
      ctx.lineWidth = strokeWidth * 4;
    } else {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = strokeWidth;
    }

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDraw = () => {
    setIsDrawing(false);
  };

  const clearBoard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.fillStyle = '#030712';
    ctx.fillRect(0, 0, rect.width, rect.height);
  };

  const downloadCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `Unovia-Whiteboard-${Date.now()}.png`;
    a.click();
  };

  // Flashcards navigation
  const currentCard = flashcards[currentCardIdx];
  const isCurrentMastered = masteredIds.includes(currentCard.id);

  const toggleMastered = () => {
    if (isCurrentMastered) {
      setMasteredIds(masteredIds.filter(id => id !== currentCard.id));
    } else {
      setMasteredIds([...masteredIds, currentCard.id]);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#030712]">
      {/* Top Controls Bar */}
      <div className="p-3 bg-[#0b0f19] border-b border-gray-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-950/70 border border-indigo-800/60 text-indigo-400">
            <Layers className="w-4 h-4" />
          </div>
          <span className="font-heading font-bold text-sm sm:text-base text-slate-100">
            Study Studio & Whiteboard
          </span>
        </div>

        {/* Sub-mode Switcher */}
        <div className="flex items-center gap-1 p-1 bg-[#030712] rounded-xl border border-gray-800">
          <button
            onClick={() => setSubMode('whiteboard')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${
              subMode === 'whiteboard'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Interactive Whiteboard
          </button>
          <button
            onClick={() => setSubMode('flashcards')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${
              subMode === 'flashcards'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Flashcards ({masteredIds.length}/{flashcards.length} Mastered)
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {subMode === 'whiteboard' ? (
        <div className="flex-1 flex flex-col sm:flex-row h-full overflow-hidden">
          {/* Canvas Area */}
          <div className="flex-1 flex flex-col h-full bg-[#030712] relative overflow-hidden">
            {/* Whiteboard Toolbar */}
            <div className="p-2 bg-[#0b0f19]/90 border-b border-gray-800 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setActiveTool('pen')}
                  className={`p-2 rounded-lg transition-colors ${
                    activeTool === 'pen' ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30' : 'text-gray-400 hover:bg-gray-800'
                  }`}
                  title="Pen Tool"
                >
                  <PenTool className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setActiveTool('highlighter')}
                  className={`p-2 rounded-lg transition-colors ${
                    activeTool === 'highlighter' ? 'bg-amber-600 text-white' : 'text-gray-400 hover:bg-gray-800'
                  }`}
                  title="Highlighter"
                >
                  <Highlighter className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setActiveTool('eraser')}
                  className={`p-2 rounded-lg transition-colors ${
                    activeTool === 'eraser' ? 'bg-rose-600 text-white' : 'text-gray-400 hover:bg-gray-800'
                  }`}
                  title="Eraser"
                >
                  <Eraser className="w-4 h-4" />
                </button>

                {/* Color Palette */}
                <div className="flex items-center gap-1 pl-2 border-l border-gray-800">
                  {['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#ffffff'].map(c => (
                    <button
                      key={c}
                      onClick={() => {
                        setStrokeColor(c);
                        setActiveTool('pen');
                      }}
                      className={`w-5 h-5 rounded-full border-2 transition-transform ${
                        strokeColor === c && activeTool !== 'eraser' ? 'scale-125 border-white' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={clearBoard}
                  className="p-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-300 text-xs flex items-center gap-1 transition-colors"
                  title="Clear Canvas"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Clear</span>
                </button>

                <button
                  onClick={downloadCanvas}
                  className="p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs flex items-center gap-1 shadow-md shadow-indigo-600/20 transition-colors"
                  title="Download PNG"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Export</span>
                </button>
              </div>
            </div>

            {/* Drawing Canvas */}
            <div className="flex-1 w-full h-full relative cursor-crosshair">
              <canvas
                ref={canvasRef}
                onMouseDown={startDraw}
                onMouseMove={draw}
                onMouseUp={stopDraw}
                onMouseLeave={stopDraw}
                onTouchStart={startDraw}
                onTouchMove={draw}
                onTouchEnd={stopDraw}
                className="w-full h-full block touch-none"
              />
            </div>
          </div>
        </div>
      ) : (
        /* Flashcards Mode */
        <div className="flex-1 flex flex-col items-center justify-center p-6 bg-[#030712] overflow-y-auto">
          <div className="w-full max-w-md">
            {/* Card Progress */}
            <div className="flex items-center justify-between text-xs text-gray-400 mb-3">
              <span>Card {currentCardIdx + 1} of {flashcards.length}</span>
              <span className="text-indigo-400 font-semibold">{currentCard.topic}</span>
            </div>

            {/* Flashcard Card with Flip Effect */}
            <motion.div
              onClick={() => setIsFlipped(!isFlipped)}
              className="relative w-full h-72 rounded-3xl bg-[#0b0f19] border border-gray-800 p-6 shadow-2xl flex flex-col justify-between cursor-pointer select-none"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-wider font-bold text-indigo-400">
                  {isFlipped ? 'Answer' : 'Question (Tap to flip)'}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    voiceEngine.speak(isFlipped ? currentCard.answer : currentCard.question, currentLanguage);
                  }}
                  className="p-1.5 rounded-full bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-300 transition-colors"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              <div className="text-center my-auto px-2">
                <p className="text-base sm:text-lg font-heading font-semibold text-slate-100 leading-relaxed">
                  {isFlipped ? currentCard.answer : currentCard.question}
                </p>
              </div>

              <div className="flex items-center justify-between text-[11px] text-gray-500">
                <span>Difficulty: {currentCard.difficulty || 'Medium'}</span>
                <span className="text-indigo-400 font-medium flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Unovia AI Card
                </span>
              </div>
            </motion.div>

            {/* Navigation & Mastery Controls */}
            <div className="flex items-center justify-between mt-5 gap-3">
              <button
                onClick={() => {
                  if (currentCardIdx > 0) {
                    setCurrentCardIdx(prev => prev - 1);
                    setIsFlipped(false);
                  }
                }}
                disabled={currentCardIdx === 0}
                className="p-3 rounded-2xl bg-[#0b0f19] hover:bg-gray-900 disabled:opacity-40 border border-gray-800 text-gray-300 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                onClick={toggleMastered}
                className={`flex-1 py-3 px-4 rounded-2xl text-xs font-semibold flex items-center justify-center gap-2 border transition-all ${
                  isCurrentMastered
                    ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300'
                    : 'bg-[#0b0f19] hover:bg-gray-900 border border-gray-800 text-gray-300'
                }`}
              >
                <CheckCircle className={`w-4 h-4 ${isCurrentMastered ? 'text-emerald-400' : 'text-gray-500'}`} />
                <span>{isCurrentMastered ? 'Mastered Concept' : 'Mark as Mastered'}</span>
              </button>

              <button
                onClick={() => {
                  if (currentCardIdx < flashcards.length - 1) {
                    setCurrentCardIdx(prev => prev + 1);
                    setIsFlipped(false);
                  }
                }}
                disabled={currentCardIdx === flashcards.length - 1}
                className="p-3 rounded-2xl bg-[#0b0f19] hover:bg-gray-900 disabled:opacity-40 border border-gray-800 text-gray-300 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
