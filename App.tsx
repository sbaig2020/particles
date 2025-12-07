import React, { useState } from 'react';
import Scene from './components/Scene';
import UI from './components/UI';
import { ParticleConfig } from './types';
import { DEFAULT_CONFIG } from './constants';

const App: React.FC = () => {
  const [config, setConfig] = useState<ParticleConfig>(DEFAULT_CONFIG);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans selection:bg-purple-500 selection:text-white">
      {/* 3D Scene Layer */}
      <Scene config={config} />
      
      {/* UI Overlay Layer */}
      <UI config={config} onConfigChange={setConfig} />
    </div>
  );
};

export default App;