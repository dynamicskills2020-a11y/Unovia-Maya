/**
 * Unovia AI - Production Chat View & Multi-Agent Interface
 * Brand: Unovia AI Academy Pro
 * Tagline: Your Voice. Your AI. Your World.
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Send,
  Mic,
  MicOff,
  Sparkles,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Globe,
  ExternalLink,
  Smartphone,
  BookOpen,
  Briefcase,
  PenTool,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
  Square,
  Share2,
  Sliders,
  History,
  AlertTriangle,
  Plus
} from 'lucide-react';
import {
  ChatMessage,
  AIMode,
  PhoneAction,
  LanguageCode,
  ResponseSettings,
  Conversation
} from '../types';
import { voiceEngine } from '../services/speech';
import { androidDevice } from '../services/device';
import { ResponseSettingsModal } from './ResponseSettingsModal';
import { ConversationHistoryDrawer } from './ConversationHistoryDrawer';

interface ChatViewProps {
  messages: ChatMessage[];
  conversations: Conversation[];
  currentConversationId: string;
  onSendMessage: (text: string, isVoice?: boolean) => void;
  onRegenerateLastMessage?: () => void;
  onStopGeneration?: () => void;
  onOpenVoiceOverlay: () => void;
  isGenerating: boolean;
  currentMode: AIMode;
  onModeChange: (mode: AIMode) => void;
  currentLanguage: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  responseSettings: ResponseSettings;
  onUpdateResponseSettings: (newSettings: Partial<ResponseSettings>) => void;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: string) => void;
  onRenameConversation: (id: string, newTitle: string) => void;
  onClearCurrentConversation: () => void;
  onExecutePhoneAction: (action: PhoneAction) => void;
  onCancelPhoneAction: (actionId: string) => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  messages,
  conversations,
  currentConversationId,
  onSendMessage,
  onRegenerateLastMessage,
  onStopGeneration,
  onOpenVoiceOverlay,
  isGenerating,
  currentMode,
  onModeChange,
  currentLanguage,
  onLanguageChange,
  responseSettings,
  onUpdateResponseSettings,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  onRenameConversation,
  onClearCurrentConversation,
  onExecutePhoneAction,
  onCancelPhoneAction,
}) => {
  const [inputText, setInputText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [shareToast, setShareToast] = useState<string | null>(null);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [isInlineListening, setIsInlineListening] = useState(false);
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isGenerating]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim() || isGenerating) return;
    onSendMessage(inputText.trim(), false);
    setInputText('');
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleShare = async (text: string) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Unovia AI Response',
          text: `${text}\n\n— Generated via Unovia AI Academy Pro`,
        });
      } catch (e) {
        // user cancelled or share failed, fallback to copy
        copyShareFallback(text);
      }
    } else {
      copyShareFallback(text);
    }
  };

  const copyShareFallback = (text: string) => {
    navigator.clipboard.writeText(text);
    setShareToast('Copied to clipboard for sharing!');
    setTimeout(() => setShareToast(null), 2500);
  };

  const handleSpeak = (id: string, text: string) => {
    if (speakingMessageId === id) {
      voiceEngine.stopSpeaking();
      setSpeakingMessageId(null);
    } else {
      voiceEngine.stopSpeaking();
      setSpeakingMessageId(id);
      voiceEngine.speak(
        text,
        currentLanguage,
        {
          rate: responseSettings.speechSpeed || 1.0,
          onStart: () => setSpeakingMessageId(id),
          onEnd: () => setSpeakingMessageId(null),
        }
      );
    }
  };

  // Inline Voice Dictation directly into input
  const toggleInlineListening = () => {
    if (isInlineListening) {
      voiceEngine.stopListening();
      setIsInlineListening(false);
    } else {
      setIsInlineListening(true);
      androidDevice.triggerHaptic('light');

      voiceEngine.startListening({
        language: currentLanguage,
        onResult: (transcript, isFinal) => {
          setInputText(transcript);
          if (isFinal) {
            setIsInlineListening(false);
            androidDevice.triggerHaptic('medium');
          }
        },
        onError: () => {
          setIsInlineListening(false);
        },
        onEnd: () => {
          setIsInlineListening(false);
        },
      });
    }
  };

  // Format codeblocks and markdown text cleanly
  const renderFormattedMessage = (text: string) => {
    // Check if contains codeblock ```
    const codeBlockRegex = /```([a-zA-Z]*)\n([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push({
          type: 'text',
          content: text.slice(lastIndex, match.index),
        });
      }
      parts.push({
        type: 'code',
        lang: match[1] || 'code',
        content: match[2].trim(),
      });
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < text.length) {
      parts.push({
        type: 'text',
        content: text.slice(lastIndex),
      });
    }

    if (parts.length === 0) {
      parts.push({ type: 'text', content: text });
    }

    return (
      <div className="space-y-2">
        {parts.map((part, idx) => {
          if (part.type === 'code') {
            return (
              <div key={idx} className="my-2 rounded-xl overflow-hidden bg-[#030712] border border-gray-800 text-xs font-mono">
                <div className="flex items-center justify-between px-3 py-1.5 bg-gray-900 border-b border-gray-800 text-[10px] text-gray-400">
                  <span>{part.lang}</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(part.content);
                      setShareToast('Code copied to clipboard!');
                      setTimeout(() => setShareToast(null), 2000);
                    }}
                    className="hover:text-indigo-300 transition-colors flex items-center gap-1"
                  >
                    <Copy className="w-2.5 h-2.5" />
                    <span>Copy Code</span>
                  </button>
                </div>
                <pre className="p-3 overflow-x-auto text-indigo-200">
                  <code>{part.content}</code>
                </pre>
              </div>
            );
          }

          // Plain text with bold and list styling
          return (
            <div key={idx} className="whitespace-pre-wrap leading-relaxed">
              {part.content}
            </div>
          );
        })}
      </div>
    );
  };

  const lastAssistantIndex = messages.map(m => m.sender).lastIndexOf('assistant');

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#030712] relative">
      {/* Toast Notification Banner */}
      <AnimatePresence>
        {shareToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-14 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-indigo-600 text-white text-xs font-semibold shadow-xl flex items-center gap-2"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{shareToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header Bar: History + Mode Selector + Settings */}
      <div className="flex items-center justify-between gap-1.5 px-3 py-2 bg-[#0b0f19]/90 border-b border-gray-800/80 z-20">
        {/* Left: History & New Chat */}
        <div className="flex items-center gap-1.5">
          <button
            id="open-chat-history-btn"
            onClick={() => setIsHistoryDrawerOpen(true)}
            className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-xl bg-gray-900/80 hover:bg-gray-800 text-gray-300 border border-gray-800 transition-colors"
            title="Open Conversation History"
          >
            <History className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Chats</span>
          </button>

          <button
            id="quick-new-chat-btn"
            onClick={onNewChat}
            className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-xl bg-gray-900/80 hover:bg-gray-800 text-gray-300 border border-gray-800 transition-colors"
            title="Start New Conversation"
          >
            <Plus className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">New</span>
          </button>
        </div>

        {/* Center: Modes Navigation */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-[50%] sm:max-w-none">
          <button
            id="mode-btn-assistant"
            onClick={() => onModeChange('assistant')}
            className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full whitespace-nowrap transition-all ${
              currentMode === 'assistant'
                ? 'bg-indigo-950 text-indigo-300 border border-indigo-700/60 font-semibold'
                : 'bg-gray-900/60 text-gray-400 hover:text-gray-200 border border-gray-800/50'
            }`}
          >
            <Sparkles className="w-3 h-3" /> Assistant
          </button>

          <button
            id="mode-btn-tutor"
            onClick={() => onModeChange('tutor')}
            className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full whitespace-nowrap transition-all ${
              currentMode === 'tutor'
                ? 'bg-indigo-950 text-indigo-300 border border-indigo-700/60 font-semibold'
                : 'bg-gray-900/60 text-gray-400 hover:text-gray-200 border border-gray-800/50'
            }`}
          >
            <BookOpen className="w-3 h-3" /> AI Tutor
          </button>

          <button
            id="mode-btn-mentor"
            onClick={() => onModeChange('mentor')}
            className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full whitespace-nowrap transition-all ${
              currentMode === 'mentor'
                ? 'bg-indigo-950 text-indigo-300 border border-indigo-700/60 font-semibold'
                : 'bg-gray-900/60 text-gray-400 hover:text-gray-200 border border-gray-800/50'
            }`}
          >
            <Briefcase className="w-3 h-3" /> Business
          </button>

          <button
            id="mode-btn-creator"
            onClick={() => onModeChange('creator')}
            className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full whitespace-nowrap transition-all ${
              currentMode === 'creator'
                ? 'bg-indigo-950 text-indigo-300 border border-indigo-700/60 font-semibold'
                : 'bg-gray-900/60 text-gray-400 hover:text-gray-200 border border-gray-800/50'
            }`}
          >
            <PenTool className="w-3 h-3" /> Creator
          </button>
        </div>

        {/* Right: Response Settings Button */}
        <div className="flex items-center gap-1.5">
          <button
            id="open-response-settings-btn"
            onClick={() => setIsSettingsModalOpen(true)}
            className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-xl bg-gray-900/80 hover:bg-gray-800 text-gray-300 border border-gray-800 transition-colors"
            title="Configure Response & Voice Settings"
          >
            <Sliders className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Settings</span>
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
        {messages.map((msg, index) => (
          <motion.div
            key={msg.id || index}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            {/* Multi-Agent Orchestration Chain */}
            {msg.sender === 'assistant' && msg.agentChain && msg.agentChain.length > 0 && (
              <div className="mb-1.5 flex flex-wrap items-center gap-1 text-[10px] text-indigo-300 font-mono bg-indigo-950/40 px-2.5 py-1 rounded-lg border border-indigo-900/50">
                <span className="text-gray-400 font-sans font-medium">Orchestrated Chain:</span>
                {msg.agentChain.map((step, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1 bg-indigo-950/80 px-1.5 py-0.5 rounded border border-indigo-800/40">
                    <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
                    <span>{step.agentName}</span>
                    {idx < (msg.agentChain?.length || 0) - 1 && <ArrowRight className="w-2 h-2 text-gray-500" />}
                  </span>
                ))}
              </div>
            )}

            {/* Message Bubble Container */}
            <div
              className={`max-w-[92%] sm:max-w-[82%] rounded-2xl p-3.5 sm:p-4 text-xs sm:text-sm leading-relaxed shadow-md ${
                msg.sender === 'user'
                  ? 'bg-indigo-600 text-white rounded-br-none shadow-indigo-600/10'
                  : 'bg-gray-900/90 border border-gray-800 text-gray-100 rounded-bl-none'
              }`}
            >
              {/* Voice Input Indicator Badge */}
              {msg.isVoiceInput && (
                <div className="flex items-center gap-1 text-[10px] text-indigo-200/80 mb-1 font-mono">
                  <Mic className="w-2.5 h-2.5" /> Voice Input
                </div>
              )}

              {/* Formatted Content */}
              {renderFormattedMessage(msg.text || msg.content || '')}

              {/* Image attachment if provided */}
              {msg.imageUrl && (
                <div className="mt-3 rounded-xl overflow-hidden border border-gray-700/60 max-w-sm">
                  <img src={msg.imageUrl} alt="Attached vision item" className="w-full h-auto object-cover" />
                </div>
              )}

              {/* Verified Search Grounding Sources */}
              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-gray-800">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-indigo-400 mb-1.5">
                    <Globe className="w-3 h-3" />
                    <span>Verified Web Sources:</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {msg.sources.map((src, sIdx) => (
                      <a
                        key={sIdx}
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] px-2 py-1 rounded bg-gray-800/90 hover:bg-gray-700 text-gray-300 hover:text-indigo-300 border border-gray-700 transition-colors"
                      >
                        <span className="truncate max-w-[180px]">{src.title}</span>
                        <ExternalLink className="w-2.5 h-2.5 shrink-0 opacity-70" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Phone Action Proposal Box with Confirmation */}
              {msg.phoneActionProposed && (
                <div className="mt-3 p-3 rounded-xl bg-[#030712]/90 border border-indigo-800/50 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
                      <Smartphone className="w-3.5 h-3.5 text-indigo-400" />
                      <span>{msg.phoneActionProposed.title}</span>
                    </div>
                    {msg.phoneActionProposed.isSensitive && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800/50">
                        <AlertTriangle className="w-2.5 h-2.5" /> Requires Confirmation
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] text-gray-300">
                    {msg.phoneActionProposed.description}
                  </p>

                  {msg.phoneActionProposed.status === 'proposed' ? (
                    <div className="flex items-center gap-2 mt-1">
                      <button
                        onClick={() => onExecutePhoneAction(msg.phoneActionProposed!)}
                        className="flex-1 py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                      >
                        <Check className="w-3 h-3" /> Approve & Execute
                      </button>
                      <button
                        onClick={() => onCancelPhoneAction(msg.phoneActionProposed!.id)}
                        className="py-1.5 px-3 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-medium transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : msg.phoneActionProposed.status === 'executed' ? (
                    <div className="flex items-center gap-1 text-xs text-emerald-400 font-semibold bg-emerald-950/50 px-2.5 py-1 rounded border border-emerald-800/40">
                      <CheckCircle2 className="w-3 h-3" /> Action executed on device
                    </div>
                  ) : (
                    <div className="text-xs text-gray-500 italic">
                      Action cancelled by user.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bubble Footer Action Controls (Listen, Copy, Share, Regenerate) */}
            {msg.sender === 'assistant' && (
              <div className="flex items-center gap-3 mt-1 px-1 text-[11px] text-gray-400">
                {/* TTS Listen Button */}
                <button
                  onClick={() => handleSpeak(msg.id, msg.text)}
                  className={`hover:text-indigo-400 flex items-center gap-1 transition-colors ${
                    speakingMessageId === msg.id ? 'text-indigo-400 font-semibold' : ''
                  }`}
                  title="Speak Response with Voice Synthesis"
                >
                  {speakingMessageId === msg.id ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                  <span>{speakingMessageId === msg.id ? 'Stop' : 'Listen'}</span>
                </button>

                <span>•</span>

                {/* Copy Text Button */}
                <button
                  onClick={() => handleCopy(msg.id, msg.text)}
                  className="hover:text-gray-200 flex items-center gap-1 transition-colors"
                  title="Copy Response Text"
                >
                  {copiedId === msg.id ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>

                <span>•</span>

                {/* Share Button */}
                <button
                  onClick={() => handleShare(msg.text)}
                  className="hover:text-gray-200 flex items-center gap-1 transition-colors"
                  title="Share Response"
                >
                  <Share2 className="w-3 h-3" />
                  <span>Share</span>
                </button>

                {/* Regenerate Button (on latest assistant response) */}
                {index === lastAssistantIndex && onRegenerateLastMessage && (
                  <>
                    <span>•</span>
                    <button
                      onClick={onRegenerateLastMessage}
                      disabled={isGenerating}
                      className="hover:text-indigo-300 flex items-center gap-1 transition-colors disabled:opacity-50"
                      title="Regenerate Response"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Regenerate</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </motion.div>
        ))}

        {/* Loading / Generating State with Stop Button */}
        {isGenerating && (
          <div className="flex items-center justify-between gap-3 text-xs text-indigo-300 bg-gray-900 border border-gray-800 px-4 py-2.5 rounded-2xl rounded-bl-none max-w-sm animate-pulse">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 animate-spin text-indigo-400 shrink-0" />
              <span>Unovia AI is reasoning...</span>
            </div>
            {onStopGeneration && (
              <button
                onClick={onStopGeneration}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-800 text-rose-300 text-[10px] font-semibold transition-colors"
              >
                <Square className="w-2.5 h-2.5 fill-current" />
                <span>Stop</span>
              </button>
            )}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="p-3 bg-[#0b0f19]/95 border-t border-gray-800/80 z-20">
        <form onSubmit={handleSubmit} className="flex items-center gap-2 max-w-4xl mx-auto">
          {/* Main Fullscreen Voice Overlay Launcher */}
          <button
            type="button"
            id="chat-voice-modal-btn"
            onClick={onOpenVoiceOverlay}
            title="Open Fullscreen Voice Assistant"
            className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20 hover:scale-105 active:scale-95 transition-transform shrink-0"
          >
            <Mic className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          {/* Text Input Container with Inline Dictation Mic */}
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              id="chat-text-input"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                isInlineListening
                  ? `Listening to your voice (${currentLanguage})...`
                  : 'Ask Unovia to explain, write ads, study math, draft messages...'
              }
              disabled={isGenerating}
              className={`w-full bg-[#030712] border text-gray-100 text-xs sm:text-sm rounded-xl pl-4 pr-10 py-2.5 focus:outline-none transition-colors placeholder:text-gray-500 ${
                isInlineListening
                  ? 'border-emerald-500 ring-1 ring-emerald-500/50 bg-emerald-950/10'
                  : 'border-gray-800 focus:border-indigo-500'
              }`}
            />

            {/* Inline Dictation Button */}
            <button
              type="button"
              onClick={toggleInlineListening}
              title={isInlineListening ? 'Stop Listening' : 'Dictate with Voice'}
              className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg transition-colors ${
                isInlineListening
                  ? 'text-emerald-400 bg-emerald-950/60 animate-pulse'
                  : 'text-gray-400 hover:text-indigo-400'
              }`}
            >
              <Mic className="w-4 h-4" />
            </button>
          </div>

          {/* Send / Stop Action Button */}
          {isGenerating && onStopGeneration ? (
            <button
              type="button"
              onClick={onStopGeneration}
              className="p-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white transition-colors shrink-0 font-semibold flex items-center gap-1 text-xs"
              title="Stop Generation"
            >
              <Square className="w-4 h-4 fill-white" />
            </button>
          ) : (
            <button
              type="submit"
              id="chat-send-btn"
              disabled={!inputText.trim() || isGenerating}
              className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-800 disabled:text-gray-600 text-white transition-colors shrink-0 font-semibold"
              title="Send Message"
            >
              <Send className="w-4 h-4" />
            </button>
          )}
        </form>
      </div>

      {/* Response Settings Modal */}
      <ResponseSettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        settings={responseSettings}
        onUpdateSettings={onUpdateResponseSettings}
        currentLanguage={currentLanguage}
        onLanguageChange={onLanguageChange}
      />

      {/* Conversation History Drawer */}
      <ConversationHistoryDrawer
        isOpen={isHistoryDrawerOpen}
        onClose={() => setIsHistoryDrawerOpen(false)}
        conversations={conversations}
        currentConversationId={currentConversationId}
        onSelectConversation={onSelectConversation}
        onNewChat={onNewChat}
        onDeleteConversation={onDeleteConversation}
        onRenameConversation={onRenameConversation}
        onClearCurrentConversation={onClearCurrentConversation}
      />
    </div>
  );
};
