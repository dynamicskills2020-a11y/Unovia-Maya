/**
 * Unovia AI - Vision & Screen Understanding Studio
 * Camera OCR, Diagram Explainer, Screen Analyzer & Problem Solver
 */

import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import {
  Camera,
  Monitor,
  Upload,
  Sparkles,
  RefreshCw,
  Volume2,
  Scan,
  CheckCircle2,
  Image as ImageIcon
} from 'lucide-react';
import { LanguageCode } from '../types';
import { analyzeVision } from '../services/api';
import { voiceEngine } from '../services/speech';

interface VisionStudioViewProps {
  currentLanguage: LanguageCode;
}

export const VisionStudioView: React.FC<VisionStudioViewProps> = ({ currentLanguage }) => {
  const [visionMode, setVisionMode] = useState<'camera' | 'screen'>('camera');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [customPrompt, setCustomPrompt] = useState('Analyze this image thoroughly, explain all diagrams or text, and provide step-by-step insights.');
  const [analysisResult, setAnalysisResult] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Camera video stream
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsCameraActive(true);
      }
    } catch {
      alert('Camera access denied or unavailable in this environment. You can upload an image file instead.');
    }
  };

  const captureCameraFrame = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setCapturedImage(dataUrl);

      // Stop camera stream
      const stream = videoRef.current.srcObject as MediaStream;
      stream?.getTracks().forEach(t => t.stop());
      setIsCameraActive(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setCapturedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleScreenCapture = async () => {
    try {
      if (navigator.mediaDevices?.getDisplayMedia) {
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const video = document.createElement('video');
        video.srcObject = stream;
        await video.play();

        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);

        stream.getTracks().forEach(t => t.stop());
        const dataUrl = canvas.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
      }
    } catch {
      // Fallback: pick sample textbook screen
      setCapturedImage('https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=800&q=80');
    }
  };

  const handleAnalyze = async () => {
    if (!capturedImage || isAnalyzing) return;
    setIsAnalyzing(true);
    setAnalysisResult('');

    try {
      // Strip base64 prefix if needed
      const base64Clean = capturedImage.includes('base64,')
        ? capturedImage.split('base64,')[1]
        : capturedImage;

      const res = await analyzeVision({
        imageBase64: base64Clean,
        prompt: customPrompt,
        visionType: visionMode,
        language: currentLanguage
      });

      setAnalysisResult(res.text);
    } catch {
      setAnalysisResult('Failed to analyze image. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-[#030712] p-4 sm:p-6">
      {/* Header */}
      <div className="pb-4 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-indigo-950/70 border border-indigo-800/60 text-indigo-400">
            <Scan className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-heading font-bold text-lg sm:text-xl text-slate-100">
              UNOVIA Vision & Screen AI
            </h1>
            <p className="text-xs text-gray-400">
              Multimodal Camera OCR, Diagram Solver & Android Screen Intelligence
            </p>
          </div>
        </div>
      </div>

      {/* Mode Selector */}
      <div className="flex items-center gap-2 my-4">
        <button
          onClick={() => {
            setVisionMode('camera');
            setCapturedImage(null);
          }}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
            visionMode === 'camera'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'bg-[#0b0f19] text-gray-400 hover:text-gray-200 border border-gray-800'
          }`}
        >
          <Camera className="w-3.5 h-3.5" /> Camera Vision
        </button>

        <button
          onClick={() => {
            setVisionMode('screen');
            setCapturedImage(null);
          }}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
            visionMode === 'screen'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'bg-[#0b0f19] text-gray-400 hover:text-gray-200 border border-gray-800'
          }`}
        >
          <Monitor className="w-3.5 h-3.5" /> Screen Understanding
        </button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 max-w-6xl">
        {/* Left: Capture & Image View */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#0b0f19] border border-gray-800 space-y-4">
          <div className="flex items-center justify-between text-xs text-gray-300 font-semibold pb-2 border-b border-gray-800">
            <span>Visual Source Input</span>
            <div className="flex items-center gap-2">
              <label className="cursor-pointer text-indigo-400 hover:text-indigo-300 flex items-center gap-1 text-[11px]">
                <Upload className="w-3 h-3" /> Upload Image
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          </div>

          {/* Camera stream or captured image display */}
          <div className="relative rounded-2xl bg-[#030712] border border-gray-800 overflow-hidden min-h-[260px] flex items-center justify-center">
            {isCameraActive ? (
              <div className="relative w-full h-full flex flex-col items-center">
                <video ref={videoRef} className="w-full h-64 object-cover rounded-xl" autoPlay playsInline />
                <button
                  onClick={captureCameraFrame}
                  className="my-3 px-5 py-2 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 shadow-lg"
                >
                  <Camera className="w-4 h-4" /> Snap Photo
                </button>
              </div>
            ) : capturedImage ? (
              <div className="relative w-full">
                <img src={capturedImage} alt="Captured preview" className="w-full h-64 object-contain rounded-xl" />
                <button
                  onClick={() => setCapturedImage(null)}
                  className="absolute top-2 right-2 text-xs bg-gray-900/80 px-2 py-1 rounded-md text-gray-300 border border-gray-700"
                >
                  Change
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-6 text-center text-gray-500">
                {visionMode === 'camera' ? (
                  <>
                    <Camera className="w-10 h-10 mb-2 text-indigo-400 opacity-60" />
                    <p className="text-xs mb-3">Take a photo of a textbook, chalkboard, document, or object.</p>
                    <button
                      onClick={startCamera}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-md shadow-indigo-600/20"
                    >
                      <Camera className="w-3.5 h-3.5" /> Start Live Camera
                    </button>
                  </>
                ) : (
                  <>
                    <Monitor className="w-10 h-10 mb-2 text-indigo-400 opacity-60" />
                    <p className="text-xs mb-3">Capture your Android screen or select an app view for instant AI breakdown.</p>
                    <button
                      onClick={handleScreenCapture}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-md shadow-indigo-600/20"
                    >
                      <Monitor className="w-3.5 h-3.5" /> Capture Screen
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Prompt */}
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">
              Ask Unovia About This Image:
            </label>
            <input
              type="text"
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="e.g. Explain the biology diagram, solve the math equation, or read the receipt..."
              className="w-full bg-[#030712] border border-gray-800 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={!capturedImage || isAnalyzing}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 transition-all active:scale-98"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Unovia Vision Model Reasoning...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Analyze with Vision AI</span>
              </>
            )}
          </button>
        </div>

        {/* Right: Analysis Results */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#0b0f19] border border-gray-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-gray-800 mb-3">
              <span className="text-xs font-semibold text-indigo-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Multimodal Reasoning Output
              </span>
              {analysisResult && (
                <button
                  onClick={() => voiceEngine.speak(analysisResult, currentLanguage)}
                  className="flex items-center gap-1 text-xs text-gray-400 hover:text-indigo-300"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Listen
                </button>
              )}
            </div>

            {analysisResult ? (
              <div className="text-xs sm:text-sm text-gray-200 leading-relaxed whitespace-pre-wrap font-sans max-h-[380px] overflow-y-auto">
                {analysisResult}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center text-gray-500">
                <Sparkles className="w-8 h-8 mb-2 opacity-40 text-indigo-400" />
                <p className="text-xs">
                  Upload or snap an image to view real-time OCR and multimodal AI analysis.
                </p>
              </div>
            )}
          </div>

          {analysisResult && (
            <div className="pt-3 border-t border-gray-800 text-[11px] text-gray-400 flex items-center justify-between">
              <span>Language: {currentLanguage}</span>
              <span className="text-indigo-400 font-medium">Vision Grounded</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
