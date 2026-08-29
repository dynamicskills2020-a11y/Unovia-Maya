/**
 * Unovia AI - Long-Term Personal Memory & Privacy Manager
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Brain,
  Plus,
  Trash2,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  Sparkles,
  Lock,
  RefreshCw,
  Check
} from 'lucide-react';
import { MemoryItem } from '../types';
import { SAMPLE_MEMORIES } from '../data/mockData';

export const MemoryView: React.FC = () => {
  const [memories, setMemories] = useState<MemoryItem[]>(SAMPLE_MEMORIES);
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [newCategory, setNewCategory] = useState<'preference' | 'academic' | 'routine' | 'contact' | 'custom'>('preference');
  const [memoryEnabled, setMemoryEnabled] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  const handleAddMemory = () => {
    if (!newKey.trim() || !newValue.trim()) return;

    const newItem: MemoryItem = {
      id: `mem-${Date.now()}`,
      category: newCategory,
      key: newKey.trim(),
      value: newValue.trim(),
      timestamp: Date.now()
    };

    setMemories([newItem, ...memories]);
    setNewKey('');
    setNewValue('');
    setShowAddForm(false);
  };

  const handleDeleteMemory = (id: string) => {
    setMemories(memories.filter(m => m.id !== id));
  };

  const handleClearAll = () => {
    if (confirm('Are you sure you want Unovia to wipe all remembered memory facts? This cannot be undone.')) {
      setMemories([]);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-[#030712] p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-indigo-950/70 border border-indigo-800/60 text-indigo-400">
            <Brain className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-heading font-bold text-lg sm:text-xl text-slate-100">
              UNOVIA Long-Term Memory
            </h1>
            <p className="text-xs text-gray-400">
              Personalized Knowledge Vault for Study Preferences, Routines & Context
            </p>
          </div>
        </div>

        {/* Memory Toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMemoryEnabled(!memoryEnabled)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
              memoryEnabled
                ? 'bg-indigo-950/60 border-indigo-700 text-indigo-300'
                : 'bg-gray-900 border-gray-800 text-gray-400'
            }`}
          >
            {memoryEnabled ? (
              <>
                <ToggleRight className="w-4 h-4 text-indigo-400" />
                <span>Memory Active</span>
              </>
            ) : (
              <>
                <ToggleLeft className="w-4 h-4 text-gray-500" />
                <span>Memory Paused</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Privacy Notice Banner */}
      <div className="my-4 p-3.5 rounded-2xl bg-[#0b0f19] border border-gray-800 flex items-start gap-3 text-xs text-gray-300">
        <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slate-100">Zero-Leakage Privacy Architecture:</span>
          <p className="text-gray-400 mt-0.5 text-[11px]">
            Your personal preferences and learning milestones are encrypted locally and injected only into contextual prompts. They are never sold or shared with external model trainers.
          </p>
        </div>
      </div>

      {/* Add Memory Button & Form */}
      <div className="my-2">
        {!showAddForm ? (
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Custom Memory
          </button>
        ) : (
          <div className="p-4 rounded-2xl bg-[#0b0f19] border border-indigo-800/60 space-y-3 max-w-xl">
            <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
              Add New Memory Knowledge Item
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-gray-400 mb-1">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as any)}
                  className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="preference">Preference</option>
                  <option value="academic">Academic Goal</option>
                  <option value="routine">Routine</option>
                  <option value="contact">Contact</option>
                  <option value="custom">Custom</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-gray-400 mb-1">Fact / Key</label>
                <input
                  type="text"
                  value={newKey}
                  onChange={(e) => setNewKey(e.target.value)}
                  placeholder="e.g. Target Exam, Native Language"
                  className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-gray-400 mb-1">Details / Context</label>
              <textarea
                rows={2}
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                placeholder="e.g. Preparing for CBSE Class 12 Boards and JEE Main in 2026..."
                className="w-full bg-[#030712] border border-gray-800 rounded-lg p-2 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleAddMemory}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20"
              >
                Save to Memory
              </button>
              <button
                onClick={() => setShowAddForm(false)}
                className="px-4 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-gray-400 hover:text-gray-200 text-xs"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Memory Items List */}
      <div className="mt-4 space-y-2.5 max-w-4xl">
        <div className="flex items-center justify-between text-xs font-semibold text-gray-400 pb-1">
          <span>Remembered Facts ({memories.length})</span>
          {memories.length > 0 && (
            <button
              onClick={handleClearAll}
              className="text-rose-400 hover:text-rose-300 text-[11px] flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" /> Wipe All Memories
            </button>
          )}
        </div>

        {memories.map((item) => (
          <div
            key={item.id}
            className="p-3.5 rounded-2xl bg-[#0b0f19] border border-gray-800 flex items-center justify-between gap-3 hover:border-indigo-800/40 transition-colors"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-indigo-950/60 border border-indigo-800/40 text-indigo-400 mt-0.5">
                <Brain className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-200">{item.key}</span>
                  <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-gray-900 border border-gray-800 text-gray-400 font-mono">
                    {item.category}
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">{item.value}</p>
              </div>
            </div>

            <button
              onClick={() => handleDeleteMemory(item.id)}
              className="p-2 rounded-lg text-gray-500 hover:text-rose-400 hover:bg-gray-900 transition-colors shrink-0"
              title="Delete this memory"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}

        {memories.length === 0 && (
          <div className="py-12 text-center text-gray-500 text-xs">
            No memories stored yet. Add facts above to personalize Unovia AI.
          </div>
        )}
      </div>
    </div>
  );
};
