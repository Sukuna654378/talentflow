import { useState, useEffect, useRef } from 'react';
import { X, Bot, Send, BrainCircuit, ShieldAlert, Sparkles } from 'lucide-react';
import { api } from '../services/api';

const QUESTIONS = [
  "Bonjour! Pouvez-vous vous présenter et expliquer votre motivation pour ce poste?",
  "Quelle est votre disponibilité pour commencer?",
  "Quelles sont vos prétentions salariales?",
  "Décrivez votre expérience la plus pertinente pour ce poste.",
  "Comment gérez-vous le travail sous pression?"
];

export function ChatbotModal({ candidate, candidateId, candidateName, onClose, onComplete, isPublic }: any) {
  const [messages, setMessages] = useState<{ role: 'ai' | 'user'; text: string; isTyping?: boolean }[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [isAiTyping, setIsAiTyping] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  
  const bottomRef = useRef<HTMLDivElement>(null);
  
  const targetId = candidate?.id || candidateId;
  const targetName = candidate?.name || candidateName;

  useEffect(() => {
    // Prevent accidental exit if not completed
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!result && isPublic) {
        e.preventDefault();
        e.returnValue = "Votre présélection n'est pas terminée. Êtes-vous sûr de vouloir quitter ?";
        return e.returnValue;
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    // Start first question
    if (messages.length === 0) {
      triggerBotQuestion(0);
    }

    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [result, isPublic]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAiTyping, isAnalyzing]);

  const triggerBotQuestion = (index: number) => {
    setIsAiTyping(true);
    // 1.5s delay for first question, 1s for subsequent
    const delay = index === 0 ? 1500 : 1000;
    setTimeout(() => {
      setMessages(prev => [...prev, { role: 'ai', text: QUESTIONS[index] }]);
      setIsAiTyping(false);
    }, delay);
  };

  const handleSend = async () => {
    if (!inputValue.trim() || isAiTyping || isAnalyzing) return;
    
    // User message
    const userMsg = inputValue.trim();
    setInputValue('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);

    const nextIndex = currentQIndex + 1;
    setCurrentQIndex(nextIndex);

    if (nextIndex < QUESTIONS.length) {
      triggerBotQuestion(nextIndex);
    } else {
      // Analyze responses
      setIsAnalyzing(true);
      try {
        const transcript = [...messages, { role: 'user', text: userMsg }].map(m => ({
          role: m.role === 'ai' ? 'assistant' : 'candidate',
          content: m.text
        }));

        const response = await api.post(`/chatbot/${targetId}/analyze`, { transcript });
        setResult(response);
        if (onComplete) {
            onComplete(response);
        }
      } catch (err) {
        console.error("Analysis failed", err);
      } finally {
        setIsAnalyzing(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-200 flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
       <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col h-[80vh] overflow-hidden animate-in zoom-in-95 duration-300">
          
          {/* Header */}
          <div className="flex justify-between items-center px-6 py-4 border-b border-slate-700 bg-black/50">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center">
                   <Bot size={20} className="text-white" />
                </div>
                <div>
                   <h3 className="text-lg font-black text-white tracking-tighter">Présélection IA TalentFlow</h3>
                   <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">{targetName}</p>
                </div>
             </div>
             {!isPublic && (
                <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-xl transition-colors">
                    <X size={20} className="text-slate-500 hover:text-primary-400" />
                </button>
             )}
          </div>

          {/* Chat Window */}
          <div className="flex-1 p-6 overflow-y-auto custom-scrollbar space-y-4 bg-slate-900/40 relative">
             {messages.map((msg, i) => (
               <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                 <div className={`max-w-[75%] rounded-2xl p-4 text-sm font-medium leading-relaxed shadow-lg ${
                   msg.role === 'user' ? 'bg-primary-600 text-white rounded-br-sm' : 'bg-slate-700 text-slate-200 border border-slate-700 rounded-bl-sm'
                 }`}>
                    {msg.text}
                 </div>
               </div>
             ))}

             {isAiTyping && (
               <div className="flex justify-start">
                  <div className="max-w-[75%] rounded-2xl p-4 bg-slate-700 text-slate-400 border border-slate-700 rounded-bl-sm flex items-center gap-2">
                     <span className="text-xs font-black uppercase tracking-widest">L'IA TalentFlow écrit</span>
                     <span className="flex space-x-1 ml-1">
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                    </span>
                 </div>
               </div>
             )}

             {isAnalyzing && (
                <div className="flex flex-col items-center justify-center mt-10 space-y-4">
                   <BrainCircuit size={40} className="text-primary-500 animate-pulse" />
                   <p className="text-primary-400 text-xs font-black uppercase tracking-widest animate-pulse">Analyse des réponses via l'IA Mistral...</p>
                </div>
             )}

             {result && (
                <div className="mt-8 border border-slate-700 bg-slate-900 p-6 rounded-2xl">
                   <h4 className="text-white font-black italic text-lg mb-4 flex items-center gap-2">
                     <Sparkles size={18} className="text-primary-500" />
                     {isPublic ? 'Entretien terminé' : 'Analyse terminée'}
                   </h4>
                   
                   {isPublic ? (
                      <div className="space-y-4">
                         <p className="text-slate-400 text-sm leading-relaxed">
                            Nous avons bien reçu vos réponses. Votre profil est en cours de traitement par notre équipe de recrutement.
                         </p>
                         <button 
                            onClick={onComplete}
                            className="w-full bg-primary-600 hover:bg-primary-500 text-white font-black uppercase tracking-widest py-3 rounded-xl transition-all"
                         >
                            Finaliser ma candidature
                         </button>
                      </div>
                   ) : (
                      <>
                        <div className="flex items-center gap-3 mb-6">
                           <div className="bg-primary-900/30 border border-primary-500/30 text-primary-400 px-4 py-2 rounded-xl text-sm font-black italic uppercase">
                               Score comportemental : {result.score}/100
                           </div>
                        </div>
                        <div className="space-y-2 mb-6">
                           <p className="text-xs font-black text-slate-500 uppercase tracking-widest">Résumé</p>
                           <p className="text-white text-sm leading-relaxed">{result.summary}</p>
                        </div>
                        {result.analysis && (
                          <div className="space-y-4 p-4 bg-red-950/20 border border-red-500/20 rounded-xl">
                             <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
                                <ShieldAlert size={16} /> Points d'attention
                             </div>
                             <p className="text-red-300 text-xs leading-relaxed">{result.analysis}</p>
                          </div>
                        )}
                      </>
                   )}
                </div>
             )}
             
             <div ref={bottomRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-slate-900 border-t border-slate-700">
             <div className="relative flex items-center">
                <input 
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSend()}
                  placeholder={
                     isAiTyping ? "Attendez la question..." : 
                     result ? "Entretien terminé." : 
                     "Tapez votre réponse ici..."
                  }
                  disabled={isAiTyping || !!result || isAnalyzing}
                  className="w-full bg-slate-700 border border-slate-700 rounded-xl py-3 pl-4 pr-12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary-500/50 disabled:opacity-50"
                  autoFocus
                />
                <button 
                  onClick={handleSend}
                  disabled={!inputValue.trim() || isAiTyping || !!result}
                  className="absolute right-2 p-2 bg-primary-600 hover:bg-primary-550 disabled:bg-slate-700 disabled:text-slate-400 text-white rounded-lg transition-colors group"
                >
                   <Send size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </button>
             </div>
             <p className="mt-2 text-center text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                {currentQIndex < QUESTIONS.length ? `Question ${currentQIndex + 1} sur ${QUESTIONS.length}` : 'Session terminée'}
             </p>
          </div>
       </div>
    </div>
  );
}
