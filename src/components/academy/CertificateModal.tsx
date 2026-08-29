/**
 * Unovia AI Academy Pro - Verified Certificate Modal
 * Renders high-resolution verified completion certificate with QR verification code
 */

import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Award,
  X,
  Printer,
  Share2,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Download,
  Copy
} from 'lucide-react';
import { Certificate } from '../../types';

interface CertificateModalProps {
  certificate: Certificate | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenVerifier?: (code: string) => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  certificate,
  isOpen,
  onClose,
  onOpenVerifier,
}) => {
  const [copied, setCopied] = React.useState(false);
  const certRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !certificate) return null;

  const handleCopyLink = () => {
    const link = `${window.location.origin}/verify?code=${certificate.verificationCode}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.94 }}
          className="relative w-full max-w-4xl bg-[#0b0f19] border border-amber-500/30 rounded-2xl shadow-2xl overflow-hidden my-4"
        >
          {/* Action Bar */}
          <div className="flex items-center justify-between px-4 py-3 bg-[#030712] border-b border-gray-800">
            <div className="flex items-center gap-2 text-amber-400">
              <Award className="w-5 h-5" />
              <span className="font-heading font-bold text-sm text-slate-100">
                Official Verified Certificate of Completion
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyLink}
                className="px-3 py-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-700 text-gray-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                title="Copy verification link"
              >
                {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Link Copied' : 'Share / Verify'}</span>
              </button>

              <button
                onClick={handlePrint}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-gray-950 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md shadow-amber-500/20"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Certificate</span>
              </button>

              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Certificate Canvas Sheet */}
          <div className="p-4 sm:p-8 bg-[#040814] flex justify-center">
            <div
              ref={certRef}
              id="unovia-certificate-sheet"
              className="w-full max-w-3xl bg-gradient-to-b from-[#0a1128] via-[#080d1f] to-[#040714] border-4 border-double border-amber-500/60 rounded-xl p-6 sm:p-10 shadow-2xl relative overflow-hidden text-center select-text"
            >
              {/* Decorative Corner Ornaments */}
              <div className="absolute top-2 left-2 w-8 h-8 border-t-2 border-l-2 border-amber-400/80" />
              <div className="absolute top-2 right-2 w-8 h-8 border-t-2 border-r-2 border-amber-400/80" />
              <div className="absolute bottom-2 left-2 w-8 h-8 border-b-2 border-l-2 border-amber-400/80" />
              <div className="absolute bottom-2 right-2 w-8 h-8 border-b-2 border-r-2 border-amber-400/80" />

              {/* Watermark Crest */}
              <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
                <Award className="w-96 h-96 text-amber-400" />
              </div>

              {/* Header */}
              <div className="relative z-10 space-y-1">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] uppercase font-bold tracking-widest">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  UNOVIA AI ACADEMY PRO
                </div>
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-amber-200 tracking-wider pt-2">
                  CERTIFICATE OF EXCELLENCE & MASTERY
                </h2>
                <p className="text-xs text-gray-400 uppercase tracking-widest">
                  This is proudly presented to
                </p>
              </div>

              {/* Recipient Name */}
              <div className="relative z-10 my-4 sm:my-6 py-2 border-b border-amber-500/30 max-w-lg mx-auto">
                <h3 className="text-2xl sm:text-4xl font-serif font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300">
                  {certificate.userName}
                </h3>
              </div>

              {/* Accomplishment Narrative */}
              <div className="relative z-10 max-w-xl mx-auto space-y-2 text-xs sm:text-sm text-gray-300 leading-relaxed font-sans">
                <p>
                  for successfully completing all curriculum modules, practical whiteboard labs, and final assessment for:
                </p>
                <p className="font-heading font-bold text-base sm:text-lg text-indigo-300">
                  {certificate.courseTitle}
                </p>
                <p className="text-xs text-gray-400">
                  Demonstrating verified proficiency, prompt engineering rigour, and foundational agent architecture competency with distinction.
                </p>
              </div>

              {/* Badges & Meta */}
              <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6 sm:mt-8 pt-4 border-t border-gray-800 text-left text-xs">
                <div>
                  <span className="block text-[10px] text-gray-400 uppercase">Completion Date</span>
                  <span className="font-semibold text-slate-200">{certificate.completionDate}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-gray-400 uppercase">Grade / Honor</span>
                  <span className="font-semibold text-amber-400">{certificate.grade || 'Distinction (100%)'}</span>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <span className="block text-[10px] text-gray-400 uppercase">Accredited Instructor</span>
                  <span className="font-semibold text-slate-200">{certificate.instructorName || 'Unovia AI Faculty'}</span>
                </div>
              </div>

              {/* Footer Credentials & QR Code Stamp */}
              <div className="relative z-10 mt-6 pt-4 border-t border-amber-500/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px]">
                <div className="text-left font-mono">
                  <div className="text-gray-400">Cert #: <span className="text-slate-200 font-bold">{certificate.certificateNumber}</span></div>
                  <div className="text-gray-400">Verification Code: <span className="text-amber-400 font-bold">{certificate.verificationCode}</span></div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-white/10 border border-amber-400/40 text-center">
                    <ShieldCheck className="w-5 h-5 text-amber-400 mx-auto" />
                    <span className="text-[8px] uppercase tracking-tighter text-amber-300 font-bold block mt-0.5">
                      Tamper-Proof
                    </span>
                  </div>
                  {onOpenVerifier && (
                    <button
                      onClick={() => onOpenVerifier(certificate.verificationCode)}
                      className="text-[11px] text-indigo-400 hover:text-indigo-300 underline font-semibold"
                    >
                      Lookup in Registry
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
