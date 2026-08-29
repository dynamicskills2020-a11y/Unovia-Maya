/**
 * Unovia AI - Document Intelligence & Study Synthesizer
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  FileText,
  Sparkles,
  Upload,
  BookOpen,
  HelpCircle,
  Layers,
  Volume2,
  RefreshCw,
  Copy,
  Check
} from 'lucide-react';
import { LanguageCode, QuizQuestion, Flashcard } from '../types';
import { processDocument } from '../services/api';
import { voiceEngine } from '../services/speech';

interface DocumentAiViewProps {
  currentLanguage: LanguageCode;
}

export const DocumentAiView: React.FC<DocumentAiViewProps> = ({ currentLanguage }) => {
  const [docContent, setDocContent] = useState(
    `Photosynthesis is a biological process utilized by plants, algae, and certain bacteria to convert light energy into chemical energy. In green plants, light is absorbed by chlorophyll pigments located inside chloroplast thylakoids. The general equation is: 6CO2 + 6H2O + Light energy -> C6H12O6 + 6O2. During the light-dependent reactions, water molecules are split (photolysis), releasing oxygen and synthesizing ATP and NADPH. In the light-independent Calvin cycle within the stroma, carbon dioxide is fixed with RuBisCO into organic glucose sugars.`
  );
  const [action, setAction] = useState<'summarize' | 'generate_quiz' | 'generate_flashcards'>('summarize');
  const [academicLevel, setAcademicLevel] = useState('Undergraduate');
  const [summaryResult, setSummaryResult] = useState('');
  const [generatedQuiz, setGeneratedQuiz] = useState<QuizQuestion[] | null>(null);
  const [generatedFlashcards, setGeneratedFlashcards] = useState<Flashcard[] | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setDocContent(reader.result as string);
      };
      reader.readAsText(file);
    }
  };

  const handleProcess = async () => {
    if (!docContent.trim() || isProcessing) return;
    setIsProcessing(true);
    setSummaryResult('');
    setGeneratedQuiz(null);
    setGeneratedFlashcards(null);

    try {
      const res = await processDocument({
        textContent: docContent,
        action,
        level: academicLevel,
        language: currentLanguage
      });

      if (action === 'summarize') {
        setSummaryResult(res.summary || 'Summary completed.');
      } else if (action === 'generate_quiz') {
        setGeneratedQuiz(res.quiz || []);
      } else if (action === 'generate_flashcards') {
        setGeneratedFlashcards(res.flashcards || []);
      }
    } catch {
      setSummaryResult('Failed to process document.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(summaryResult);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-[#030712] p-4 sm:p-6">
      {/* Header */}
      <div className="pb-4 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-indigo-950/70 border border-indigo-800/60 text-indigo-400">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-heading font-bold text-lg sm:text-xl text-slate-100">
              UNOVIA Document AI
            </h1>
            <p className="text-xs text-gray-400">
              Transform Notes & PDFs into Instant Summaries, Quizzes & Flashcards
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 my-4 max-w-6xl">
        {/* Left Input: 5 Cols */}
        <div className="lg:col-span-5 p-4 sm:p-5 rounded-2xl bg-[#0b0f19] border border-gray-800 space-y-4">
          <div className="flex items-center justify-between text-xs text-gray-300 font-semibold pb-2 border-b border-gray-800">
            <span>Study Notes / Syllabus Input</span>
            <label className="cursor-pointer text-indigo-400 hover:text-indigo-300 flex items-center gap-1 text-[11px]">
              <Upload className="w-3 h-3" /> Upload File (.txt, .md)
              <input type="file" accept=".txt,.md,.json,.csv" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>

          <textarea
            rows={8}
            value={docContent}
            onChange={(e) => setDocContent(e.target.value)}
            placeholder="Paste text notes, lecture transcripts, syllabus chapters..."
            className="w-full bg-[#030712] border border-gray-800 rounded-xl p-3 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
          />

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1.5">
              Target AI Action:
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'summarize', label: 'Executive Summary', icon: BookOpen },
                { id: 'generate_quiz', label: 'Create Quiz', icon: HelpCircle },
                { id: 'generate_flashcards', label: 'Flashcards', icon: Layers }
              ].map((act) => {
                const Icon = act.icon;
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => setAction(act.id as any)}
                    className={`p-2 rounded-xl text-[11px] font-semibold flex flex-col items-center gap-1 border transition-colors ${
                      action === act.id
                        ? 'bg-indigo-950/70 border-indigo-500 text-indigo-300'
                        : 'bg-[#030712] border-gray-800 text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{act.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={handleProcess}
            disabled={!docContent.trim() || isProcessing}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 transition-all active:scale-98"
          >
            {isProcessing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Processing Document with Unovia AI...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Synthesize Document</span>
              </>
            )}
          </button>
        </div>

        {/* Right Output: 7 Cols */}
        <div className="lg:col-span-7 p-4 sm:p-5 rounded-2xl bg-[#0b0f19] border border-gray-800 flex flex-col justify-between min-h-[400px]">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-gray-800 mb-3">
              <span className="text-xs font-semibold text-indigo-400">
                Synthesis Output
              </span>

              {summaryResult && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => voiceEngine.speak(summaryResult, currentLanguage)}
                    className="p-1.5 rounded-lg bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-300 transition-colors"
                    title="Listen Summary"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={handleCopy}
                    className="p-1.5 rounded-lg bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-300 transition-colors"
                    title="Copy Text"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              )}
            </div>

            {/* Render Summary */}
            {action === 'summarize' && summaryResult && (
              <div className="text-xs sm:text-sm text-gray-200 leading-relaxed whitespace-pre-wrap font-sans max-h-[360px] overflow-y-auto">
                {summaryResult}
              </div>
            )}

            {/* Render Quiz */}
            {action === 'generate_quiz' && generatedQuiz && (
              <div className="space-y-4 max-h-[360px] overflow-y-auto">
                {generatedQuiz.map((q, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-[#030712] border border-gray-800 text-xs">
                    <p className="font-semibold text-slate-100 mb-2">
                      {idx + 1}. {q.question}
                    </p>
                    <div className="space-y-1 mb-2">
                      {q.options.map((opt, oIdx) => (
                        <div
                          key={oIdx}
                          className={`p-2 rounded-lg ${
                            oIdx === q.correctIndex
                              ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/40 font-medium'
                              : 'bg-[#0b0f19] text-gray-400'
                          }`}
                        >
                          {opt}
                        </div>
                      ))}
                    </div>
                    <p className="text-[11px] text-gray-400 italic">
                      💡 {q.explanation}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Render Flashcards */}
            {action === 'generate_flashcards' && generatedFlashcards && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[360px] overflow-y-auto">
                {generatedFlashcards.map((f, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-[#030712] border border-gray-800 text-xs flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-indigo-400">Card #{idx + 1}</span>
                      <p className="font-semibold text-gray-200 mt-1 mb-2">{f.question}</p>
                    </div>
                    <div className="pt-2 border-t border-gray-800 text-gray-300">
                      <p>{f.answer}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!summaryResult && !generatedQuiz && !generatedFlashcards && (
              <div className="flex flex-col items-center justify-center py-16 text-center text-gray-500">
                <FileText className="w-8 h-8 mb-2 opacity-40 text-indigo-400" />
                <p className="text-xs">
                  Upload or paste text and select an AI action to synthesize content.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
