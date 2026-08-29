/**
 * Unovia AI - AI Tutor Mode Hub
 * Designed for students: Concept breakdown, Step-by-Step Math, Interactive Quizzes, Study Plans
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  GraduationCap,
  Sparkles,
  BookOpen,
  HelpCircle,
  Award,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RefreshCw,
  Volume2,
  Calendar,
  Layers,
  ChevronRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { QuizQuestion, LanguageCode } from '../types';
import { SAMPLE_QUIZ } from '../data/mockData';
import { sendChatMessage } from '../services/api';
import { voiceEngine } from '../services/speech';

interface TutorModeViewProps {
  currentLanguage: LanguageCode;
  onOpenVoice: (initialPrompt?: string) => void;
}

export const TutorModeView: React.FC<TutorModeViewProps> = ({ currentLanguage, onOpenVoice }) => {
  const [activeTab, setActiveTab] = useState<'concepts' | 'quiz' | 'study_plan' | 'math_solver'>('concepts');
  const [academicLevel, setAcademicLevel] = useState('Undergraduate');
  const [conceptQuery, setConceptQuery] = useState('');
  const [conceptResult, setConceptResult] = useState('');
  const [isLoadingConcept, setIsLoadingConcept] = useState(false);

  // Quiz state
  const [currentQuiz, setCurrentQuiz] = useState<QuizQuestion[]>(SAMPLE_QUIZ);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // Study Plan state
  const [studySubject, setStudySubject] = useState('Machine Learning & Neural Networks');
  const [studyPlanResult, setStudyPlanResult] = useState('');
  const [isLoadingPlan, setIsLoadingPlan] = useState(false);

  // Math Solver state
  const [mathProblem, setMathProblem] = useState('Solve for x: 3x^2 - 12x + 9 = 0 using quadratic formula');
  const [mathSolution, setMathSolution] = useState('');
  const [isLoadingMath, setIsLoadingMath] = useState(false);

  const handleExplainConcept = async (queryText?: string) => {
    const q = queryText || conceptQuery;
    if (!q.trim() || isLoadingConcept) return;

    setIsLoadingConcept(true);
    setConceptResult('');

    try {
      const response = await sendChatMessage({
        prompt: `Explain the concept of "${q}" for a ${academicLevel} student. Break it down into: 1. Simple Intuitive Analogy 2. Step-by-step Technical Mechanism 3. Real-world Indian or Global Applications 4. Quick Recall Question.`,
        conversationHistory: [],
        mode: 'tutor',
        language: currentLanguage,
        personaAddition: 'Act as a master educator. Use bold terms and clear headings.'
      });

      setConceptResult(response.text);
    } catch (err: any) {
      setConceptResult('Error generating explanation. Please try again.');
    } finally {
      setIsLoadingConcept(false);
    }
  };

  const handleSolveMath = async () => {
    if (!mathProblem.trim() || isLoadingMath) return;
    setIsLoadingMath(true);
    setMathSolution('');

    try {
      const response = await sendChatMessage({
        prompt: `Solve this step-by-step with clear reasoning and formula breakdown: "${mathProblem}". Target audience: ${academicLevel}.`,
        conversationHistory: [],
        mode: 'tutor',
        language: currentLanguage
      });
      setMathSolution(response.text);
    } catch (err) {
      setMathSolution('Failed to solve problem.');
    } finally {
      setIsLoadingMath(false);
    }
  };

  const handleGenerateStudyPlan = async () => {
    if (!studySubject.trim() || isLoadingPlan) return;
    setIsLoadingPlan(true);
    setStudyPlanResult('');

    try {
      const response = await sendChatMessage({
        prompt: `Create a structured 4-Week Study Plan for "${studySubject}" tailored for a ${academicLevel} student. Include weekly milestones, recommended daily hours, and key practice exercises.`,
        conversationHistory: [],
        mode: 'tutor',
        language: currentLanguage
      });
      setStudyPlanResult(response.text);
    } catch {
      setStudyPlanResult('Failed to generate study plan.');
    } finally {
      setIsLoadingPlan(false);
    }
  };

  const handleOptionSelect = (index: number) => {
    if (isAnswerSubmitted) return;
    setSelectedOption(index);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null) return;
    setIsAnswerSubmitted(true);

    const question = currentQuiz[currentQuestionIdx];
    if (selectedOption === question.correctIndex) {
      setScore(prev => prev + 1);
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      voiceEngine.playTone('success');
    } else {
      voiceEngine.playTone('alert');
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIdx < currentQuiz.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswerSubmitted(false);
    } else {
      setQuizFinished(true);
      if (score >= currentQuiz.length * 0.7) {
        confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
      }
    }
  };

  const handleResetQuiz = () => {
    setCurrentQuestionIdx(0);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setScore(0);
    setQuizFinished(false);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-[#030712] p-4 sm:p-6">
      {/* Header Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-950/70 border border-indigo-800/60 text-indigo-400">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-heading font-bold text-lg sm:text-xl text-slate-100">
                UNOVIA AI Tutor
              </h1>
              <p className="text-xs text-gray-400">
                Interactive Concept Mastery, Step-by-Step Problem Solving & Quizzes
              </p>
            </div>
          </div>
        </div>

        {/* Academic Level Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 font-medium">Level:</span>
          <select
            value={academicLevel}
            onChange={(e) => setAcademicLevel(e.target.value)}
            className="bg-[#0b0f19] border border-gray-800 text-gray-200 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="Class 6-8">Class 6-8 (Middle School)</option>
            <option value="Class 9-10">Class 9-10 (High School)</option>
            <option value="Class 11-12 / PUC">Class 11-12 / PUC (Higher Secondary)</option>
            <option value="Undergraduate">Undergraduate (College/B.Tech/B.Sc)</option>
            <option value="Professional / Business">Professional / Certification</option>
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 my-4 overflow-x-auto no-scrollbar pb-1">
        <button
          onClick={() => setActiveTab('concepts')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
            activeTab === 'concepts'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'bg-[#0b0f19] text-gray-400 hover:text-gray-200 border border-gray-800'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" /> Concept Explorer
        </button>

        <button
          onClick={() => setActiveTab('quiz')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
            activeTab === 'quiz'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'bg-[#0b0f19] text-gray-400 hover:text-gray-200 border border-gray-800'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" /> Interactive Quizzes
        </button>

        <button
          onClick={() => setActiveTab('math_solver')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
            activeTab === 'math_solver'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'bg-[#0b0f19] text-gray-400 hover:text-gray-200 border border-gray-800'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" /> Step-by-Step Solver
        </button>

        <button
          onClick={() => setActiveTab('study_plan')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
            activeTab === 'study_plan'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'bg-[#0b0f19] text-gray-400 hover:text-gray-200 border border-gray-800'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" /> 4-Week Study Plan
        </button>
      </div>

      {/* Tab 1: Concept Explorer */}
      {activeTab === 'concepts' && (
        <div className="space-y-4 max-w-4xl">
          <div className="p-4 rounded-2xl bg-[#0b0f19] border border-gray-800 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={conceptQuery}
              onChange={(e) => setConceptQuery(e.target.value)}
              placeholder="e.g. Photosynthesis, Transformer Attention, Calculus Limits, Quantum Entanglement..."
              className="flex-1 bg-[#030712] border border-gray-800 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-indigo-500 placeholder:text-gray-500"
            />
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleExplainConcept()}
                disabled={isLoadingConcept || !conceptQuery.trim()}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-800 text-white text-xs sm:text-sm font-semibold transition-colors shadow-lg shadow-indigo-600/20"
              >
                {isLoadingConcept ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Explain Concept
              </button>
              <button
                onClick={() => onOpenVoice(conceptQuery ? `Explain ${conceptQuery}` : 'Explain Photosynthesis')}
                className="p-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-gray-300 transition-colors border border-gray-800"
                title="Explain via Voice"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick topic pills */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] text-gray-500 font-medium">Popular Topics:</span>
            {['Photosynthesis in Kannada', 'Newton Laws of Motion', 'Binary Search Algorithm', 'DNA Replication', 'Ohm\'s Law'].map((topic, i) => (
              <button
                key={i}
                onClick={() => {
                  setConceptQuery(topic);
                  handleExplainConcept(topic);
                }}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-[#0b0f19] hover:bg-white/5 border border-gray-800 hover:border-indigo-500/40 text-gray-300 transition-colors"
              >
                {topic}
              </button>
            ))}
          </div>

          {/* Result Card */}
          {conceptResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 rounded-2xl bg-[#0b0f19] border border-gray-800 shadow-xl"
            >
              <div className="flex items-center justify-between pb-3 border-b border-gray-800 mb-3">
                <span className="text-xs font-semibold text-indigo-400 flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4" /> Unovia Pedagogical Breakdown
                </span>
                <button
                  onClick={() => voiceEngine.speak(conceptResult, currentLanguage)}
                  className="flex items-center gap-1 text-xs text-gray-400 hover:text-indigo-400"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Listen Explanation
                </button>
              </div>
              <div className="text-xs sm:text-sm text-gray-200 leading-relaxed whitespace-pre-wrap font-sans">
                {conceptResult}
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* Tab 2: Interactive Quizzes */}
      {activeTab === 'quiz' && (
        <div className="max-w-3xl">
          {!quizFinished ? (
            <div className="p-6 rounded-2xl bg-[#0b0f19] border border-gray-800 shadow-xl">
              <div className="flex items-center justify-between text-xs text-gray-400 mb-4 pb-2 border-b border-gray-800">
                <span>
                  Question <strong className="text-slate-100">{currentQuestionIdx + 1}</strong> of {currentQuiz.length}
                </span>
                <span className="text-indigo-400 font-semibold">
                  Score: {score} / {currentQuiz.length}
                </span>
              </div>

              {/* Question */}
              <h3 className="text-base sm:text-lg font-heading font-semibold text-slate-100 mb-5">
                {currentQuiz[currentQuestionIdx].question}
              </h3>

              {/* Options */}
              <div className="space-y-2.5 mb-6">
                {currentQuiz[currentQuestionIdx].options.map((opt, oIdx) => {
                  let optStyle = 'bg-[#030712] border-gray-800 text-gray-300 hover:border-gray-700';

                  if (selectedOption === oIdx) {
                    optStyle = 'bg-indigo-950/60 border-indigo-500 text-indigo-200';
                  }

                  if (isAnswerSubmitted) {
                    if (oIdx === currentQuiz[currentQuestionIdx].correctIndex) {
                      optStyle = 'bg-emerald-950/80 border-emerald-500 text-emerald-200 font-semibold';
                    } else if (selectedOption === oIdx) {
                      optStyle = 'bg-rose-950/80 border-rose-500 text-rose-200';
                    }
                  }

                  return (
                    <button
                      key={oIdx}
                      onClick={() => handleOptionSelect(oIdx)}
                      disabled={isAnswerSubmitted}
                      className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm flex items-center justify-between transition-all ${optStyle}`}
                    >
                      <span>{opt}</span>
                      {isAnswerSubmitted && oIdx === currentQuiz[currentQuestionIdx].correctIndex && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      )}
                      {isAnswerSubmitted && selectedOption === oIdx && oIdx !== currentQuiz[currentQuestionIdx].correctIndex && (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation Box */}
              {isAnswerSubmitted && (
                <div className="p-3.5 rounded-xl bg-[#030712] border border-gray-800 text-xs text-gray-300 mb-5">
                  <div className="font-semibold text-indigo-400 mb-1 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Explanation:
                  </div>
                  {currentQuiz[currentQuestionIdx].explanation}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3">
                {!isAnswerSubmitted ? (
                  <button
                    onClick={handleSubmitAnswer}
                    disabled={selectedOption === null}
                    className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-800 disabled:text-gray-600 text-white text-xs font-semibold transition-colors"
                  >
                    Submit Answer
                  </button>
                ) : (
                  <button
                    onClick={handleNextQuestion}
                    className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
                  >
                    <span>{currentQuestionIdx < currentQuiz.length - 1 ? 'Next Question' : 'View Results'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-[#0b0f19] border border-gray-800 text-center shadow-xl">
              <div className="w-16 h-16 rounded-full bg-indigo-950/70 border border-indigo-600/50 flex items-center justify-center mx-auto mb-4 text-indigo-400">
                <Award className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-heading font-bold text-slate-100 mb-1">Quiz Completed!</h2>
              <p className="text-sm text-gray-400 mb-4">
                You scored <strong className="text-indigo-400 font-bold">{score}</strong> out of {currentQuiz.length} ({Math.round((score / currentQuiz.length) * 100)}%)
              </p>
              <button
                onClick={handleResetQuiz}
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                Retake Quiz
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Step-by-Step Solver */}
      {activeTab === 'math_solver' && (
        <div className="space-y-4 max-w-4xl">
          <div className="p-4 rounded-2xl bg-[#0b0f19] border border-gray-800">
            <label className="block text-xs font-medium text-gray-300 mb-2">
              Enter Math / Science / Code problem:
            </label>
            <textarea
              rows={3}
              value={mathProblem}
              onChange={(e) => setMathProblem(e.target.value)}
              className="w-full bg-[#030712] border border-gray-800 rounded-xl p-3 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-indigo-500 font-mono"
            />
            <div className="flex justify-end mt-3">
              <button
                onClick={handleSolveMath}
                disabled={isLoadingMath || !mathProblem.trim()}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-800 text-white text-xs sm:text-sm font-semibold transition-colors shadow-lg shadow-indigo-600/20"
              >
                {isLoadingMath ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Solve Step-by-Step
              </button>
            </div>
          </div>

          {mathSolution && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 rounded-2xl bg-[#0b0f19] border border-gray-800"
            >
              <div className="text-xs font-semibold text-indigo-400 mb-3 pb-2 border-b border-gray-800">
                Detailed Step-by-Step Solution:
              </div>
              <div className="text-xs sm:text-sm text-gray-200 leading-relaxed whitespace-pre-wrap font-mono">
                {mathSolution}
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* Tab 4: 4-Week Study Plan */}
      {activeTab === 'study_plan' && (
        <div className="space-y-4 max-w-4xl">
          <div className="p-4 rounded-2xl bg-[#0b0f19] border border-gray-800 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={studySubject}
              onChange={(e) => setStudySubject(e.target.value)}
              placeholder="e.g. Physics Mechanics, Python & Data Structures, CBSE Class 10 Math..."
              className="flex-1 bg-[#030712] border border-gray-800 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
            />
            <button
              onClick={handleGenerateStudyPlan}
              disabled={isLoadingPlan || !studySubject.trim()}
              className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-800 text-white text-xs sm:text-sm font-semibold transition-colors shadow-lg shadow-indigo-600/20"
            >
              {isLoadingPlan ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Calendar className="w-4 h-4" />}
              Generate Plan
            </button>
          </div>

          {studyPlanResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 rounded-2xl bg-[#0b0f19] border border-gray-800"
            >
              <div className="text-xs font-semibold text-indigo-400 mb-3 pb-2 border-b border-gray-800">
                4-Week Study Blueprint for {studySubject}:
              </div>
              <div className="text-xs sm:text-sm text-gray-200 leading-relaxed whitespace-pre-wrap font-sans">
                {studyPlanResult}
              </div>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
};
