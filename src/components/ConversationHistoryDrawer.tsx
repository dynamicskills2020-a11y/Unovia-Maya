/**
 * Unovia AI - Conversation History Drawer
 */

import React, { useState } from 'react';
import {
  MessageSquare,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Clock,
  Sparkles,
  Search,
  BookOpen,
  Briefcase,
  PenTool
} from 'lucide-react';
import { Conversation, AIMode } from '../types';

interface ConversationHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  conversations: Conversation[];
  currentConversationId: string;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: string) => void;
  onRenameConversation: (id: string, newTitle: string) => void;
  onClearCurrentConversation: () => void;
}

export const ConversationHistoryDrawer: React.FC<ConversationHistoryDrawerProps> = ({
  isOpen,
  onClose,
  conversations,
  currentConversationId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  onRenameConversation,
  onClearCurrentConversation,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  if (!isOpen) return null;

  const filteredConversations = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const startRename = (conv: Conversation) => {
    setEditingId(conv.id);
    setEditTitle(conv.title);
  };

  const saveRename = (id: string) => {
    if (editTitle.trim()) {
      onRenameConversation(id, editTitle.trim());
    }
    setEditingId(null);
  };

  const getModeIcon = (mode: AIMode) => {
    switch (mode) {
      case 'tutor':
        return <BookOpen className="w-3 h-3 text-emerald-400" />;
      case 'mentor':
        return <Briefcase className="w-3 h-3 text-amber-400" />;
      case 'creator':
        return <PenTool className="w-3 h-3 text-pink-400" />;
      default:
        return <Sparkles className="w-3 h-3 text-indigo-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-sm bg-[#0b0f19] border-r border-gray-800 h-full flex flex-col p-4 shadow-2xl animate-in slide-in-from-left">
        {/* Drawer Header */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-800/80 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">
              U
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-100">Conversation History</h3>
              <p className="text-[10px] text-gray-400">Stored locally & securely</p>
            </div>
          </div>
          <button
            id="close-history-drawer-btn"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 text-gray-400 hover:text-gray-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* New Chat Action Button */}
        <button
          id="new-chat-drawer-btn"
          onClick={() => {
            onNewChat();
            onClose();
          }}
          className="w-full mb-3 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-md shadow-indigo-600/20 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>New Conversation</span>
        </button>

        {/* Search Chats */}
        <div className="relative mb-3">
          <Search className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search past conversations..."
            className="w-full bg-[#030712] border border-gray-800 focus:border-indigo-500 text-xs text-gray-200 rounded-xl pl-8 pr-3 py-2 focus:outline-none placeholder:text-gray-500 transition-colors"
          />
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {filteredConversations.length === 0 ? (
            <div className="text-center py-10 text-xs text-gray-500">
              No conversations found.
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const isActive = conv.id === currentConversationId;
              const isEditing = editingId === conv.id;

              return (
                <div
                  key={conv.id}
                  className={`group relative p-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                    isActive
                      ? 'bg-indigo-950/70 border-indigo-700/60 text-indigo-200'
                      : 'bg-gray-900/40 border-gray-800/60 text-gray-300 hover:bg-gray-900 hover:border-gray-700'
                  }`}
                >
                  <div
                    onClick={() => {
                      if (!isEditing) {
                        onSelectConversation(conv.id);
                        onClose();
                      }
                    }}
                    className="flex-1 min-w-0 cursor-pointer"
                  >
                    {isEditing ? (
                      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && saveRename(conv.id)}
                          autoFocus
                          className="bg-[#030712] border border-indigo-500 text-xs text-white rounded px-2 py-0.5 w-full focus:outline-none"
                        />
                        <button
                          onClick={() => saveRename(conv.id)}
                          className="p-1 text-emerald-400 hover:text-emerald-300"
                        >
                          <Check className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="p-1 text-gray-400 hover:text-gray-200"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-1.5 mb-0.5">
                          {getModeIcon(conv.mode)}
                          <span className="text-xs font-semibold truncate block">
                            {conv.title || 'Untitled Conversation'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-gray-500">
                          <Clock className="w-2.5 h-2.5" />
                          <span>{new Date(conv.updatedAt || conv.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                          <span>•</span>
                          <span>{conv.messages.length} msgs</span>
                        </div>
                      </>
                    )}
                  </div>

                  {!isEditing && (
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          startRename(conv);
                        }}
                        title="Rename Chat"
                        className="p-1 text-gray-400 hover:text-gray-200 hover:bg-gray-800 rounded transition-colors"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm('Delete this conversation?')) {
                            onDeleteConversation(conv.id);
                          }
                        }}
                        title="Delete Chat"
                        className="p-1 text-gray-400 hover:text-rose-400 hover:bg-rose-950/50 rounded transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Drawer Footer Actions */}
        <div className="pt-3 border-t border-gray-800/80 mt-2 flex items-center justify-between">
          <button
            onClick={() => {
              if (confirm('Clear all messages in the active conversation?')) {
                onClearCurrentConversation();
              }
            }}
            className="text-[11px] text-gray-400 hover:text-rose-400 flex items-center gap-1 transition-colors"
          >
            <Trash2 className="w-3 h-3" />
            <span>Clear Active Thread</span>
          </button>
          <span className="text-[10px] text-gray-500 font-mono">Unovia v2.5 Pro</span>
        </div>
      </div>

      {/* Backdrop closer */}
      <div className="flex-1" onClick={onClose} />
    </div>
  );
};
