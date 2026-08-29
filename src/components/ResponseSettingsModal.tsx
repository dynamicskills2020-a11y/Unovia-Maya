/**
 * Unovia AI - Response Settings & Pedagogical Calibration Modal
 */

import React from 'react';
import {
  Sliders,
  X,
  Languages,
  BookOpen,
  Volume2,
  Sparkles,
  Zap,
  Check
} from 'lucide-react';
import { ResponseSettings, LanguageCode } from '../types';
import { SUPPORTED_LANGUAGES } from '../data/mockData';

interface ResponseSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ResponseSettings;
  onUpdateSettings: (newSettings: Partial<ResponseSettings>) => void;
  currentLanguage: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
}

export const ResponseSettingsModal: React.FC<ResponseSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  currentLanguage,
  onLanguageChange,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-lg bg-[#0b0f19] border border-gray-800 rounded-3xl p-5 sm:p-6 shadow-2xl overflow-hidden flex flex-col text-left">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-800/80 mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-950 border border-indigo-800/60 text-indigo-400">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-gray-100">AI Response Preferences</h3>
              <p className="text-[11px] text-gray-400">Calibrate Unovia AI's reasoning, tone, and speech</p>
            </div>
          </div>
          <button
            id="close-response-settings-btn"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 text-gray-400 hover:text-gray-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
          {/* 1. Language Selection */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-2 flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5 text-indigo-400" />
              <span>Response Language</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SUPPORTED_LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onLanguageChange(lang.code)}
                  className={`p-2 rounded-xl border text-left flex items-center gap-2 transition-all ${
                    currentLanguage === lang.code
                      ? 'bg-indigo-950/80 border-indigo-600 text-indigo-200 font-semibold'
                      : 'bg-gray-900/60 border-gray-800 text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
                  }`}
                >
                  <span className="text-base">{lang.flag}</span>
                  <div className="truncate">
                    <div className="text-xs truncate">{lang.nativeName}</div>
                    <div className="text-[10px] text-gray-400 truncate">{lang.name.replace(' (India)', '')}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Response Length */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-2 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-indigo-400" />
              <span>Response Length</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['short', 'balanced', 'detailed'] as const).map((len) => (
                <button
                  key={len}
                  type="button"
                  onClick={() => onUpdateSettings({ responseLength: len })}
                  className={`py-2 px-3 rounded-xl border text-xs capitalize text-center transition-all ${
                    settings.responseLength === len
                      ? 'bg-indigo-950/80 border-indigo-600 text-indigo-200 font-semibold shadow-sm'
                      : 'bg-gray-900/60 border-gray-800 text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {len}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Teaching / Comprehension Level */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-2 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
              <span>Target Learning Level</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { id: 'Class 6-8', label: 'Class 6 - 8 (Foundational)' },
                { id: 'Class 9-10', label: 'Class 9 - 10 (Secondary)' },
                { id: 'Class 11-12 / PUC', label: 'Class 11 - 12 / PUC' },
                { id: 'Undergraduate', label: 'Undergraduate / College' },
                { id: 'Professional / Business', label: 'Professional / Startup' },
              ].map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => onUpdateSettings({ teachingLevel: lvl.id as any })}
                  className={`p-2.5 rounded-xl border text-xs text-left transition-all ${
                    settings.teachingLevel === lvl.id
                      ? 'bg-indigo-950/80 border-indigo-600 text-indigo-200 font-semibold'
                      : 'bg-gray-900/60 border-gray-800 text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Tone Selection */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Communication Tone</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['friendly', 'professional', 'teacher', 'simple'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onUpdateSettings({ tone: t })}
                  className={`py-2 px-2.5 rounded-xl border text-xs capitalize text-center transition-all ${
                    settings.tone === t
                      ? 'bg-indigo-950/80 border-indigo-600 text-indigo-200 font-semibold'
                      : 'bg-gray-900/60 border-gray-800 text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* 5. Voice Audio & Speech Speed */}
          <div className="pt-2 border-t border-gray-800/80">
            <label className="block text-xs font-semibold text-gray-300 mb-2 flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>Voice Speech Options</span>
            </label>

            <div className="flex items-center justify-between p-3 rounded-xl bg-gray-900/60 border border-gray-800 mb-3">
              <div>
                <div className="text-xs font-semibold text-gray-200">Auto-Read AI Responses</div>
                <div className="text-[10px] text-gray-400">Read out assistant replies automatically with voice synthesis</div>
              </div>
              <button
                type="button"
                id="toggle-auto-read-btn"
                onClick={() => onUpdateSettings({ autoRead: !settings.autoRead })}
                className={`w-10 h-6 rounded-full transition-colors relative p-0.5 ${
                  settings.autoRead ? 'bg-indigo-600' : 'bg-gray-800'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    settings.autoRead ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800">
              <div className="text-xs font-semibold text-gray-200 mb-2">Speech Speed Rate</div>
              <div className="grid grid-cols-4 gap-2">
                {[0.75, 1.0, 1.25, 1.5].map((speed) => (
                  <button
                    key={speed}
                    type="button"
                    onClick={() => onUpdateSettings({ speechSpeed: speed })}
                    className={`py-1.5 rounded-lg border text-xs text-center transition-all ${
                      settings.speechSpeed === speed
                        ? 'bg-indigo-950/80 border-indigo-600 text-indigo-200 font-bold'
                        : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    {speed}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="mt-4 pt-3 border-t border-gray-800/80 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition-all active:scale-95"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Apply Preferences</span>
          </button>
        </div>
      </div>
    </div>
  );
};
