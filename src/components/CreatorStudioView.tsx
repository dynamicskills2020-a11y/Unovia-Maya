/**
 * Unovia AI - Content Creator Studio
 * Generates viral scripts, social posts, business marketing copy, and course materials
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Sparkles,
  Video,
  Instagram,
  Youtube,
  Linkedin,
  FileText,
  Briefcase,
  Copy,
  Check,
  Volume2,
  RefreshCw,
  Share2,
  Send
} from 'lucide-react';
import { LanguageCode } from '../types';
import { generateCreatorContent } from '../services/api';
import { voiceEngine } from '../services/speech';
import { androidDevice } from '../services/device';

interface CreatorStudioViewProps {
  currentLanguage: LanguageCode;
}

export const CreatorStudioView: React.FC<CreatorStudioViewProps> = ({ currentLanguage }) => {
  const [activeCategory, setActiveCategory] = useState<'social' | 'video' | 'education' | 'business'>('video');
  const [format, setFormat] = useState('30s Viral Reel Script');
  const [topic, setTopic] = useState('How AI Assistants are Revolutionizing Education in India');
  const [tone, setTone] = useState('High Energy & Engaging');
  const [targetAudience, setTargetAudience] = useState('Students, Creators & EdTech Enthusiasts');
  const [generatedOutput, setGeneratedOutput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const formatOptions = {
    social: [
      'Instagram Carousel & Captions',
      'LinkedIn Thought Leadership Post',
      'YouTube SEO Description & Tags',
      'High-Converting Facebook Ad Copy'
    ],
    video: [
      '30s Viral Reel Script (Scene-by-Scene)',
      'YouTube Video Script with Hook & Outro',
      'Educational Micro-Lesson Script',
      'Voiceover Narration Script'
    ],
    education: [
      'Course Curriculum Outline',
      'Interactive Workshop Worksheet',
      'MCQ Quiz & Answer Key',
      'Study Guide Summary'
    ],
    business: [
      'Elevator Pitch for Investors',
      'Landing Page Value Proposition',
      'Cold Email Outreach Campaign',
      'WhatsApp Sales Follow-up Template'
    ]
  }[activeCategory];

  const handleGenerate = async () => {
    if (!topic.trim() || isGenerating) return;
    setIsGenerating(true);
    setGeneratedOutput('');

    try {
      const res = await generateCreatorContent({
        category: activeCategory,
        format,
        topic,
        tone,
        targetAudience,
        language: currentLanguage
      });

      setGeneratedOutput(res.content);
    } catch {
      setGeneratedOutput('Failed to generate content. Please retry.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareWhatsApp = () => {
    androidDevice.openWhatsApp(generatedOutput);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-[#030712] p-4 sm:p-6">
      {/* Header */}
      <div className="pb-4 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-indigo-950/70 border border-indigo-800/60 text-indigo-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-heading font-bold text-lg sm:text-xl text-slate-100">
              UNOVIA Creator Studio
            </h1>
            <p className="text-xs text-gray-400">
              Multi-Format AI Content, Viral Video Scripts, Ads & Course Builder
            </p>
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 my-4 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: 'video', label: 'Video & Reels Scripts', icon: Video },
          { id: 'social', label: 'Social Media & Ads', icon: Instagram },
          { id: 'education', label: 'Education & Courses', icon: FileText },
          { id: 'business', label: 'Business & Sales Copy', icon: Briefcase }
        ].map((cat) => {
          const Icon = cat.icon;
          return (
            <button
              key={cat.id}
              onClick={() => {
                setActiveCategory(cat.id as any);
                setFormat(
                  cat.id === 'video'
                    ? '30s Viral Reel Script (Scene-by-Scene)'
                    : cat.id === 'social'
                    ? 'Instagram Carousel & Captions'
                    : cat.id === 'education'
                    ? 'Course Curriculum Outline'
                    : 'Elevator Pitch for Investors'
                );
              }}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                activeCategory === cat.id
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'bg-[#0b0f19] text-gray-400 hover:text-gray-200 border border-gray-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Inputs Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-w-6xl">
        {/* Left Config Card */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#0b0f19] border border-gray-800 space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1.5">
              Deliverable Format:
            </label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="w-full bg-[#030712] border border-gray-800 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
            >
              {formatOptions.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1.5">
              Topic or Theme:
            </label>
            <textarea
              rows={3}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Describe what you want to create..."
              className="w-full bg-[#030712] border border-gray-800 rounded-xl p-3 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">
                Tone:
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full bg-[#030712] border border-gray-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="High Energy & Engaging">High Energy & Engaging</option>
                <option value="Professional & Authoritative">Professional & Authoritative</option>
                <option value="Educational & Step-by-Step">Educational & Step-by-Step</option>
                <option value="Persuasive & High-Converting">Persuasive & High-Converting</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">
                Target Audience:
              </label>
              <input
                type="text"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                className="w-full bg-[#030712] border border-gray-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating || !topic.trim()}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 transition-all active:scale-98"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Generating Creative Copy...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Content</span>
              </>
            )}
          </button>
        </div>

        {/* Right Output Card */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#0b0f19] border border-gray-800 flex flex-col justify-between min-h-[380px]">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-gray-800 mb-3">
              <span className="text-xs font-semibold text-indigo-400">
                Ready-to-Use Output
              </span>

              {generatedOutput && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => voiceEngine.speak(generatedOutput, currentLanguage)}
                    className="p-1.5 rounded-lg bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-300 transition-colors"
                    title="Narrate Voiceover"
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

                  <button
                    onClick={handleShareWhatsApp}
                    className="p-1.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 text-emerald-400 border border-emerald-800/50 transition-colors"
                    title="Share via WhatsApp"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {generatedOutput ? (
              <div className="text-xs sm:text-sm text-gray-200 leading-relaxed whitespace-pre-wrap font-sans max-h-[340px] overflow-y-auto">
                {generatedOutput}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center text-gray-500">
                <Sparkles className="w-8 h-8 mb-2 opacity-40 text-indigo-400" />
                <p className="text-xs">Your generated scripts, captions, and copy will appear here.</p>
              </div>
            )}
          </div>

          {generatedOutput && (
            <div className="pt-3 border-t border-gray-800 text-[11px] text-gray-400 flex items-center justify-between">
              <span>Format: {format}</span>
              <span className="text-emerald-400 font-medium">Ready to Publish</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
