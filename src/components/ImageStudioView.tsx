/**
 * Unovia AI - Image Generation Studio
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Image as ImageIcon,
  Sparkles,
  Download,
  Share2,
  RefreshCw,
  Sliders,
  Layers,
  Wand2
} from 'lucide-react';
import { GeneratedImage } from '../types';
import { generateAiImage } from '../services/api';
import { androidDevice } from '../services/device';

export const ImageStudioView: React.FC = () => {
  const [prompt, setPrompt] = useState('A professional futuristic AI Academy poster for Unovia AI Academy Pro with glowing neon neural circuits and students');
  const [style, setStyle] = useState('Futuristic Academy Poster');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentImage, setCurrentImage] = useState<GeneratedImage | null>(null);
  const [gallery, setGallery] = useState<GeneratedImage[]>([
    {
      id: 'img-1',
      prompt: 'Futuristic Voice AI Assistant hologram glowing over a smartphone with Indian neural network patterns',
      style: 'Cyberpunk Neon',
      aspectRatio: '1:1',
      resolution: '1K',
      imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
      timestamp: Date.now() - 3600000
    },
    {
      id: 'img-2',
      prompt: 'Unovia AI Academy Pro masterclass classroom with holographic math and physics formulas',
      style: '3D Render',
      aspectRatio: '16:9',
      resolution: '1K',
      imageUrl: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=800&q=80',
      timestamp: Date.now() - 7200000
    }
  ]);

  const stylePresets = [
    'Futuristic Academy Poster',
    'Cyberpunk Neon',
    '3D Vector Hologram',
    'Minimalist Flat Line Art',
    'Cinematic Photorealism',
    'Digital Anime Concept'
  ];

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);

    try {
      const res = await generateAiImage({
        prompt,
        style,
        aspectRatio
      });

      const newImg: GeneratedImage = {
        id: `img-${Date.now()}`,
        prompt: res.prompt || prompt,
        style,
        aspectRatio,
        resolution: '1K',
        imageUrl: res.imageUrl,
        timestamp: Date.now()
      };

      setCurrentImage(newImg);
      setGallery([newImg, ...gallery]);
    } catch {
      alert('Failed to generate image. Please retry.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = (imgUrl: string) => {
    const a = document.createElement('a');
    a.href = imgUrl;
    a.download = `Unovia-AI-Generated-${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-[#030712] p-4 sm:p-6">
      {/* Header */}
      <div className="pb-4 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-indigo-950/70 border border-indigo-800/60 text-indigo-400">
            <ImageIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-heading font-bold text-lg sm:text-xl text-slate-100">
              UNOVIA Image Studio
            </h1>
            <p className="text-xs text-gray-400">
              Generate Academy Posters, Concept Art, Visual Aids & Thumbnails
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 my-4 max-w-6xl">
        {/* Left Form: 5 Cols */}
        <div className="lg:col-span-5 p-4 sm:p-5 rounded-2xl bg-[#0b0f19] border border-gray-800 space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1.5 flex items-center justify-between">
              <span>Image Prompt:</span>
              <button
                type="button"
                onClick={() => setPrompt(prev => prev + ', ultra-detailed, cinematic lighting, 8k resolution')}
                className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                <Wand2 className="w-3 h-3" /> Enhance Prompt
              </button>
            </label>
            <textarea
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the image you want Unovia to craft..."
              className="w-full bg-[#030712] border border-gray-800 rounded-xl p-3 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1.5">
              Style Preset:
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {stylePresets.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStyle(s)}
                  className={`text-left p-2 rounded-xl text-xs transition-colors border ${
                    style === s
                      ? 'bg-indigo-950/70 border-indigo-500 text-indigo-300 font-semibold'
                      : 'bg-[#030712] border-gray-800 text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1.5">
              Aspect Ratio:
            </label>
            <div className="flex items-center gap-2">
              {['1:1', '16:9', '9:16', '4:3', '3:4'].map((ar) => (
                <button
                  key={ar}
                  type="button"
                  onClick={() => setAspectRatio(ar)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    aspectRatio === ar
                      ? 'bg-indigo-600 border-indigo-500 text-white'
                      : 'bg-[#030712] border-gray-800 text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {ar}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 transition-all active:scale-98"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Synthesizing Visual Artwork...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Artwork</span>
              </>
            )}
          </button>
        </div>

        {/* Right Preview: 7 Cols */}
        <div className="lg:col-span-7 p-4 sm:p-5 rounded-2xl bg-[#0b0f19] border border-gray-800 flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold text-indigo-400 mb-3 pb-2 border-b border-gray-800 flex items-center justify-between">
              <span>Preview & Artwork</span>
              {currentImage && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDownload(currentImage.imageUrl)}
                    className="p-1.5 rounded-lg bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-300 transition-colors"
                    title="Download Image"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => androidDevice.shareContent('Unovia AI Image', currentImage.prompt, currentImage.imageUrl)}
                    className="p-1.5 rounded-lg bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-300 transition-colors"
                    title="Share Artwork"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {currentImage ? (
              <div className="relative rounded-2xl overflow-hidden border border-gray-800 bg-[#030712] flex items-center justify-center max-h-[380px]">
                <img
                  src={currentImage.imageUrl}
                  alt={currentImage.prompt}
                  className="w-full h-auto max-h-[380px] object-contain rounded-2xl"
                />
              </div>
            ) : (
              <div className="h-64 rounded-2xl border border-dashed border-gray-800 flex flex-col items-center justify-center text-center p-6 text-gray-500">
                <ImageIcon className="w-10 h-10 mb-2 opacity-40 text-indigo-400" />
                <p className="text-xs">Generated artwork will render here in full resolution.</p>
              </div>
            )}
          </div>

          {currentImage && (
            <div className="mt-3 pt-2 text-[11px] text-gray-400 border-t border-gray-800 flex items-center justify-between">
              <span className="truncate max-w-[280px]">"{currentImage.prompt}"</span>
              <span className="text-indigo-400 font-medium">{currentImage.style}</span>
            </div>
          )}
        </div>
      </div>

      {/* History Gallery */}
      <div className="mt-4 pt-4 border-t border-gray-800 max-w-6xl">
        <h3 className="text-xs font-semibold text-gray-300 uppercase tracking-wider mb-3">
          Studio History ({gallery.length} Artworks)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {gallery.map((item) => (
            <div
              key={item.id}
              onClick={() => setCurrentImage(item)}
              className="group relative rounded-xl overflow-hidden border border-gray-800 bg-[#0b0f19] cursor-pointer hover:border-indigo-500/60 transition-all"
            >
              <img src={item.imageUrl} alt={item.prompt} className="w-full h-28 object-cover group-hover:scale-105 transition-transform" />
              <div className="p-2 text-[10px] text-gray-300 truncate">
                {item.prompt}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
