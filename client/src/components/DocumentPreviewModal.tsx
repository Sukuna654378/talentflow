import { X, Download, FileText, Printer } from 'lucide-react';

export function DocumentPreviewModal({ htmlContent, title, onClose }: { htmlContent: string, title: string, onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-110 flex items-center justify-center bg-black/90 backdrop-blur-xl p-6 animate-in fade-in duration-300">
      <div className="w-full max-w-5xl h-full flex flex-col bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        
        {/* Toolbar */}
        <div className="px-8 py-5 border-b border-slate-700 flex items-center justify-between bg-black/20">
          <div className="flex items-center space-x-4">
            <div className="p-2.5 bg-primary-600/10 rounded-xl border border-primary-500/20 text-primary-500">
              <FileText size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold">{title}</h3>
              <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em]">Preview & Distribution Interface</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button className="flex items-center space-x-2 px-4 py-2 bg-slate-700 hover:bg-slate-700 text-white rounded-xl transition-all font-bold text-xs border border-slate-700">
                <Printer size={16} />
                <span>Print</span>
            </button>
            <button className="flex items-center space-x-2 px-6 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-xl transition-all font-bold text-xs shadow-lg shadow-primary-600/20 active:scale-95">
                <Download size={16} />
                <span>Download PDF</span>
            </button>
            <div className="w-px h-6 bg-slate-700 mx-2" />
            <button onClick={onClose} className="p-2 hover:bg-red-500/10 hover:text-red-500 rounded-xl transition-all text-slate-400">
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Document Content */}
        <div className="flex-1 overflow-y-auto p-12 bg-white/50 dark:bg-slate-800/50 flex justify-center custom-scrollbar">
          <div 
            className="w-full max-w-[800px] shadow-2xl transform transition-transform" 
            dangerouslySetInnerHTML={{ __html: htmlContent }} 
          />
        </div>

        {/* Footer info */}
        <div className="px-8 py-4 border-t border-slate-700 bg-black/20 text-center">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                TalentFlow Cloud Documents &bull; Cryptographically Verified &bull; Auto Nejma Format v4.2
            </p>
        </div>
      </div>
    </div>
  );
}
