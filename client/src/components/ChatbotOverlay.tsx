import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { Send, Bot, X, MessageSquare, Terminal } from 'lucide-react';
import { SOCKET_URL } from '../config';
const socket = io(SOCKET_URL);

export function ChatbotOverlay({ candidateId, candidateName, onClose }: { candidateId: string, candidateName: string, onClose: () => void }) {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    socket.emit('start_chatbot', { candidateId });

    socket.on('chatbot_message', (msg) => {
      setIsTyping(false);
      setMessages(prev => [...prev, msg]);
    });

    return () => {
      socket.off('chatbot_message');
    };
  }, [candidateId]);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    
    setMessages(prev => [...prev, { role: 'candidate', content: input }]);
    socket.emit('send_chatbot_message', { candidateId, message: input });
    setInput('');
    setIsTyping(true);
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="w-full max-w-2xl h-[700px] flex flex-col bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-8 py-6 border-b border-slate-700 flex items-center justify-between bg-slate-700">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-primary-600/20 rounded-2xl border border-primary-500/20">
              <Bot className="text-primary-500" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Simulation entretien IA</h3>
              <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">Candidat : {candidateName}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-xl transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-6 scroll-smooth">
          <div className="flex justify-center mb-8">
            <div className="bg-slate-900/50 border border-slate-700 rounded-full px-4 py-1.5 flex items-center space-x-2">
                <Terminal size={12} className="text-slate-500" />
                <span className="text-[10px] text-slate-500 font-mono font-bold uppercase">Session socket initialisée</span>
            </div>
          </div>

          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'assistant' ? 'justify-start' : 'justify-end'}`}>
              <div className={`max-w-[80%] p-4 rounded-2xl ${
                m.role === 'assistant' 
                  ? 'bg-slate-700 border border-slate-700 text-slate-200 rounded-tl-none' 
                  : 'bg-primary-600 text-white rounded-tr-none'
              }`}>
                <p className="text-sm leading-relaxed">{m.content}</p>
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-slate-700 border border-slate-700 px-4 py-2 rounded-2xl rounded-tl-none flex space-x-1 items-center h-10">
                <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="p-8 border-t border-slate-700 bg-black/20">
          <div className="relative">
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Saisir la réponse du candidat..." 
              className="w-full bg-slate-700 border border-slate-700 rounded-2xl py-4 pl-6 pr-16 focus:outline-none focus:border-primary-500 transition-all font-medium"
            />
            <button 
              onClick={handleSend}
              className="absolute right-2 top-2 p-3 bg-primary-600 hover:bg-primary-500 text-white rounded-xl transition-all active:scale-95"
            >
              <Send size={20} />
            </button>
          </div>
          <p className="text-center mt-4 text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center justify-center space-x-2">
            <MessageSquare size={12} />
            <span>Transcription interactive active</span>
          </p>
        </div>
      </div>
    </div>
  );
}
