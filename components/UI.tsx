import React, { useState } from 'react';
import { ParticleConfig } from '../types';
import { generateParticleConfig } from '../services/geminiService';
import { Wand2, Loader2, Play, Sliders, Palette } from 'lucide-react';

interface UIProps {
  config: ParticleConfig;
  onConfigChange: (newConfig: ParticleConfig) => void;
}

const UI: React.FC<UIProps> = ({ config, onConfigChange }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [aiThought, setAiThought] = useState<string | null>(null);

  const handleAISubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    setAiThought(null);
    
    try {
      const response = await generateParticleConfig(prompt);
      onConfigChange(response.config);
      setAiThought(response.thought);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6 z-10 text-white">
      {/* Header */}
      <div className="flex justify-between items-start pointer-events-auto">
        <div>
          <h1 className="text-4xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500 drop-shadow-sm">
            NEBULA
          </h1>
          <p className="text-xs text-gray-400 font-mono tracking-widest uppercase mt-1">
            Generative Particle System
          </p>
        </div>
        
        <button 
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="bg-white/10 hover:bg-white/20 backdrop-blur-md p-2 rounded-lg transition-all border border-white/10"
        >
          <Sliders className="w-5 h-5 text-gray-200" />
        </button>
      </div>

      {/* Advanced Controls Panel */}
      {showAdvanced && (
        <div className="absolute top-24 right-6 w-64 bg-black/80 backdrop-blur-xl border border-white/10 rounded-xl p-4 pointer-events-auto shadow-2xl animate-in fade-in slide-in-from-right-10">
          <h3 className="text-sm font-bold mb-4 text-gray-300 uppercase tracking-wider">Manual Override</h3>
          
          <div className="space-y-4">
            <div>
              <label className="text-xs text-gray-500 block mb-1">Particle Count: {config.count}</label>
              <input 
                type="range" 
                min="1000" 
                max="15000" 
                step="1000"
                value={config.count}
                onChange={(e) => onConfigChange({...config, count: parseInt(e.target.value)})}
                className="w-full accent-purple-500 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <label className="text-xs text-gray-500 block mb-1">Speed: {config.speed.toFixed(1)}</label>
              <input 
                type="range" 
                min="0.1" 
                max="5.0" 
                step="0.1"
                value={config.speed}
                onChange={(e) => onConfigChange({...config, speed: parseFloat(e.target.value)})}
                className="w-full accent-blue-500 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            
             <div>
              <label className="text-xs text-gray-500 block mb-1">Chaos: {config.noiseStrength.toFixed(1)}</label>
              <input 
                type="range" 
                min="0" 
                max="2.0" 
                step="0.1"
                value={config.noiseStrength}
                onChange={(e) => onConfigChange({...config, noiseStrength: parseFloat(e.target.value)})}
                className="w-full accent-pink-500 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

      {/* Bottom Bar - AI Input */}
      <div className="w-full max-w-2xl mx-auto pointer-events-auto relative">
        {aiThought && (
            <div className="absolute bottom-full left-0 mb-4 bg-white/10 backdrop-blur-md border border-white/20 p-3 rounded-lg text-xs text-gray-200 max-w-md animate-in slide-in-from-bottom-5">
              <span className="font-bold text-purple-300">AI Thought:</span> {aiThought}
            </div>
        )}
        
        <form onSubmit={handleAISubmit} className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-500"></div>
          <div className="relative flex items-center bg-black/80 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
            <div className="pl-4 text-gray-400">
              <Wand2 className="w-5 h-5" />
            </div>
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe a mood or scene (e.g., 'Golden fireflies in a dark forest')"
              className="w-full bg-transparent border-none text-white px-4 py-4 focus:ring-0 placeholder-gray-500"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !prompt}
              className="m-2 p-2 bg-white/10 hover:bg-white/20 text-white rounded-xl disabled:opacity-50 transition-colors"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Play className="w-5 h-5 fill-current" />
              )}
            </button>
          </div>
        </form>
        
        <div className="flex gap-2 mt-4 justify-center">
             {['Milky Way Galaxy', 'Cosmic Void', 'Cyberpunk City Rain'].map(preset => (
                 <button 
                    key={preset}
                    onClick={() => { setPrompt(preset); }}
                    className="text-xs bg-white/5 hover:bg-white/10 border border-white/5 rounded-full px-3 py-1 transition-colors text-gray-400 hover:text-white"
                 >
                    {preset}
                 </button>
             ))}
        </div>
      </div>
    </div>
  );
};

export default UI;