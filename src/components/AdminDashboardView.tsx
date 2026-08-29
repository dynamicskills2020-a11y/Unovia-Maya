/**
 * Unovia AI Academy Pro - Commercial LMS & Enterprise Administration Portal
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ShieldCheck,
  Cpu,
  BarChart3,
  CreditCard,
  Settings,
  BookOpen,
  Users,
  CheckCircle2,
  Lock,
  Globe,
  Sliders,
  DollarSign,
  Palette,
  GraduationCap
} from 'lucide-react';
import { WhiteLabelConfig, UserRole } from '../types';
import { AcademyProHub } from './academy/AcademyProHub';

interface AdminDashboardViewProps {
  userId?: string | null;
  userName?: string;
  userEmail?: string;
  userRole?: UserRole;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  userId,
  userName,
  userEmail,
  userRole = 'admin',
}) => {
  const [activeTab, setActiveTab] = useState<'academy_lms' | 'metrics' | 'ai_config' | 'pricing' | 'whitelabel'>('academy_lms');

  const [brandConfig, setBrandConfig] = useState<WhiteLabelConfig>({
    brandName: 'UNOVIA AI',
    academyName: 'Unovia AI Academy Pro',
    tagline: 'Your Voice. Your AI. Your World.',
    primaryColor: '#06b6d4',
    customSystemPrompt: 'You are Unovia AI, the premier voice-first multilingual AI companion created by Unovia AI Academy Pro.'
  });

  const [temperature, setTemperature] = useState(0.7);
  const [modelName, setModelName] = useState('gemini-2.5-flash');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSaveSettings = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-[#030712] p-3 sm:p-5">
      {/* Top Switcher Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-800 shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-indigo-950/70 border border-indigo-800/60 text-indigo-400">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-heading font-black text-sm sm:text-base text-slate-100">
                UNOVIA AI ACADEMY PRO
              </h1>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800">
                LMS Layer
              </span>
            </div>
            <p className="text-[11px] text-gray-400">
              Commercial AI Masterclasses, Certifications, Student Progress & Enterprise Controls
            </p>
          </div>
        </div>

        {/* Top Tab Switcher */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'academy_lms', label: 'Academy LMS Hub', icon: GraduationCap },
            { id: 'metrics', label: 'Telemetry & Revenue', icon: BarChart3 },
            { id: 'ai_config', label: 'AI Model Gateway', icon: Cpu },
            { id: 'whitelabel', label: 'White-Label Branding', icon: Palette },
            { id: 'pricing', label: 'Subscription Tiers', icon: CreditCard },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeTab === t.id
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'bg-[#0b0f19] text-gray-400 hover:text-gray-200 border border-gray-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col pt-3 overflow-hidden">
        {/* Tab 1: Academy Commercial LMS (Masterclasses, Player, Certificates, Checkout) */}
        {activeTab === 'academy_lms' && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <AcademyProHub
              userId={userId}
              userName={userName}
              userEmail={userEmail}
              userRole={userRole}
            />
          </div>
        )}

        {/* Tab 2: Analytics & Metrics */}
        {activeTab === 'metrics' && (
          <div className="space-y-4 max-w-6xl overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { title: 'Total LMS Inferences', value: '1,428,920', change: '+24.8% this month', color: 'text-indigo-400' },
                { title: 'Course Completions', value: '12,450 certs', change: '100% verified on-chain registry', color: 'text-emerald-400' },
                { title: 'Active Students & Pro Members', value: '42,650', change: '87.4% retention rate', color: 'text-purple-400' },
                { title: 'Total Academy Revenue', value: '₹14,82,400', change: 'Pro Pass & Masterclasses', color: 'text-amber-400' }
              ].map((stat, i) => (
                <div key={i} className="p-4 rounded-2xl bg-[#0b0f19] border border-gray-800">
                  <p className="text-xs text-gray-400">{stat.title}</p>
                  <p className={`text-xl sm:text-2xl font-heading font-black mt-1 ${stat.color}`}>{stat.value}</p>
                  <p className="text-[11px] text-gray-500 mt-1">{stat.change}</p>
                </div>
              ))}
            </div>

            {/* Regional Languages Distribution */}
            <div className="p-5 rounded-2xl bg-[#0b0f19] border border-gray-800">
              <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider mb-3">
                Multilingual Indian Speech Distribution
              </h3>
              <div className="space-y-3">
                {[
                  { lang: 'English (India - en-IN)', percent: 38, color: 'bg-indigo-500' },
                  { lang: 'Hindi (hi-IN)', percent: 28, color: 'bg-emerald-500' },
                  { lang: 'Kannada (kn-IN)', percent: 14, color: 'bg-amber-500' },
                  { lang: 'Telugu (te-IN)', percent: 12, color: 'bg-blue-500' },
                  { lang: 'Tamil (ta-IN)', percent: 8, color: 'bg-purple-500' }
                ].map((item, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-gray-300">
                      <span>{item.lang}</span>
                      <span className="font-semibold">{item.percent}%</span>
                    </div>
                    <div className="w-full h-2 bg-[#030712] rounded-full overflow-hidden border border-gray-800/60">
                      <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.percent}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: AI Model Gateway Config */}
        {activeTab === 'ai_config' && (
          <div className="p-5 rounded-2xl bg-[#0b0f19] border border-gray-800 max-w-3xl space-y-4 overflow-y-auto">
            <h2 className="text-sm font-heading font-bold text-slate-100 pb-2 border-b border-gray-800">
              Gemini AI Model Pipeline Configuration
            </h2>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">
                Core Intelligence Model:
              </label>
              <select
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                className="w-full bg-[#030712] border border-gray-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 font-mono"
              >
                <option value="gemini-2.5-flash">gemini-2.5-flash (Ultra-low latency speech & multimodal)</option>
                <option value="gemini-2.5-pro">gemini-2.5-pro (Deep reasoning & academic proofs)</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-medium text-gray-300 mb-1.5">
                <span>Model Temperature: {temperature}</span>
                <span className="text-gray-500 font-mono">Precision & Creativeness</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-[#030712] border border-gray-800 text-xs text-gray-300 space-y-2">
              <div className="flex items-center justify-between">
                <span>Google Search Grounding Engine</span>
                <span className="text-emerald-400 font-semibold">Enabled</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Imagen 3 High-Fidelity Visual Studio</span>
                <span className="text-emerald-400 font-semibold">Active</span>
              </div>
            </div>

            <button
              onClick={handleSaveSettings}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{savedSuccess ? 'Configurations Saved!' : 'Save Model Settings'}</span>
            </button>
          </div>
        )}

        {/* Tab 4: White-Label Branding */}
        {activeTab === 'whitelabel' && (
          <div className="p-5 rounded-2xl bg-[#0b0f19] border border-gray-800 max-w-3xl space-y-4 overflow-y-auto">
            <h2 className="text-sm font-heading font-bold text-slate-100 pb-2 border-b border-gray-800">
              White-Label Brand & Institution Settings
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Product Brand Name</label>
                <input
                  type="text"
                  value={brandConfig.brandName}
                  onChange={(e) => setBrandConfig({ ...brandConfig, brandName: e.target.value })}
                  className="w-full bg-[#030712] border border-gray-800 rounded-xl p-2.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Academy Full Title</label>
                <input
                  type="text"
                  value={brandConfig.academyName}
                  onChange={(e) => setBrandConfig({ ...brandConfig, academyName: e.target.value })}
                  className="w-full bg-[#030712] border border-gray-800 rounded-xl p-2.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Brand Tagline</label>
              <input
                type="text"
                value={brandConfig.tagline}
                onChange={(e) => setBrandConfig({ ...brandConfig, tagline: e.target.value })}
                className="w-full bg-[#030712] border border-gray-800 rounded-xl p-2.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Custom Master System Prompt</label>
              <textarea
                rows={4}
                value={brandConfig.customSystemPrompt}
                onChange={(e) => setBrandConfig({ ...brandConfig, customSystemPrompt: e.target.value })}
                className="w-full bg-[#030712] border border-gray-800 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            <button
              onClick={handleSaveSettings}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{savedSuccess ? 'Branding Saved!' : 'Save White-Label Branding'}</span>
            </button>
          </div>
        )}

        {/* Tab 5: Pricing & Subscriptions */}
        {activeTab === 'pricing' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-5xl overflow-y-auto">
            {[
              { name: 'Student Free', price: '₹0', badge: 'Standard', features: ['Core Voice Assistant', 'Free Catalog Previews', 'Standard Indian Languages', 'Basic Flashcards'] },
              { name: 'Academy Pro', price: '₹499/mo', badge: 'Most Popular', features: ['Unlimited Multilingual Voice', 'Full Academy Masterclasses', 'AI Course Tutor Grounding', 'Verified Graduation Certificates', 'Zero Latency Mode'] },
              { name: 'Institutional Campus', price: '₹1,999/mo', badge: 'Enterprise', features: ['Custom Branded White-Label', 'LMS Class Integration', 'Teacher Dashboard & Analytics', 'Dedicated High-Speed Model API'] }
            ].map((tier, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-[#0b0f19] border border-gray-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">{tier.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-900 border border-gray-800 text-gray-300">{tier.badge}</span>
                  </div>
                  <p className="text-2xl font-heading font-black text-slate-100 mb-4">{tier.price}</p>
                  <div className="space-y-2">
                    {tier.features.map((f, fIdx) => (
                      <div key={fIdx} className="flex items-center gap-2 text-xs text-gray-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <button className="mt-6 w-full py-2 rounded-xl bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-200 text-xs font-semibold transition-colors">
                  Configure Tier
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
