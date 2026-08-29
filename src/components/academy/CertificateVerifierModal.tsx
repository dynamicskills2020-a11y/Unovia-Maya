/**
 * Unovia AI Academy Pro - Public Certificate Registry & Verifier
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
  Search,
  CheckCircle2,
  XCircle,
  X,
  Award,
  Calendar,
  User,
  BookOpen,
  Sparkles
} from 'lucide-react';
import { Certificate } from '../../types';
import { lookupCertificate } from '../../services/firebase';

interface CertificateVerifierModalProps {
  initialCode?: string;
  isOpen: boolean;
  onClose: () => void;
}

export const CertificateVerifierModal: React.FC<CertificateVerifierModalProps> = ({
  initialCode = '',
  isOpen,
  onClose,
}) => {
  const [queryCode, setQueryCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Certificate | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (initialCode) {
      setQueryCode(initialCode);
      handleSearch(initialCode);
    }
  }, [initialCode]);

  const handleSearch = async (codeToSearch?: string) => {
    const code = (codeToSearch || queryCode).trim();
    if (!code) return;

    setLoading(true);
    setHasSearched(true);
    try {
      // 1. Check direct Firestore lookup
      const found = await lookupCertificate(code);
      if (found) {
        setResult(found);
      } else {
        // 2. Query server endpoint fallback
        const res = await fetch(`/api/certificates/verify/${encodeURIComponent(code)}`);
        if (res.ok) {
          const apiData = await res.json();
          setResult({
            id: 'cert-verified',
            certificateNumber: apiData.certificateNumber || code,
            verificationCode: code,
            userId: 'verified-user',
            userName: apiData.studentName || 'Verified Scholar',
            courseId: 'course-id',
            courseTitle: apiData.courseTitle || 'Masterclass',
            instructorName: apiData.instructor || 'Unovia AI Faculty',
            issuedAt: Date.now(),
            completionDate: apiData.completionDate || 'August 2026',
            grade: apiData.grade || 'Distinction',
          });
        } else {
          setResult(null);
        }
      }
    } catch (e) {
      console.error(e);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="w-full max-w-xl bg-[#0b0f19] border border-gray-800 rounded-2xl shadow-2xl overflow-hidden my-4"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 bg-[#030712] border-b border-gray-800">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-sm text-slate-100">
                  Certificate Verification Registry
                </h3>
                <p className="text-[11px] text-gray-400">
                  Verify authentic Unovia AI Academy Pro issued credentials
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search Box */}
          <div className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Enter Certificate Number or Verification Code
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={queryCode}
                    onChange={(e) => setQueryCode(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    placeholder="e.g. UNOV-88912-VERIF or UNOVIA-CERT-2026-88912"
                    className="w-full bg-[#030712] border border-gray-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-100 placeholder-gray-500 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
                <button
                  onClick={() => handleSearch()}
                  disabled={loading || !queryCode.trim()}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-gray-950 text-xs font-bold transition-colors shrink-0 shadow-md shadow-amber-500/20"
                >
                  {loading ? 'Verifying...' : 'Verify Now'}
                </button>
              </div>
              <p className="text-[10px] text-gray-500 mt-1">
                Try demo code: <button onClick={() => { setQueryCode('UNOV-88912-VERIF'); handleSearch('UNOV-88912-VERIF'); }} className="text-amber-400 underline font-mono">UNOV-88912-VERIF</button>
              </p>
            </div>

            {/* Results Area */}
            {hasSearched && !loading && (
              <div className="mt-4">
                {result ? (
                  <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-800/50 space-y-3">
                    <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>OFFICIALLY VERIFIED & VALID CREDENTIAL</span>
                    </div>

                    <div className="space-y-2 text-xs bg-[#030712] p-3 rounded-lg border border-gray-800">
                      <div className="flex items-center justify-between border-b border-gray-800/80 pb-1.5">
                        <span className="text-gray-400">Recipient Scholar:</span>
                        <span className="font-semibold text-slate-100">{result.userName}</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-gray-800/80 pb-1.5">
                        <span className="text-gray-400">Accredited Course:</span>
                        <span className="font-semibold text-indigo-300 text-right max-w-[260px] truncate">{result.courseTitle}</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-gray-800/80 pb-1.5">
                        <span className="text-gray-400">Certificate Number:</span>
                        <span className="font-mono text-slate-200">{result.certificateNumber}</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-gray-800/80 pb-1.5">
                        <span className="text-gray-400">Completion Date:</span>
                        <span className="text-slate-200">{result.completionDate}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">Grade / Performance:</span>
                        <span className="text-amber-400 font-bold">{result.grade || 'Distinction'}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-800/50 flex items-start gap-3">
                    <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-rose-300">Invalid or Unregistered Certificate</p>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        We could not find any active credentials matching the code entered. Please check for typographical errors.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
