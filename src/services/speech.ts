/**
 * Unovia AI - Voice Engine & Speech Synthesis/Recognition
 * Supports Indian Languages: en-IN, hi-IN, kn-IN, te-IN, ta-IN
 */

import { LanguageCode } from '../types';

class VoiceEngine {
  private recognition: any = null;
  private isListening: boolean = false;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private audioCtx: AudioContext | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.maxAlternatives = 1;
      }
    }
  }

  private getAudioContext(): AudioContext {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.audioCtx = new AudioContextClass();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  // Play pleasant sci-fi UI tone
  public playTone(type: 'start' | 'success' | 'alert' | 'cancel') {
    try {
      const ctx = this.getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;
      if (type === 'start') {
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.16);
      } else if (type === 'success') {
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.2);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (type === 'alert') {
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.setValueAtTime(659.25, now + 0.1);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      } else {
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.15);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
      }
    } catch {
      // Audio context might be blocked prior to user gesture
    }
  }

  // Start Speech Recognition
  public startListening(params: {
    language: LanguageCode;
    onResult: (transcript: string, isFinal: boolean) => void;
    onError: (err: any) => void;
    onEnd: () => void;
  }) {
    // Stop any ongoing speech playback
    this.stopSpeaking();

    if (!this.recognition) {
      params.onError(new Error('Speech recognition not supported in this browser. You can type or use push-to-talk.'));
      return;
    }

    try {
      this.recognition.lang = params.language;
      this.isListening = true;
      this.playTone('start');

      this.recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        const text = finalTranscript || interimTranscript;
        params.onResult(text, !!finalTranscript);
      };

      this.recognition.onerror = (event: any) => {
        this.isListening = false;
        params.onError(event);
      };

      this.recognition.onend = () => {
        this.isListening = false;
        params.onEnd();
      };

      this.recognition.start();
    } catch (e) {
      this.isListening = false;
      params.onError(e);
    }
  }

  public stopListening() {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch {}
      this.isListening = false;
    }
  }

  // Text to Speech
  public speak(
    text: string,
    language: LanguageCode = 'en-IN',
    options?: {
      rate?: number;
      pitch?: number;
      onStart?: () => void;
      onEnd?: () => void;
    },
    onStartLegacy?: () => void,
    onEndLegacy?: () => void
  ) {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      return;
    }

    this.stopSpeaking();

    // Clean text of markdown formatting for natural speech
    const cleanText = text
      .replace(/[*#_`~[\]()]/g, ' ')
      .replace(/https?:\/\/\S+/g, 'link')
      .replace(/\n+/g, '. ')
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = language;
    utterance.rate = options?.rate ?? 1.0;
    utterance.pitch = options?.pitch ?? 1.05;

    // Pick best available voice matching language
    const voices = window.speechSynthesis.getVoices();
    const voicePrefix = language.split('-')[0];
    const matchedVoice = voices.find(v =>
      v.lang.toLowerCase().includes(language.toLowerCase()) ||
      v.lang.toLowerCase().startsWith(voicePrefix)
    );
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    const onStart = options?.onStart || onStartLegacy;
    const onEnd = options?.onEnd || onEndLegacy;

    utterance.onstart = () => {
      onStart?.();
    };

    utterance.onend = () => {
      this.currentUtterance = null;
      onEnd?.();
    };

    utterance.onerror = () => {
      this.currentUtterance = null;
      onEnd?.();
    };

    this.currentUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  }

  public pauseSpeaking() {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.pause();
    }
  }

  public resumeSpeaking() {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.resume();
    }
  }

  public isPaused(): boolean {
    return typeof window !== 'undefined' && window.speechSynthesis ? window.speechSynthesis.paused : false;
  }

  public stopSpeaking() {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      this.currentUtterance = null;
    }
  }

  public isSpeaking(): boolean {
    return typeof window !== 'undefined' && window.speechSynthesis ? window.speechSynthesis.speaking : false;
  }
}

export const voiceEngine = new VoiceEngine();
