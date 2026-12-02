import { useState, useEffect } from 'react';
import { 
  Plus, 
  MoreHorizontal, 
  BrainCircuit, 
  Filter,
  ArrowRight,
  Zap,
  Star,
  X,
  Bot
} from 'lucide-react';
import { api } from '../services/api';
import { EvaluationModal } from './EvaluationModal';
import { SalaryDraftingModal } from './SalaryDraftingModal';
import { ChatbotModal } from './ChatbotModal';
import { io } from 'socket.io-client';
import { SOCKET_URL } from '../config';

const STAGES = [
  { id: 'APPLIED', label: 'Candidature reçue' },
  { id: 'SCREENED', label: 'Présélectionné' },
  { id: 'INTERVIEWED', label: 'Entretien' },
  { id: 'PENDING_APPROVAL', label: 'Approbation en attente' },
  { id: 'REJECTED', label: 'Refusé' },
];

import { useLocation } from 'react-router-dom';

export function KanbanBoard({ currentUserRole }: { currentUserRole: string }) {
  const location = useLocation();
  const highlightId = location.state?.highlightId;
  const [candidates, setCandidates] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedCandidateForEval, setSelectedCandidateForEval] = useState<any>(null);
  const [selectedCandidateForSalary, setSelectedCandidateForSalary] = useState<any>(null);
  const [selectedCandidateForChatbot, setSelectedCandidateForChatbot] = useState<any>(null);
  const [newCandidate, setNewCandidate] = useState({ name: '', position: '', cv_text: '' });

  useEffect(() => {
    fetchCandidates();

    // Socket listeners for real-time functional updates
    const handleAIComplete = (data: any) => {
        setCandidates(prev => prev.map(c => 
            c.id === data.id ? { ...c, ai_score: data.score, pipeline_stage: data.newStage } : c
        ));
    };

    const handlePipelineUpdate = (data: any) => {
        setCandidates(prev => prev.map(c => 
            c.id === data.id ? { ...c, pipeline_stage: data.newStage } : c
        ));
    };

    // Note: The global socket in App.tsx handles the toasts, this local one handles state
    const socketInstance = io(SOCKET_URL);
    socketInstance.on('ai_analysis_complete', handleAIComplete);
    socketInstance.on('pipeline_updated', handlePipelineUpdate);

    return () => {
        socketInstance.off('ai_analysis_complete');
        socketInstance.off('pipeline_updated');
        socketInstance.disconnect();
    };
  }, []);

  const fetchCandidates = async () => {
    try {
      const data = await api.get('/candidates');
      setCandidates(data);
    } catch (err) {
      console.error("Failed to load candidates:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const resp = await api.post('/candidates', newCandidate);
      if (resp.success) {
        setCandidates(prev => [{ ...resp.candidate, ai_score: null }, ...prev]);
        setIsAddModalOpen(false);
        setNewCandidate({ name: '', position: '', cv_text: '' });
      }
    } catch (err) {
      console.error("Add failed:", err);
    }
  };

  const handleMoveStage = async (id: string, newStage: string) => {
    if (newStage === 'PENDING_APPROVAL') {
        const fullCandidate = candidates.find(c => c.id === id);
        setSelectedCandidateForSalary(fullCandidate);
        return;
    }
    
    try {
        await api.patch(`/candidates/${id}/stage`, { newStage });
        // State is updated by Socket listener
    } catch (err) {
        console.error("Move failed:", err);
    }
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center h-64 text-slate-500">
        <div className="w-8 h-8 rounded-full border-2 border-primary-500/20 border-t-primary-500 animate-spin mb-4" />
        <p className="font-bold uppercase tracking-widest text-xs">Accès au pipeline de talents...</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-700 h-full flex flex-col">
      {/* Kanban Header */}
      <div className="flex justify-between items-center px-2">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tighter mb-1">Pipeline de recrutement</h1>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Synchronisé avec le cluster de traitement BullMQ</p>
        </div>
        <div className="flex gap-4">
             <button className="flex items-center gap-2 px-6 py-3 bg-slate-700 border border-slate-700 rounded-2xl text-sm font-bold text-white hover:bg-slate-700 transition-all">
                <Filter size={16} /> Filtrer
             </button>
             <button 
               onClick={() => setIsAddModalOpen(true)}
               className="flex items-center gap-2 px-6 py-3 bg-primary-600 rounded-2xl text-sm font-bold text-white hover:bg-primary-550 shadow-lg shadow-primary-600/20 transition-all active:scale-95"
             >
               <Plus size={18} /> Ajouter un candidat
             </button>
        </div>
      </div>

      <div className="flex-1 flex gap-6 overflow-x-auto pb-10 custom-scrollbar">
        {STAGES.map((stage) => (
          <div key={stage.id} className="min-w-[340px] w-[340px] flex flex-col gap-4">
            {/* Column Header */}
            <div className="p-4 rounded-2xl border flex items-center justify-between mb-2 bg-slate-700 border-slate-700">
                <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-primary-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                    <h3 className="font-black text-white tracking-widest uppercase text-xs">{stage.label}</h3>
                    <span className="text-[10px] px-2 py-0.5 bg-slate-700 rounded-full text-slate-500 font-black">
                        {candidates.filter(c => c.pipeline_stage === stage.id).length}
                    </span>
                </div>

            </div>

            <div className="flex-1 space-y-4">
               {candidates.filter(c => c.pipeline_stage === stage.id).map((candidate) => (
                 <div 
                   key={candidate.id}
                   className={`group p-6 bg-slate-900/60 backdrop-blur-xl border rounded-2xl transition-all duration-300 relative overflow-hidden ${
                       candidate.id === highlightId 
                       ? 'border-primary-500 shadow-[0_0_20px_rgba(99,102,241,0.25)] ring-1 ring-primary-500 ring-offset-2 ring-offset-slate-950 scale-[1.02]' 
                       : 'border-slate-700 hover:border-primary-500/30'
                   }`}
                 >
                    {/* Role specific actions */}
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h4 className="text-white font-black italic text-lg leading-tight mb-0.5">{candidate.name}</h4>
                            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">{candidate.position}</p>
                        </div>
                        <button className="p-2 hover:bg-slate-700 rounded-xl text-slate-400 hover:text-white transition-colors">
                            <MoreHorizontal size={18} />
                        </button>
                        {(currentUserRole === 'RECRUITER' || currentUserRole === 'ADMIN') && (
                             <button 
                                onClick={() => setSelectedCandidateForEval(candidate)}
                                className="flex items-center gap-2 px-4 py-2 bg-primary-600/10 border border-primary-500/20 rounded-xl text-[10px] font-black text-primary-400 uppercase tracking-widest hover:bg-primary-600 hover:text-white transition-all"
                             >
                                <Star size={12} fill="currentColor" /> Évaluer
                             </button>
                        )}
                    </div>

                    {/* AI Score and Chatbot Badge Block */}
                    <div className="flex flex-col gap-3 mb-6">
                        <div className="flex flex-wrap gap-2">
                            {candidate.ai_score !== null ? (
                                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[10px] font-black italic ${
                                    candidate.ai_score >= 70 ? 'bg-primary-600/10 border-primary-500/20 text-primary-400' : 
                                    candidate.ai_score < 40 ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                                    'bg-blue-500/10 border-blue-500/20 text-blue-400'
                                }`}>
                                    <BrainCircuit size={14} className="animate-pulse" /> Score IA : {candidate.ai_score}
                                </div>
                            ) : (
                                <div className="flex items-center gap-3 px-4 py-2 bg-slate-700 border border-slate-700 rounded-xl text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                    <Zap size={14} className="animate-spin text-primary-500" /> Recherche d'insights...
                                </div>
                            )}

                            {candidate.behavioral_score && (
                                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border bg-primary-900/30 border-primary-500/30 text-[10px] font-black italic text-primary-400 uppercase">
                                    <Bot size={13} /> CS: {candidate.behavioral_score}
                                </div>
                            )}
                        </div>

                        {/* Chatbot Action */}
                        {currentUserRole === 'RECRUITER' && (stage.id === 'APPLIED' || stage.id === 'SCREENED') && (
                            <button 
                                onClick={() => setSelectedCandidateForChatbot(candidate)}
                                className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border text-[10px] uppercase font-black tracking-widest transition-all
                                  ${candidate.behavioral_score 
                                    ? 'bg-white/50 dark:bg-slate-800/50 border-slate-700 text-slate-400 hover:text-white hover:border-slate-500' 
                                    : 'bg-indigo-600/10 border-indigo-500/20 text-indigo-400 hover:bg-indigo-600 hover:text-white'}
                                `}
                            >
                                <Bot size={14} />
                                {candidate.behavioral_score ? "Voir les résultats IA" : "Lancer la présélection"}
                            </button>
                        )}
                    </div>

                    {/* Bottom Actions */}
                    <div className="flex items-center justify-between border-t border-slate-700 pt-5 mt-auto">
                        <div className="flex -space-x-2">
                             {[0,1].map(i => (
                                <div key={i} className="w-8 h-8 rounded-full bg-slate-800 border-2 border-slate-950 text-[10px] flex items-center justify-center font-black text-slate-500">
                                    {candidate.name.charAt(i)}
                                </div>
                             ))}
                        </div>
                        
                        {/* Only Recruiters/Admins move stages */}
                        {(currentUserRole === 'RECRUITER' || currentUserRole === 'ADMIN') && (
                            <button 
                                onClick={() => handleMoveStage(candidate.id, STAGES[Math.min(STAGES.findIndex(s => s.id === stage.id) + 1, STAGES.length - 1)].id)}
                                className="text-[10px] font-black text-primary-400 hover:text-white flex items-center gap-1.5 group transition-colors uppercase tracking-[0.2em]"
                            >
                                Avancer <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                            </button>
                        )}
                    </div>
                 </div>
               ))}
               
               {candidates.filter(c => c.pipeline_stage === stage.id).length === 0 && (
                   <div className="h-40 border-2 border-dashed border-slate-700 rounded-2xl flex flex-col items-center justify-center text-slate-800 text-[10px] font-bold uppercase tracking-[0.3em]">
                       Segment vide
                   </div>
               )}
            </div>
          </div>
        ))}
      </div>

      {/* Real Functional Modals */}
      {isAddModalOpen && (
          <div className="fixed inset-0 z-200 flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
             <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl p-10 shadow-2xl animate-in zoom-in-95 duration-300 relative overflow-hidden">
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary-600/10 blur-[80px] pointer-events-none" />
                
                <div className="flex justify-between items-start mb-10 relative z-10">
                   <div>
                      <h3 className="text-3xl font-black text-white tracking-tighter mb-1 italic">Ajouter un nouveau talent</h3>
                      <p className="text-slate-500 text-sm font-medium">Mistral extraira les informations via un traitement en arrière-plan.</p>
                   </div>
                   <button onClick={() => setIsAddModalOpen(false)} className="p-3 hover:bg-slate-700 rounded-2xl transition-colors">
                      <X size={20} className="text-slate-500" />
                   </button>
                </div>
                
                <form onSubmit={handleAddCandidate} className="space-y-8 relative z-10">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Identité du candidat</label>
                      <input 
                        required
                        value={newCandidate.name}
                        onChange={e => setNewCandidate({...newCandidate, name: e.target.value})}
                        className="w-full bg-slate-700 border border-slate-700 rounded-2xl py-4 px-5 focus:outline-none focus:border-primary-500/50 transition-all text-sm font-bold text-white placeholder:text-slate-700"
                        placeholder="Ex: Elena Vance"
                      />
                   </div>
                   <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Domaine d'expertise</label>
                       <input 
                         required
                         value={newCandidate.position}
                         onChange={e => setNewCandidate({...newCandidate, position: e.target.value})}
                         className="w-full bg-slate-700 border border-slate-700 rounded-2xl py-4 px-5 focus:outline-none focus:border-primary-500/50 transition-all text-sm font-bold text-white placeholder:text-slate-700"
                         placeholder="Ex: Lead Systèmes Distribués"
                       />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Biographie / Contenu du CV</label>
                        <textarea 
                          required
                          value={newCandidate.cv_text}
                          onChange={e => setNewCandidate({...newCandidate, cv_text: e.target.value})}
                          className="w-full h-32 bg-slate-700 border border-slate-700 rounded-2xl py-4 px-5 focus:outline-none focus:border-primary-500/50 transition-all text-sm font-bold text-white placeholder:text-slate-700 resize-none"
                          placeholder="Injecter le contenu du CV pour analyse..."
                        />
                     </div>
                     <button className="w-full py-5 bg-primary-600 hover:bg-primary-550 text-white rounded-2xl font-black uppercase tracking-[0.2em] transition-all shadow-xl shadow-primary-500/20 active:scale-95">
                        Lancer le traitement BullMQ
                     </button>
                </form>
             </div>
          </div>
      )}

      {selectedCandidateForEval && (
         <EvaluationModal 
            candidate={selectedCandidateForEval} 
            onClose={() => {
                setSelectedCandidateForEval(null);
                fetchCandidates();
            }} 
         />
      )}
      {selectedCandidateForSalary && (
          <SalaryDraftingModal 
            candidate={selectedCandidateForSalary}
            onClose={() => setSelectedCandidateForSalary(null)}
            onGenerate={() => {
                setSelectedCandidateForSalary(null);
                // State refreshed by Socket
            }}
          />
      )}
      {selectedCandidateForChatbot && (
          <ChatbotModal 
            candidate={selectedCandidateForChatbot}
            onClose={() => {
                setSelectedCandidateForChatbot(null);
                fetchCandidates();
            }}
            onComplete={() => {
                fetchCandidates();
            }}
          />
      )}
    </div>
  );
}
