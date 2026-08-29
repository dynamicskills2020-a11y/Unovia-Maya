/**
 * Unovia AI - Top Navigation & Status Bar Component
 */

import React, { useState, useEffect } from 'react';
import {
  Globe,
  Battery,
  BatteryCharging,
  Wifi,
  Sparkles,
  ChevronDown,
  Volume2,
  VolumeX,
  Flashlight,
  Smartphone,
  ShieldCheck,
  Zap,
  LogIn,
  LogOut,
  User as UserIcon,
  Cloud
} from 'lucide-react';
import { SUPPORTED_LANGUAGES, AI_PERSONAS } from '../data/mockData';
import { LanguageCode, AIPersonaId } from '../types';
import { androidDevice, BatteryState } from '../services/device';
import { voiceEngine } from '../services/speech';
import type { User } from 'firebase/auth';

interface HeaderProps {
  currentLanguage: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  currentPersonaId: AIPersonaId;
  onPersonaChange: (personaId: AIPersonaId) => void;
  isVoiceActive: boolean;
  onOpenPhoneAssistant: () => void;
  user?: User | null;
  onSignIn?: () => void;
  onSignOut?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLanguage,
  onLanguageChange,
  currentPersonaId,
  onPersonaChange,
  onOpenPhoneAssistant,
  user,
  onSignIn,
  onSignOut,
}) => {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [personaMenuOpen, setPersonaMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [batteryState, setBatteryState] = useState<BatteryState>({ level: 88, charging: false });
  const [currentTime, setCurrentTime] = useState<string>('');
  const [isTorchActive, setIsTorchActive] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  const selectedLang = SUPPORTED_LANGUAGES.find(l => l.code === currentLanguage) || SUPPORTED_LANGUAGES[0];
  const selectedPersona = AI_PERSONAS.find(p => p.id === currentPersonaId) || AI_PERSONAS[0];

  useEffect(() => {
    // Update real time
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateClock();
    const interval = setInterval(updateClock, 30000);

    // Fetch battery
    androidDevice.getBatteryStatus().then(setBatteryState);

    return () => clearInterval(interval);
  }, []);

  const toggleTorch = async () => {
    const nextState = await androidDevice.toggleFlashlight();
    setIsTorchActive(nextState);
  };

  const toggleMute = () => {
    if (!isMuted) {
      voiceEngine.stopSpeaking();
    }
    setIsMuted(!isMuted);
  };

  return (
    <header className="relative w-full bg-[#0b0f19]/90 backdrop-blur-md border-b border-gray-800/80 z-40">
      {/* Android Device Status Bar */}
      <div className="flex items-center justify-between px-4 py-1 text-[11px] text-gray-400 font-mono border-b border-gray-800/40">
        <div className="flex items-center space-x-2">
          <span className="font-semibold text-gray-200">{currentTime || '10:30 AM'}</span>
          <span className="inline-flex items-center gap-1 text-[10px] text-indigo-400 font-sans font-medium px-1.5 py-0.5 rounded bg-indigo-950/60 border border-indigo-800/40">
            <Zap className="w-2.5 h-2.5" /> 5G Pro
          </span>
        </div>

        <div className="flex items-center space-x-3">
          <button
            id="header-torch-toggle"
            onClick={toggleTorch}
            title={isTorchActive ? 'Turn off Flashlight' : 'Turn on Flashlight'}
            className={`p-1 rounded transition-colors ${isTorchActive ? 'text-amber-400 bg-amber-950/60' : 'text-gray-400 hover:text-gray-200'}`}
          >
            <Flashlight className="w-3.5 h-3.5" />
          </button>

          <button
            id="header-phone-assistant-btn"
            onClick={onOpenPhoneAssistant}
            title="Open Phone Assistant Actions"
            className="flex items-center gap-1 text-gray-300 hover:text-indigo-400 transition-colors"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline text-[10px]">Android API</span>
          </button>

          <div className="flex items-center gap-1">
            <Wifi className="w-3.5 h-3.5 text-indigo-400" />
            {batteryState.charging ? (
              <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Battery className="w-3.5 h-3.5 text-gray-300" />
            )}
            <span>{batteryState.level}%</span>
          </div>
        </div>
      </div>

      {/* Main Brand & Persona Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white shadow-md shadow-indigo-600/30">
            <span className="font-heading font-black text-sm">
              U
            </span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-heading font-bold text-slate-100 text-sm sm:text-base tracking-widest uppercase">
                UNOVIA <span className="text-indigo-400 font-extrabold">AI</span>
              </span>
              <span className="hidden sm:inline-block text-[9px] uppercase font-bold tracking-tight px-1.5 py-0.5 rounded bg-indigo-950/80 text-indigo-300 border border-indigo-800/50">
                Academy Pro
              </span>
            </div>
            <p className="text-[10px] text-gray-400 tracking-tight hidden sm:block">
              Your Voice. Your AI. Your World.
            </p>
          </div>
        </div>

        {/* Right Controls: Persona + Language + Audio */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Persona Selector */}
          <div className="relative">
            <button
              id="header-persona-dropdown-btn"
              onClick={() => {
                setPersonaMenuOpen(!personaMenuOpen);
                setLangMenuOpen(false);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gray-900/90 hover:bg-gray-800 text-gray-200 text-xs border border-gray-800 transition-all"
            >
              <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${selectedPersona.avatarColor}`} />
              <span className="font-medium truncate max-w-[90px] sm:max-w-[120px]">
                {selectedPersona.name.replace('Unovia ', '')}
              </span>
              <ChevronDown className="w-3 h-3 text-gray-400" />
            </button>

            {personaMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl bg-gray-900 border border-gray-800 shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95">
                <div className="px-2.5 py-1.5 text-[11px] font-semibold text-gray-400 border-b border-gray-800 mb-1">
                  Select AI Persona
                </div>
                {AI_PERSONAS.map(persona => (
                  <button
                    key={persona.id}
                    onClick={() => {
                      onPersonaChange(persona.id);
                      setPersonaMenuOpen(false);
                    }}
                    className={`w-full text-left p-2 rounded-lg flex items-start gap-2.5 transition-colors ${
                      persona.id === currentPersonaId
                        ? 'bg-indigo-950/60 border border-indigo-800/40 text-indigo-200'
                        : 'hover:bg-gray-800/70 text-gray-300'
                    }`}
                  >
                    <div className={`w-3 h-3 mt-1 rounded-full bg-gradient-to-r ${persona.avatarColor} shrink-0`} />
                    <div>
                      <div className="text-xs font-semibold">{persona.name}</div>
                      <div className="text-[10px] text-gray-400 line-clamp-1">{persona.title}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Multilingual Indian Language Selector */}
          <div className="relative">
            <button
              id="header-lang-dropdown-btn"
              onClick={() => {
                setLangMenuOpen(!langMenuOpen);
                setPersonaMenuOpen(false);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gray-900/90 hover:bg-gray-800 text-gray-200 text-xs border border-gray-800 transition-all"
            >
              <span className="text-xs">{selectedLang.flag}</span>
              <span className="font-medium hidden xs:inline">{selectedLang.nativeName}</span>
              <span className="font-medium xs:hidden">{selectedLang.code.split('-')[0].toUpperCase()}</span>
              <ChevronDown className="w-3 h-3 text-gray-400" />
            </button>

            {langMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl bg-gray-900 border border-gray-800 shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95">
                <div className="px-2.5 py-1.5 text-[11px] font-semibold text-gray-400 border-b border-gray-800 mb-1 flex items-center justify-between">
                  <span>Supported Languages</span>
                  <Globe className="w-3 h-3 text-indigo-400" />
                </div>
                {SUPPORTED_LANGUAGES.map(lang => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      onLanguageChange(lang.code);
                      setLangMenuOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-lg flex items-center justify-between transition-colors ${
                      lang.code === currentLanguage
                        ? 'bg-indigo-950/60 border border-indigo-800/40 text-indigo-200'
                        : 'hover:bg-gray-800/70 text-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{lang.flag}</span>
                      <div>
                        <div className="text-xs font-semibold">{lang.nativeName}</div>
                        <div className="text-[10px] text-gray-400">{lang.name}</div>
                      </div>
                    </div>
                    {lang.code === currentLanguage && (
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mute/Audio toggle */}
          <button
            id="header-mute-toggle"
            onClick={toggleMute}
            className="p-1.5 rounded-lg bg-gray-900/80 hover:bg-gray-800 text-gray-300 hover:text-gray-100 border border-gray-800 transition-colors"
            title={isMuted ? 'Voice Muted' : 'Voice Audio Enabled'}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-indigo-400" />}
          </button>

          {/* Firebase Authentication & Cloud Sync Profile */}
          <div className="relative">
            {user ? (
              <button
                id="header-user-profile-btn"
                onClick={() => {
                  setUserMenuOpen(!userMenuOpen);
                  setLangMenuOpen(false);
                  setPersonaMenuOpen(false);
                }}
                className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-gray-900/90 hover:bg-gray-800 text-gray-200 text-xs border border-gray-800 transition-all"
                title={`Signed in as ${user.displayName || user.email}`}
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'User'}
                    className="w-5 h-5 rounded-full object-cover border border-indigo-500/50"
                  />
                ) : (
                  <div className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center text-[10px] font-bold text-white">
                    {(user.displayName || user.email || 'U')[0].toUpperCase()}
                  </div>
                )}
                <span className="font-medium hidden sm:inline max-w-[80px] truncate">
                  {user.displayName?.split(' ')[0] || 'Account'}
                </span>
                <ChevronDown className="w-3 h-3 text-gray-400" />
              </button>
            ) : (
              <button
                id="header-signin-btn"
                onClick={onSignIn}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm transition-all"
                title="Sign in with Google to sync chats with Firebase"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}

            {user && userMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl bg-gray-900 border border-gray-800 shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95">
                <div className="px-2 py-1.5 border-b border-gray-800 mb-1.5">
                  <div className="flex items-center gap-2">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt="Profile"
                        className="w-8 h-8 rounded-full border border-indigo-500/40"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-xs text-white">
                        {(user.displayName || user.email || 'U')[0].toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-gray-100 truncate">{user.displayName || 'Unovia User'}</div>
                      <div className="text-[10px] text-gray-400 truncate">{user.email}</div>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-1 text-[10px] text-emerald-400 font-medium bg-emerald-950/40 border border-emerald-800/40 px-2 py-0.5 rounded-md">
                    <Cloud className="w-3 h-3" />
                    <span>Firebase Cloud Sync Active</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setUserMenuOpen(false);
                    onSignOut?.();
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-lg flex items-center gap-2 hover:bg-rose-950/40 text-rose-300 hover:text-rose-200 transition-colors text-xs font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
