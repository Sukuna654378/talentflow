import { useState, useEffect } from 'react';
import { Bot, Zap } from 'lucide-react';
import { io } from 'socket.io-client';
import { SOCKET_URL, API_BASE_URL } from '../config';

const socket = io(SOCKET_URL);

export function AIEngineToggle() {
  const [isAIEnabled, setIsAIEnabled] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    socket.on('engine_status_changed', ({ enabled }) => {
      setIsAIEnabled(enabled);
    });

    return () => {
      socket.off('engine_status_changed');
    };
  }, []);

  const toggleEngine = () => {
    const newState = !isAIEnabled;
    setIsAIEnabled(newState);
    
    // Notify server to toggle globally for demo
    fetch(`${API_BASE_URL}/engine/toggle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: newState })
    });
  };

  return (
    <div className="flex items-center space-x-3 relative">
      <div 
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className="flex items-center space-x-2 bg-slate-900 border border-slate-700 p-1 rounded-full cursor-help hover:border-white/20 transition-all"
      >
        <div className={`p-1.5 rounded-full transition-all duration-500 ${isAIEnabled ? 'bg-primary-600 shadow-[0_0_12px_rgba(14,165,233,0.4)]' : 'bg-slate-100 dark:bg-slate-800'}`}>
          <Bot size={16} className={isAIEnabled ? 'text-white' : 'text-slate-400'} />
        </div>
        <span className="text-[10px] font-bold text-slate-400 pr-2 uppercase tracking-tighter">
          {isAIEnabled ? 'Mistral Medium' : 'Moteur Simulé'}
        </span>
      </div>

      <button 
        onClick={toggleEngine}
        className={`relative w-12 h-6 rounded-full transition-all duration-300 ${isAIEnabled ? 'bg-primary-600' : 'bg-slate-100 dark:bg-slate-800'}`}
      >
        <div className={`absolute top-1 w-4 h-4 bg-slate-800 rounded-full transition-all duration-300 transform ${isAIEnabled ? 'left-7' : 'left-1'}`} />
      </button>

      {showTooltip && (
        <div className="absolute top-12 right-0 w-64 glass-card p-4 z-50 text-xs text-white leading-relaxed animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center space-x-2 mb-2 text-primary-400 font-bold">
            <Zap size={14} />
            <span>Sélection du moteur IA</span>
          </div>
          {isAIEnabled 
            ? "Mode production : Vrais appels API Mistral. Idéal pour l'analyse CV et le scoring comportemental de production."
            : "Mode démonstration : Réponses simulées rapides et sans coût. Parfait pour les tests visuels et les parcours de présentation."
          }
        </div>
      )}
    </div>
  );
}
