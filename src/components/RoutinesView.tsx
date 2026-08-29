/**
 * Unovia AI - Routines & Automation Workflow Manager
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Zap,
  Play,
  CheckCircle2,
  Clock,
  Sparkles,
  Plus,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Volume2
} from 'lucide-react';
import { Routine, RoutineStep, LanguageCode } from '../types';
import { PRESET_ROUTINES } from '../data/mockData';
import { executeRoutineStep } from '../services/api';
import { voiceEngine } from '../services/speech';

interface RoutinesViewProps {
  currentLanguage: LanguageCode;
}

export const RoutinesView: React.FC<RoutinesViewProps> = ({ currentLanguage }) => {
  const [routines, setRoutines] = useState<Routine[]>(PRESET_ROUTINES);
  const [selectedRoutine, setSelectedRoutine] = useState<Routine | null>(PRESET_ROUTINES[0]);
  const [isRunning, setIsRunning] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState<number | null>(null);
  const [stepOutputs, setStepOutputs] = useState<{ [stepId: string]: string }>({});

  const handleRunRoutine = async (routine: Routine) => {
    setIsRunning(true);
    setSelectedRoutine(routine);
    setStepOutputs({});

    for (let i = 0; i < routine.steps.length; i++) {
      const step = routine.steps[i];
      setActiveStepIdx(i);

      try {
        const result = await executeRoutineStep({
          step,
          language: currentLanguage
        });

        setStepOutputs(prev => ({ ...prev, [step.id]: result.output }));
        voiceEngine.speak(result.output, currentLanguage);

        // Wait small delay between steps
        await new Promise(r => setTimeout(r, 2000));
      } catch {
        setStepOutputs(prev => ({ ...prev, [step.id]: 'Step execution failed.' }));
      }
    }

    setActiveStepIdx(null);
    setIsRunning(false);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-[#030712] p-4 sm:p-6">
      {/* Header */}
      <div className="pb-4 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-indigo-950/70 border border-indigo-800/60 text-indigo-400">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-heading font-bold text-lg sm:text-xl text-slate-100">
              UNOVIA AI Routines
            </h1>
            <p className="text-xs text-gray-400">
              Chained Multi-Step Automation for Morning Briefings, Study Loops & Social Content
            </p>
          </div>
        </div>
      </div>

      {/* Routine Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 my-4">
        {routines.map((r) => {
          const isSelected = selectedRoutine?.id === r.id;
          return (
            <div
              key={r.id}
              onClick={() => setSelectedRoutine(r)}
              className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                isSelected
                  ? 'bg-[#0b0f19] border-indigo-500/80 shadow-lg shadow-indigo-500/10'
                  : 'bg-[#0b0f19] border-gray-800 hover:border-gray-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xl">{r.icon}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-gray-900 border border-gray-800 text-gray-300">
                    {r.steps.length} Steps
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-slate-100 mb-1">{r.title}</h3>
                <p className="text-xs text-gray-400 line-clamp-2">{r.description}</p>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleRunRoutine(r);
                }}
                disabled={isRunning}
                className="mt-4 w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-900 disabled:text-gray-600 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-md shadow-indigo-600/20"
              >
                {isRunning && selectedRoutine?.id === r.id ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Executing...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Run Routine</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Routine Detail & Execution Flow */}
      {selectedRoutine && (
        <div className="mt-4 p-5 rounded-2xl bg-[#0b0f19] border border-gray-800 max-w-4xl">
          <div className="flex items-center justify-between pb-3 border-b border-gray-800 mb-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{selectedRoutine.icon}</span>
              <div>
                <h2 className="text-sm sm:text-base font-heading font-bold text-slate-100">
                  {selectedRoutine.title} Workflow
                </h2>
                <p className="text-xs text-gray-400">{selectedRoutine.description}</p>
              </div>
            </div>

            <button
              onClick={() => handleRunRoutine(selectedRoutine)}
              disabled={isRunning}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              {isRunning ? 'Running...' : 'Trigger All Steps'}
            </button>
          </div>

          {/* Steps list */}
          <div className="space-y-3">
            {selectedRoutine.steps.map((step, idx) => {
              const isActive = activeStepIdx === idx;
              const output = stepOutputs[step.id];

              return (
                <div
                  key={step.id}
                  className={`p-3.5 rounded-xl border transition-all ${
                    isActive
                      ? 'bg-indigo-950/40 border-indigo-500/80 shadow-md'
                      : output
                      ? 'bg-[#030712] border-emerald-800/60'
                      : 'bg-[#030712] border-gray-800'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          isActive
                            ? 'bg-indigo-500 text-white animate-pulse'
                            : output
                            ? 'bg-emerald-600 text-white'
                            : 'bg-gray-900 border border-gray-800 text-gray-400'
                        }`}
                      >
                        {output ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                      </div>
                      <span className="text-xs font-semibold text-slate-200">{step.title}</span>
                    </div>

                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-gray-900 border border-gray-800 text-gray-400">
                      {step.type}
                    </span>
                  </div>

                  <p className="text-xs text-gray-400 pl-8">{step.action}</p>

                  {/* Output card if executed */}
                  {output && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-2.5 ml-8 p-3 rounded-lg bg-[#0b0f19] border border-gray-800 text-xs text-gray-200 whitespace-pre-wrap font-sans"
                    >
                      <div className="flex items-center justify-between text-[10px] text-emerald-400 font-semibold mb-1">
                        <span>Result Output:</span>
                        <button
                          onClick={() => voiceEngine.speak(output, currentLanguage)}
                          className="hover:text-emerald-300 flex items-center gap-1"
                        >
                          <Volume2 className="w-3 h-3" /> Listen
                        </button>
                      </div>
                      {output}
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
