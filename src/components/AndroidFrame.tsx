/**
 * Unovia AI - Android Frame & Responsive Device Shell Wrapper
 */

import React, { useState } from 'react';
import {
  MessageSquare,
  GraduationCap,
  PenTool,
  Scan,
  Sparkles,
  Image as ImageIcon,
  FileText,
  Zap,
  Brain,
  ShieldCheck,
  Mic,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { Header } from './Header';
import { LanguageCode, AIPersonaId } from '../types';
import type { User } from 'firebase/auth';

interface AndroidFrameProps {
  currentView: string;
  onViewChange: (view: any) => void;
  currentLanguage: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  currentPersonaId: AIPersonaId;
  onPersonaChange: (p: AIPersonaId) => void;
  onOpenVoice: () => void;
  onOpenPhoneAssistant: () => void;
  user?: User | null;
  onSignIn?: () => void;
  onSignOut?: () => void;
  children: React.ReactNode;
}

export const AndroidFrame: React.FC<AndroidFrameProps> = ({
  currentView,
  onViewChange,
  currentLanguage,
  onLanguageChange,
  currentPersonaId,
  onPersonaChange,
  onOpenVoice,
  onOpenPhoneAssistant,
  user,
  onSignIn,
  onSignOut,
  children
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const navItems = [
    { id: 'chat', label: 'AI Voice', icon: MessageSquare },
    { id: 'tutor', label: 'AI Tutor', icon: GraduationCap },
    { id: 'study', label: 'Whiteboard', icon: PenTool },
    { id: 'vision', label: 'Vision AI', icon: Scan },
    { id: 'creator', label: 'Creator', icon: Sparkles },
    { id: 'image', label: 'Art Studio', icon: ImageIcon },
    { id: 'document', label: 'Doc AI', icon: FileText },
    { id: 'routines', label: 'Routines', icon: Zap },
    { id: 'memory', label: 'Memory', icon: Brain },
    { id: 'admin', label: 'Academy Pro', icon: ShieldCheck }
  ];

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col items-center justify-center p-0 sm:p-2 md:p-4 selection:bg-indigo-500/30 selection:text-indigo-200 font-sans">
      {/* Outer Shell Container */}
      <div
        className={`w-full flex flex-col bg-[#0b0f19] border border-gray-800/80 shadow-2xl transition-all duration-300 overflow-hidden relative ${
          isFullscreen
            ? 'h-screen w-screen max-w-none rounded-none'
            : 'max-w-6xl h-[100dvh] sm:h-[92vh] sm:rounded-3xl sm:border-gray-800'
        }`}
      >
        {/* Android Top Header */}
        <Header
          currentLanguage={currentLanguage}
          onLanguageChange={onLanguageChange}
          currentPersonaId={currentPersonaId}
          onPersonaChange={onPersonaChange}
          isVoiceActive={false}
          onOpenPhoneAssistant={onOpenPhoneAssistant}
          user={user}
          onSignIn={onSignIn}
          onSignOut={onSignOut}
        />

        {/* View Switcher Screen Expansion Toggle (Top Right subtle) */}
        <button
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="hidden md:flex absolute top-12 right-4 z-30 p-1.5 rounded-lg bg-gray-900/80 hover:bg-gray-800 text-gray-400 hover:text-gray-200 border border-gray-800 transition-colors"
          title={isFullscreen ? 'Switch to Smartphone Frame' : 'Expand to Fullscreen Tablet'}
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden relative bg-[#030712]">
          {children}
        </div>

        {/* Floating Voice Assistant Trigger Orb */}
        <div className="absolute bottom-16 right-4 sm:bottom-18 sm:right-6 z-40">
          <button
            id="floating-voice-assistant-btn"
            onClick={onOpenVoice}
            title="Start Voice Conversation with Unovia"
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-tr from-indigo-500 via-indigo-600 to-purple-600 p-0.5 shadow-xl shadow-indigo-600/30 hover:scale-105 active:scale-95 transition-all flex items-center justify-center group"
          >
            <div className="w-full h-full rounded-full bg-[#030712] flex items-center justify-center group-hover:bg-transparent transition-colors">
              <Mic className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-400 group-hover:text-white transition-colors" />
            </div>
          </button>
        </div>

        {/* Bottom Navigation Bar */}
        <nav className="w-full bg-[#0b0f19]/95 backdrop-blur-md border-t border-gray-800/80 px-2 py-1.5 z-30 overflow-x-auto no-scrollbar">
          <div className="flex items-center justify-around min-w-[560px] sm:min-w-0 max-w-4xl mx-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onViewChange(item.id)}
                  className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl transition-all ${
                    isActive
                      ? 'text-indigo-400 font-semibold'
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  <div
                    className={`p-1 rounded-lg transition-colors ${
                      isActive ? 'bg-indigo-950/60 border border-indigo-800/50' : ''
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] tracking-tight whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
};
