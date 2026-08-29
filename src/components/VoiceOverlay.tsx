/**
 * Unovia AI - Fullscreen Voice Interaction Overlay & Push-to-Talk Panel
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mic,
  MicOff,
  Square,
  Sparkles,
  Volume2,
  X,
  Globe,
  Radio,
  ArrowRight,
  RefreshCw,
  Lightbulb
} from 'lucide-react';
import { VoiceOrb } from './VoiceOrb';
import { LanguageCode } from '../types';
import { SUPPORTED_LANGUAGES } from '../data/mockData';
import { voiceEngine } from '../services/speech';
import { androidDevice } from '../services/device';

interface VoiceOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  currentLanguage: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onSendVoiceQuery: (query: string) => void;
  isThinking: boolean;
  isSpeaking: boolean;
  assistantResponseText?: string;
}

export const VoiceOverlay: React.FC<VoiceOverlayProps> = ({
  isOpen,
  onClose,
  currentLanguage,
  onLanguageChange,
  onSendVoiceQuery,
  isThinking,
  isSpeaking,
  assistantResponseText
}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimText, setInterimText] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const selectedLang = SUPPORTED_LANGUAGES.find(l => l.code === currentLanguage) || SUPPORTED_LANGUAGES[0];

  // Quick suggestions tailored to current language
  const promptSuggestions = {
    'en-IN': [
      'Explain Photosynthesis like I am in Class 8',
      'Draft a WhatsApp message to my customer',
      'Create a 30-second Instagram Reel script on AI',
      'Run my Morning Power Briefing routine',
      'Set an alarm for 6:30 AM tomorrow'
    ],
    'hi-IN': [
      'कक्षा 10 के लिए प्रकाश संश्लेषण (Photosynthesis) समझाइए',
      'ग्राहक के लिए एक व्यावसायिक व्हाट्सएप संदेश ड्राफ्ट करें',
      'एआई पर 30 सेकंड का इंस्टाग्राम रील स्क्रिप्ट बनाएं',
      'मेरा मॉर्निंग रूटीन शुरू करें',
      'कल सुबह 6:30 बजे का अलार्म लगाएं'
    ],
    'kn-IN': [
      'Unovia, explain photosynthesis in Kannada',
      'ಗ್ರಾಹಕರಿಗೆ ವಾಟ್ಸಾಪ್ ಸಂದೇಶವನ್ನು ಸಿದ್ಧಪಡಿಸಿ',
      'ಆರ್ಟಿಫಿಶಿಯಲ್ ಇಂಟೆಲಿಜೆನ್ಸ್ ಬಗ್ಗೆ 30 ಸೆಕೆಂಡಿನ ರೀಲ್ ಸ್ಕ್ರಿಪ್ಟ್ ಬರೆಯಿರಿ',
      'ನನ್ನ ಬೆಳಗಿನ ರೂಟಿನ್ ಪ್ರಾರಂಭಿಸಿ',
      'ನಾಳೆ ಬೆಳಿಗ್ಗೆ 6:30 ಕ್ಕೆ ಅಲಾರಾಂ ಹೊಂದಿಸಿ'
    ],
    'te-IN': [
      'కిరణజన్య సంయోగక్రియ (Photosynthesis) గురించి వివరించండి',
      'కస్టమర్ కోసం ప్రొఫెషనల్ వాట్సాప్ మెసేజ్ డ్రాఫ్ట్ చేయండి',
      'ఏఐ గురించి 30 సెకన్ల ఇన్‌స్టాగ్రామ్ రీల్ స్క్రిప్ట్ రాయండి',
      'నా మార్నింగ్ రొటీన్ రన్ చేయండి',
      'రేపు ఉదయం 6:30 కి అలారం సెట్ చేయండి'
    ],
    'ta-IN': [
      'ஒளிச்சேர்க்கை (Photosynthesis) பற்றி விரிவாக விளக்குங்கள்',
      'வாடிக்கையாளருக்கு வாட்ஸ்அப் செய்தி ஒன்றை உருவாக்கவும்',
      'AI பற்றி 30 வினாடி ரீல் ஸ்கிரிப்ட் எழுதவும்',
      'எனது காலை வழக்கத்தை இயக்கவும்',
      'நாளை காலை 6:30 மணிக்கு அலாரம் அமைக்கவும்'
    ]
  }[currentLanguage] || [
    'Explain quantum computing concepts',
    'Draft a business email for investors',
    'Run my content routine'
  ];

  // Auto-start listening when opened if idle
  useEffect(() => {
    if (isOpen && !isThinking && !isSpeaking) {
      startVoiceCapture();
    }
    return () => {
      voiceEngine.stopListening();
      setIsListening(false);
    };
  }, [isOpen, currentLanguage]);

  const startVoiceCapture = () => {
    setErrorMessage('');
    setTranscript('');
    setInterimText('');
    androidDevice.triggerHaptic('medium');

    voiceEngine.startListening({
      language: currentLanguage,
      onResult: (text, isFinal) => {
        if (isFinal) {
          setTranscript(text);
          setInterimText('');
          setIsListening(false);
          androidDevice.triggerHaptic('light');
          onSendVoiceQuery(text);
        } else {
          setInterimText(text);
        }
      },
      onError: (err) => {
        setIsListening(false);
        setErrorMessage('Could not capture audio. Tap the microphone to retry or select a prompt below.');
      },
      onEnd: () => {
        setIsListening(false);
      }
    });

    setIsListening(true);
  };

  const stopVoiceCapture = () => {
    voiceEngine.stopListening();
    setIsListening(false);
    if (interimText) {
      onSendVoiceQuery(interimText);
    }
  };

  const handleInterruptSpeaking = () => {
    voiceEngine.stopSpeaking();
    voiceEngine.playTone('cancel');
  };

  if (!isOpen) return null;

  const currentOrbState = isThinking
    ? 'thinking'
    : isSpeaking
    ? 'speaking'
    : isListening
    ? 'listening'
    : 'idle';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-xl"
      >
        <motion.div
          initial={{ scale: 0.9, y: 30 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 30 }}
          className="relative w-full max-w-xl bg-[#0b0f19] border border-gray-800 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden flex flex-col items-center text-center"
        >
          {/* Top Controls */}
          <div className="w-full flex items-center justify-between mb-4">
            {/* Language Switcher Pill */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-900/80 border border-gray-800 text-xs text-gray-300">
              <Globe className="w-3.5 h-3.5 text-indigo-400" />
              <span>{selectedLang.nativeName}</span>
              <select
                aria-label="Select voice recognition language"
                value={currentLanguage}
                onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
                className="bg-transparent text-gray-300 text-xs focus:outline-none cursor-pointer"
              >
                {SUPPORTED_LANGUAGES.map(l => (
                  <option key={l.code} value={l.code} className="bg-gray-900 text-gray-200">
                    {l.nativeName} ({l.name})
                  </option>
                ))}
              </select>
            </div>

            {/* Close Button */}
            <button
              id="voice-overlay-close-btn"
              onClick={() => {
                voiceEngine.stopListening();
                voiceEngine.stopSpeaking();
                onClose();
              }}
              className="p-2 rounded-full bg-gray-900 hover:bg-gray-800 text-gray-400 hover:text-gray-100 border border-gray-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Central Glowing AI Orb with Minimalist Ring Framing */}
          <div className="my-4 relative flex items-center justify-center">
            <div className="absolute w-[240px] h-[240px] rounded-full border border-indigo-400/10 pointer-events-none" />
            <div className="absolute w-[280px] h-[280px] rounded-full border border-dashed border-indigo-400/10 pointer-events-none" />
            <VoiceOrb
              state={currentOrbState}
              size="lg"
              onClick={isListening ? stopVoiceCapture : startVoiceCapture}
            />
          </div>

          {/* Dynamic Status Tag */}
          <div className="mt-2 mb-3">
            {isListening && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 text-xs font-semibold animate-pulse">
                <Radio className="w-3.5 h-3.5 text-emerald-400" />
                Listening to your voice ({selectedLang.nativeName})...
              </div>
            )}
            {isThinking && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-950/80 border border-indigo-700/60 text-indigo-300 text-xs font-semibold">
                <RefreshCw className="w-3.5 h-3.5 text-indigo-400 animate-spin" />
                Unovia Orchestrator reasoning...
              </div>
            )}
            {isSpeaking && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-950/80 border border-indigo-700/60 text-indigo-300 text-xs font-semibold">
                <Volume2 className="w-3.5 h-3.5 text-indigo-400 animate-bounce" />
                Speaking response...
              </div>
            )}
            {!isListening && !isThinking && !isSpeaking && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-900 border border-gray-800 text-gray-300 text-xs font-medium">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                Tap orb or button to speak
              </div>
            )}
          </div>

          {/* Live Transcript / Response Box */}
          <div className="w-full min-h-[75px] max-h-[140px] overflow-y-auto px-4 py-3 bg-[#030712]/80 border border-gray-800/90 rounded-2xl mb-4 flex items-center justify-center text-center glass">
            {isListening ? (
              <p className="text-gray-100 text-sm sm:text-base font-medium">
                {interimText || transcript || (
                  <span className="text-gray-500 italic">"Say something naturally in {selectedLang.nativeName}..."</span>
                )}
              </p>
            ) : isThinking ? (
              <p className="text-gray-300 text-sm italic">
                Processing: "{transcript}"...
              </p>
            ) : isSpeaking && assistantResponseText ? (
              <p className="text-indigo-200 text-xs sm:text-sm leading-relaxed line-clamp-3">
                "{assistantResponseText}"
              </p>
            ) : (
              <p className="text-gray-400 text-xs sm:text-sm">
                Ask questions, study concepts, draft messages, or control Android features.
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 mb-5">
            {isListening ? (
              <button
                id="voice-overlay-stop-mic-btn"
                onClick={stopVoiceCapture}
                className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold uppercase tracking-wider shadow-lg shadow-emerald-600/30 transition-transform active:scale-95"
              >
                <Square className="w-3.5 h-3.5 fill-white" />
                Done Speaking
              </button>
            ) : (
              <button
                id="voice-overlay-start-mic-btn"
                onClick={startVoiceCapture}
                className="flex items-center gap-2 px-8 py-3 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold uppercase tracking-widest shadow-lg shadow-indigo-600/20 transition-all active:scale-95"
              >
                <Mic className="w-4 h-4" />
                {isThinking ? 'Processing...' : 'Launch Voice'}
              </button>
            )}

            {isSpeaking && (
              <button
                id="voice-overlay-interrupt-btn"
                onClick={handleInterruptSpeaking}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-rose-950/80 hover:bg-rose-900 border border-rose-800 text-rose-300 text-xs font-semibold transition-colors"
              >
                <MicOff className="w-3.5 h-3.5" />
                Interrupt
              </button>
            )}
          </div>

          {/* Quick Voice Suggestions */}
          <div className="w-full text-left">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-400 mb-2 px-1">
              <Lightbulb className="w-3 h-3 text-amber-400" />
              <span>Suggested voice commands:</span>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-[110px] overflow-y-auto">
              {promptSuggestions.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    onSendVoiceQuery(prompt);
                    setTranscript(prompt);
                  }}
                  className="text-left text-[11px] px-3 py-1.5 rounded-xl bg-gray-900/90 hover:bg-white/5 hover:border-indigo-500/40 border border-gray-800 text-gray-300 hover:text-indigo-200 transition-all flex items-center gap-1.5 glass"
                >
                  <span className="line-clamp-1">{prompt}</span>
                  <ArrowRight className="w-2.5 h-2.5 shrink-0 opacity-60 text-indigo-400" />
                </button>
              ))}
            </div>
          </div>

          {errorMessage && (
            <p className="mt-3 text-xs text-rose-400 bg-rose-950/60 px-3 py-1.5 rounded-lg border border-rose-800/40">
              {errorMessage}
            </p>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
