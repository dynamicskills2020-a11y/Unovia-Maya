/**
 * Unovia AI - Android Phone Capabilities Control Center
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Smartphone,
  PhoneCall,
  MessageSquare,
  Flashlight,
  Clock,
  Battery,
  ShieldCheck,
  X,
  Share2,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { androidDevice, ActiveAlarm, ActiveTimer } from '../services/device';

interface PhoneAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PhoneAssistantModal: React.FC<PhoneAssistantModalProps> = ({ isOpen, onClose }) => {
  const [phoneNumber, setPhoneNumber] = useState('+91 98765 43210');
  const [smsMessage, setSmsMessage] = useState('Hello from Unovia AI Academy Pro!');
  const [whatsappText, setWhatsappText] = useState('Hi! I am sharing my notes via Unovia AI Assistant.');
  const [alarmTime, setAlarmTime] = useState('06:30 AM');
  const [alarmLabel, setAlarmLabel] = useState('Morning Study Routine');
  const [timerSeconds, setTimerSeconds] = useState(300); // 5 mins
  const [flashlightOn, setFlashlightOn] = useState(androidDevice.getFlashlightState());
  const [statusMessage, setStatusMessage] = useState('');

  if (!isOpen) return null;

  const handleMakeCall = () => {
    if (!phoneNumber) return;
    androidDevice.initiatePhoneCall(phoneNumber);
    setStatusMessage(`Opening Phone Dialer for ${phoneNumber}...`);
  };

  const handleSendSms = () => {
    if (!phoneNumber) return;
    androidDevice.initiateSms(phoneNumber, smsMessage);
    setStatusMessage(`Opening SMS app for ${phoneNumber}...`);
  };

  const handleOpenWhatsApp = () => {
    androidDevice.openWhatsApp(whatsappText, phoneNumber);
    setStatusMessage('Redirecting to WhatsApp with drafted message...');
  };

  const handleToggleTorch = async () => {
    const next = await androidDevice.toggleFlashlight();
    setFlashlightOn(next);
    setStatusMessage(next ? 'Flashlight turned ON' : 'Flashlight turned OFF');
  };

  const handleSetAlarm = () => {
    androidDevice.addAlarm(alarmTime, alarmLabel);
    setStatusMessage(`Alarm scheduled for ${alarmTime} (${alarmLabel})`);
  };

  const handleStartTimer = () => {
    androidDevice.startTimer(timerSeconds, 'Focus Session');
    setStatusMessage(`Timer started for ${Math.round(timerSeconds / 60)} minutes`);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#030712]/80 backdrop-blur-md"
      >
        <motion.div
          initial={{ scale: 0.95, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 20 }}
          className="w-full max-w-2xl bg-[#0b0f19] border border-gray-800 rounded-3xl p-5 sm:p-6 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-gray-800">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-indigo-950/70 border border-indigo-800/60 text-indigo-400">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-heading font-bold text-base sm:text-lg text-slate-100">
                  Android Device Automation API
                </h2>
                <p className="text-xs text-gray-400">
                  Execute direct phone functions with user permission
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-gray-900 border border-gray-800 text-gray-400 hover:text-gray-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="overflow-y-auto py-4 space-y-4 flex-1">
            {/* Quick Actions Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* WhatsApp Action */}
              <div className="p-3.5 rounded-xl bg-[#030712] border border-gray-800 flex flex-col justify-between glass-card">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 mb-2">
                    <Share2 className="w-4 h-4" /> WhatsApp Workflow
                  </div>
                  <input
                    type="text"
                    value={whatsappText}
                    onChange={(e) => setWhatsappText(e.target.value)}
                    placeholder="Message to draft..."
                    className="w-full bg-[#0b0f19] border border-gray-800 rounded-lg p-2 text-xs text-slate-100 mb-2 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <button
                  onClick={handleOpenWhatsApp}
                  className="w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" /> Launch WhatsApp
                </button>
              </div>

              {/* Flashlight Toggle */}
              <div className="p-3.5 rounded-xl bg-[#030712] border border-gray-800 flex flex-col justify-between glass-card">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 mb-1">
                    <Flashlight className="w-4 h-4" /> Device Flashlight
                  </div>
                  <p className="text-xs text-gray-400 mb-3">
                    Control device camera torch hardware or LED simulation.
                  </p>
                </div>
                <button
                  onClick={handleToggleTorch}
                  className={`w-full py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition-colors ${
                    flashlightOn
                      ? 'bg-amber-500 text-gray-950 font-bold'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  <Flashlight className="w-3.5 h-3.5" />
                  {flashlightOn ? 'Turn Flashlight OFF' : 'Turn Flashlight ON'}
                </button>
              </div>

              {/* Calls & SMS */}
              <div className="p-3.5 rounded-xl bg-[#030712] border border-gray-800 flex flex-col justify-between glass-card">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400 mb-2">
                    <PhoneCall className="w-4 h-4" /> Calls & SMS
                  </div>
                  <input
                    type="text"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="Recipient phone number..."
                    className="w-full bg-[#0b0f19] border border-gray-800 rounded-lg p-2 text-xs text-slate-100 mb-2 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleMakeCall}
                    className="flex-1 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                  >
                    <PhoneCall className="w-3 h-3" /> Call
                  </button>
                  <button
                    onClick={handleSendSms}
                    className="flex-1 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                  >
                    <MessageSquare className="w-3 h-3" /> SMS
                  </button>
                </div>
              </div>

              {/* Alarms & Timers */}
              <div className="p-3.5 rounded-xl bg-[#030712] border border-gray-800 flex flex-col justify-between glass-card">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-purple-400 mb-2">
                    <Clock className="w-4 h-4" /> Alarm & Focus Timers
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <input
                      type="text"
                      value={alarmTime}
                      onChange={(e) => setAlarmTime(e.target.value)}
                      placeholder="e.g. 06:30 AM"
                      className="w-1/2 bg-[#0b0f19] border border-gray-800 rounded-lg p-2 text-xs text-slate-100 focus:border-purple-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={alarmLabel}
                      onChange={(e) => setAlarmLabel(e.target.value)}
                      placeholder="Label"
                      className="w-1/2 bg-[#0b0f19] border border-gray-800 rounded-lg p-2 text-xs text-slate-100 focus:border-purple-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSetAlarm}
                    className="flex-1 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                  >
                    <Clock className="w-3 h-3" /> Set Alarm
                  </button>
                  <button
                    onClick={handleStartTimer}
                    className="flex-1 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                  >
                    5m Timer
                  </button>
                </div>
              </div>
            </div>

            {/* Status confirmation box */}
            {statusMessage && (
              <div className="p-3 rounded-xl bg-indigo-950/60 border border-indigo-800/60 text-xs text-indigo-200 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>{statusMessage}</span>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
