/**
 * Unovia AI - Main Application Component
 * Brand: Unovia AI Academy Pro
 * Tagline: Your Voice. Your AI. Your World.
 */

import React, { useState, useEffect, useRef } from 'react';
import { AndroidFrame } from './components/AndroidFrame';
import { ChatView } from './components/ChatView';
import { TutorModeView } from './components/TutorModeView';
import { StudyModeView } from './components/StudyModeView';
import { VisionStudioView } from './components/VisionStudioView';
import { CreatorStudioView } from './components/CreatorStudioView';
import { ImageStudioView } from './components/ImageStudioView';
import { DocumentAiView } from './components/DocumentAiView';
import { RoutinesView } from './components/RoutinesView';
import { MemoryView } from './components/MemoryView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { VoiceOverlay } from './components/VoiceOverlay';
import { PhoneAssistantModal } from './components/PhoneAssistantModal';

import {
  ChatMessage,
  AIMode,
  LanguageCode,
  AIPersonaId,
  PhoneAction,
  Conversation,
  ResponseSettings,
} from './types';
import { INITIAL_CHAT_MESSAGES, AI_PERSONAS, SAMPLE_MEMORIES } from './data/mockData';
import { sendChatMessage } from './services/api';
import { voiceEngine } from './services/speech';
import { androidDevice } from './services/device';
import {
  auth,
  signInWithGoogle,
  logOut,
  saveConversationToFirestore,
  deleteConversationFromFirestore,
  subscribeToUserConversations,
  saveUserSettingsToFirestore,
} from './services/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

const CONVERSATIONS_STORAGE_KEY = 'unovia_conversations_v2';
const SETTINGS_STORAGE_KEY = 'unovia_response_settings_v2';

const DEFAULT_SETTINGS: ResponseSettings = {
  responseLength: 'balanced',
  teachingLevel: 'Undergraduate',
  tone: 'friendly',
  voiceEnabled: true,
  autoRead: false,
  speechSpeed: 1.0,
  enableWebSearch: true,
};

export function App() {
  // Firebase User State
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);

  // Navigation & View State
  const [currentView, setCurrentView] = useState<string>('chat');
  const [currentMode, setCurrentMode] = useState<AIMode>('assistant');
  const [currentLanguage, setCurrentLanguage] = useState<LanguageCode>('en-IN');
  const [currentPersonaId, setCurrentPersonaId] = useState<AIPersonaId>('unovia-assistant');

  // Response Settings State
  const [responseSettings, setResponseSettings] = useState<ResponseSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // Conversations State
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    try {
      const saved = localStorage.getItem(CONVERSATIONS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {}

    const initialConv: Conversation = {
      id: `conv-${Date.now()}`,
      userId: 'user-default',
      title: 'Welcome to Unovia AI',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: INITIAL_CHAT_MESSAGES,
      mode: 'assistant',
      language: 'en-IN',
    };
    return [initialConv];
  });

  const [currentConversationId, setCurrentConversationId] = useState<string>(() => {
    return conversations[0]?.id || `conv-${Date.now()}`;
  });

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Voice Modal State
  const [isVoiceOverlayOpen, setIsVoiceOverlayOpen] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [lastAssistantSpeechText, setLastAssistantSpeechText] = useState<string>('');

  // Phone Assistant Modal
  const [isPhoneModalOpen, setIsPhoneModalOpen] = useState<boolean>(false);

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Real-time Firestore synchronization when user is authenticated
  useEffect(() => {
    if (!user) return;

    const unsubscribe = subscribeToUserConversations(user.uid, (cloudConvs) => {
      if (cloudConvs.length > 0) {
        setConversations(cloudConvs);
        // Ensure active conversation is valid
        if (!cloudConvs.some(c => c.id === currentConversationId)) {
          setCurrentConversationId(cloudConvs[0].id);
        }
      } else {
        // If user has no conversations in cloud, upload the first welcome chat
        const defaultConv: Conversation = {
          id: `conv-${Date.now()}`,
          userId: user.uid,
          title: 'Welcome to Unovia AI',
          createdAt: Date.now(),
          updatedAt: Date.now(),
          messages: INITIAL_CHAT_MESSAGES,
          mode: 'assistant',
          language: 'en-IN',
        };
        saveConversationToFirestore(defaultConv, user.uid);
      }
    });

    return () => unsubscribe();
  }, [user]);

  // Save settings to localStorage and Firestore
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(responseSettings));
    } catch {}

    if (user) {
      saveUserSettingsToFirestore(user.uid, responseSettings, user).catch(console.error);
    }
  }, [responseSettings, user]);

  // Save conversations to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CONVERSATIONS_STORAGE_KEY, JSON.stringify(conversations));
    } catch {}
  }, [conversations]);

  // Active conversation helper
  const activeConversation = conversations.find(c => c.id === currentConversationId) || conversations[0];
  const activeMessages = activeConversation?.messages || [];

  // Authentication Actions
  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Google Sign In failed:', err);
    }
  };

  const handleSignOut = async () => {
    try {
      await logOut();
    } catch (err) {
      console.error('Sign Out failed:', err);
    }
  };

  // Update response settings handler
  const handleUpdateResponseSettings = (newSettings: Partial<ResponseSettings>) => {
    setResponseSettings(prev => ({ ...prev, ...newSettings }));
  };

  // Conversation Management Handlers
  const handleNewChat = () => {
    const newConv: Conversation = {
      id: `conv-${Date.now()}`,
      userId: user?.uid || 'user-default',
      title: 'New Conversation',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: INITIAL_CHAT_MESSAGES,
      mode: currentMode,
      language: currentLanguage,
    };

    setConversations(prev => [newConv, ...prev]);
    setCurrentConversationId(newConv.id);

    if (user) {
      saveConversationToFirestore(newConv, user.uid).catch(console.error);
    }
  };

  const handleSelectConversation = (id: string) => {
    setCurrentConversationId(id);
    const selected = conversations.find(c => c.id === id);
    if (selected) {
      if (selected.mode) setCurrentMode(selected.mode);
      if (selected.language) setCurrentLanguage(selected.language);
    }
  };

  const handleDeleteConversation = (id: string) => {
    if (user) {
      deleteConversationFromFirestore(id).catch(console.error);
    }

    setConversations(prev => {
      const remaining = prev.filter(c => c.id !== id);
      if (remaining.length === 0) {
        const fresh: Conversation = {
          id: `conv-${Date.now()}`,
          userId: user?.uid || 'user-default',
          title: 'New Conversation',
          createdAt: Date.now(),
          updatedAt: Date.now(),
          messages: INITIAL_CHAT_MESSAGES,
          mode: 'assistant',
          language: 'en-IN',
        };
        setCurrentConversationId(fresh.id);
        if (user) {
          saveConversationToFirestore(fresh, user.uid).catch(console.error);
        }
        return [fresh];
      }
      if (currentConversationId === id) {
        setCurrentConversationId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleRenameConversation = (id: string, newTitle: string) => {
    setConversations(prev =>
      prev.map(c => {
        if (c.id === id) {
          const updated = { ...c, title: newTitle, updatedAt: Date.now() };
          if (user) {
            saveConversationToFirestore(updated, user.uid).catch(console.error);
          }
          return updated;
        }
        return c;
      })
    );
  };

  const handleClearCurrentConversation = () => {
    setConversations(prev =>
      prev.map(c => {
        if (c.id === currentConversationId) {
          const cleared = { ...c, messages: INITIAL_CHAT_MESSAGES, updatedAt: Date.now() };
          if (user) {
            saveConversationToFirestore(cleared, user.uid).catch(console.error);
          }
          return cleared;
        }
        return c;
      })
    );
  };

  // Stop active AI generation
  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsGenerating(false);
  };

  // Main Send Message Handler
  const handleSendMessage = async (text: string, isVoice: boolean = false) => {
    if (!text.trim() || isGenerating) return;

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      role: 'user',
      content: text.trim(),
      text: text.trim(),
      timestamp: Date.now(),
      isVoiceInput: isVoice,
    };

    const currentConv = activeConversation;
    const isFirstUserMessage = currentConv.messages.filter(m => m.sender === 'user').length === 0;

    // Auto-generate title if default
    let newTitle = currentConv.title;
    if (isFirstUserMessage || currentConv.title === 'New Conversation' || currentConv.title === 'Welcome to Unovia AI') {
      newTitle = text.trim().slice(0, 32) + (text.length > 32 ? '...' : '');
    }

    const updatedMessages = [...currentConv.messages, userMessage];

    // Update state immediately
    setConversations(prev =>
      prev.map(c =>
        c.id === currentConversationId
          ? {
              ...c,
              title: newTitle,
              updatedAt: Date.now(),
              messages: updatedMessages,
              mode: currentMode,
              language: currentLanguage,
            }
          : c
      )
    );

    setIsGenerating(true);
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const activePersona = AI_PERSONAS.find(p => p.id === currentPersonaId);

      const response = await sendChatMessage({
        prompt: text.trim(),
        conversationHistory: updatedMessages,
        mode: currentMode,
        language: currentLanguage,
        responseSettings,
        personaAddition: activePersona ? activePersona.systemPromptAddition : undefined,
        memories: SAMPLE_MEMORIES,
        enableWebSearch: responseSettings.enableWebSearch,
        signal: controller.signal,
      });

      const assistantMessage: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        role: 'assistant',
        content: response.text,
        text: response.text,
        timestamp: Date.now(),
        agentChain: response.agentChain,
        sources: response.sources,
        phoneActionProposed: response.phoneActionProposed,
      };

      const finalMessages = [...updatedMessages, assistantMessage];

      setConversations(prev =>
        prev.map(c =>
          c.id === currentConversationId
            ? {
                ...c,
                updatedAt: Date.now(),
                messages: finalMessages,
              }
            : c
        )
      );

      if (user) {
        saveConversationToFirestore(
          {
            ...currentConv,
            title: newTitle,
            updatedAt: Date.now(),
            messages: finalMessages,
            mode: currentMode,
            language: currentLanguage,
          },
          user.uid
        ).catch(console.error);
      }

      setLastAssistantSpeechText(response.text);

      // Auto-read audio if voice input was used or autoRead setting is on
      if (isVoice || responseSettings.autoRead) {
        setIsSpeaking(true);
        voiceEngine.speak(
          response.text,
          currentLanguage,
          {
            rate: responseSettings.speechSpeed || 1.0,
            onStart: () => setIsSpeaking(true),
            onEnd: () => setIsSpeaking(false),
          }
        );
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        // Generation stopped by user
        return;
      }
      const errorMessage: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        role: 'assistant',
        content: 'Unable to connect to AI. Please try again in a moment.',
        text: 'Unable to connect to AI. Please try again in a moment.',
        timestamp: Date.now(),
      };

      setConversations(prev =>
        prev.map(c =>
          c.id === currentConversationId
            ? {
                ...c,
                updatedAt: Date.now(),
                messages: [...c.messages, errorMessage],
              }
            : c
        )
      );
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  // Regenerate last assistant response
  const handleRegenerateLastMessage = () => {
    if (isGenerating) return;
    const currentConv = activeConversation;
    const lastUserIdx = currentConv.messages.map(m => m.sender).lastIndexOf('user');
    if (lastUserIdx === -1) return;

    const lastUserPrompt = currentConv.messages[lastUserIdx].text;
    // Remove messages after the last user prompt
    const prunedMessages = currentConv.messages.slice(0, lastUserIdx);

    setConversations(prev =>
      prev.map(c =>
        c.id === currentConversationId
          ? {
              ...c,
              updatedAt: Date.now(),
              messages: prunedMessages,
            }
          : c
      )
    );

    // Re-send user prompt
    handleSendMessage(lastUserPrompt, false);
  };

  // Phone Action Execution Handler
  const handleExecutePhoneAction = (action: PhoneAction) => {
    androidDevice.triggerHaptic('heavy');
    const params = action.parameters || action.params || {};

    if (action.actionType === 'whatsapp_draft' || action.actionType === 'whatsapp_send') {
      androidDevice.openWhatsApp(params.message || '', params.recipient);
    } else if (action.actionType === 'make_call') {
      androidDevice.initiatePhoneCall(params.phoneNumber || '');
    } else if (action.actionType === 'send_sms') {
      androidDevice.initiateSms(params.recipient || '', params.message);
    } else if (action.actionType === 'toggle_flashlight' || action.actionType === 'toggle_torch') {
      androidDevice.toggleFlashlight(params.state);
    } else if (action.actionType === 'set_alarm') {
      androidDevice.addAlarm(params.time || '07:00 AM', params.label || 'Unovia Alarm');
    } else if (action.actionType === 'set_timer') {
      androidDevice.startTimer(params.durationSeconds || 300, params.label || 'Unovia Timer');
    }

    setConversations(prev =>
      prev.map(c => ({
        ...c,
        messages: c.messages.map(m => {
          if (m.phoneActionProposed?.id === action.id) {
            return {
              ...m,
              phoneActionProposed: { ...m.phoneActionProposed, status: 'executed' },
            };
          }
          return m;
        }),
      }))
    );

    voiceEngine.playTone('success');
  };

  const handleCancelPhoneAction = (actionId: string) => {
    setConversations(prev =>
      prev.map(c => ({
        ...c,
        messages: c.messages.map(m => {
          if (m.phoneActionProposed?.id === actionId) {
            return {
              ...m,
              phoneActionProposed: { ...m.phoneActionProposed, status: 'cancelled' },
            };
          }
          return m;
        }),
      }))
    );
    voiceEngine.playTone('cancel');
  };

  const handleOpenVoiceWithPrompt = (initialPrompt?: string) => {
    setIsVoiceOverlayOpen(true);
    if (initialPrompt) {
      handleSendMessage(initialPrompt, true);
    }
  };

  return (
    <AndroidFrame
      currentView={currentView}
      onViewChange={setCurrentView}
      currentLanguage={currentLanguage}
      onLanguageChange={setCurrentLanguage}
      currentPersonaId={currentPersonaId}
      onPersonaChange={setCurrentPersonaId}
      onOpenVoice={() => setIsVoiceOverlayOpen(true)}
      onOpenPhoneAssistant={() => setIsPhoneModalOpen(true)}
      user={user}
      onSignIn={handleSignIn}
      onSignOut={handleSignOut}
    >
      {/* View 1: AI Chat & Voice Assistant */}
      {currentView === 'chat' && (
        <ChatView
          messages={activeMessages}
          conversations={conversations}
          currentConversationId={currentConversationId}
          onSendMessage={handleSendMessage}
          onRegenerateLastMessage={handleRegenerateLastMessage}
          onStopGeneration={handleStopGeneration}
          onOpenVoiceOverlay={() => setIsVoiceOverlayOpen(true)}
          isGenerating={isGenerating}
          currentMode={currentMode}
          onModeChange={setCurrentMode}
          currentLanguage={currentLanguage}
          onLanguageChange={setCurrentLanguage}
          responseSettings={responseSettings}
          onUpdateResponseSettings={handleUpdateResponseSettings}
          onSelectConversation={handleSelectConversation}
          onNewChat={handleNewChat}
          onDeleteConversation={handleDeleteConversation}
          onRenameConversation={handleRenameConversation}
          onClearCurrentConversation={handleClearCurrentConversation}
          onExecutePhoneAction={handleExecutePhoneAction}
          onCancelPhoneAction={handleCancelPhoneAction}
        />
      )}

      {/* View 2: AI Tutor */}
      {currentView === 'tutor' && (
        <TutorModeView
          currentLanguage={currentLanguage}
          onOpenVoice={handleOpenVoiceWithPrompt}
        />
      )}

      {/* View 3: Whiteboard & Study Mode */}
      {currentView === 'study' && (
        <StudyModeView currentLanguage={currentLanguage} />
      )}

      {/* View 4: Vision AI Lens */}
      {currentView === 'vision' && (
        <VisionStudioView currentLanguage={currentLanguage} />
      )}

      {/* View 5: Creator Studio */}
      {currentView === 'creator' && (
        <CreatorStudioView currentLanguage={currentLanguage} />
      )}

      {/* View 6: Art Studio */}
      {currentView === 'image' && (
        <ImageStudioView />
      )}

      {/* View 7: Document AI */}
      {currentView === 'document' && (
        <DocumentAiView currentLanguage={currentLanguage} />
      )}

      {/* View 8: Smart Routines */}
      {currentView === 'routines' && (
        <RoutinesView currentLanguage={currentLanguage} />
      )}

      {/* View 9: Long-Term Memory */}
      {currentView === 'memory' && (
        <MemoryView />
      )}

      {/* View 10: Academy Pro Management & LMS */}
      {currentView === 'admin' && (
        <AdminDashboardView
          userId={user?.uid || 'scholar-default'}
          userName={user?.displayName || 'Scholar'}
          userEmail={user?.email || 'scholar@unovia.ai'}
          userRole="admin"
        />
      )}

      {/* Voice Assistant Fullscreen Overlay */}
      <VoiceOverlay
        isOpen={isVoiceOverlayOpen}
        onClose={() => setIsVoiceOverlayOpen(false)}
        currentLanguage={currentLanguage}
        onLanguageChange={setCurrentLanguage}
        onSendVoiceQuery={(q) => handleSendMessage(q, true)}
        isThinking={isGenerating}
        isSpeaking={isSpeaking}
        assistantResponseText={lastAssistantSpeechText}
      />

      {/* Android Phone Assistant Bridge Modal */}
      <PhoneAssistantModal
        isOpen={isPhoneModalOpen}
        onClose={() => setIsPhoneModalOpen(false)}
      />
    </AndroidFrame>
  );
}

export default App;
