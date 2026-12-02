import { useState, useEffect } from 'react';
import { 
  FileText, 
  Download, 
  Search, 
  Calendar, 
  User, 
  CheckCircle
} from 'lucide-react';
import { api } from '../services/api';
import { STORAGE_URL } from '../config';

export function DocumentList() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const data = await api.get('/documents');
        setDocuments(data);
      } catch (err) {
        console.error("Document fetch failed:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDocs();
  }, []);

  const handleDownload = (filename: string) => {
    // Direct link to the public static route — no auth header needed.
    // express.static serves /storage/docs publicly, bypassing JWT middleware.
    window.open(`${STORAGE_URL}/${filename}`, '_blank');
  };

  const filtered = documents.filter(doc => 
    doc.candidate.name.toLowerCase().includes(search.toLowerCase()) ||
    doc.type.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return <div className="p-10 text-center text-slate-500 font-bold uppercase tracking-widest text-xs">Chargement des documents...</div>;
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black tracking-tight mb-2 uppercase italic text-white">Répertoire des documents</h2>
          <p className="text-slate-400 font-medium">Stockage persistant des contrats générés, approbations et rapports IA.</p>
        </div>
        <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input 
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Rechercher un document..." 
              className="w-full bg-slate-700 border border-slate-700 rounded-2xl py-3 pl-10 pr-4 text-xs font-bold focus:outline-none focus:border-primary-500/50 text-white" 
            />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.length > 0 ? filtered.map(doc => (
          <div key={doc.id} className="p-6 bg-slate-900/40 border border-slate-700 rounded-[2.5rem] hover:bg-slate-700 transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/5 blur-3xl pointer-events-none" />
            
            <div className="flex justify-between items-start mb-6">
                <div className="p-4 bg-primary-600/10 border border-primary-500/10 rounded-2xl text-primary-400 group-hover:scale-110 transition-transform">
                    <FileText size={24} />
                </div>
                <div className="flex items-center gap-1 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full text-[10px] font-black text-green-400 uppercase tracking-widest">
                    <CheckCircle size={10} /> Signé
                </div>
            </div>

            <h3 className="text-lg font-black text-white italic mb-1">{doc.type.replace(/_/g, ' ')}</h3>
            <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-widest mb-6">
                <User size={12} /> {doc.candidate.name}
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-slate-700">
                <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold">
                    <Calendar size={12} /> {new Date(doc.createdAt).toLocaleDateString('fr-FR')}
                </div>
                <button 
                  onClick={() => handleDownload(doc.file_path)}
                  className="p-2 bg-slate-700 border border-slate-700 rounded-xl text-slate-400 hover:text-primary-400 transition-all active:scale-95"
                >
                    <Download size={18} />
                </button>
            </div>
          </div>
        )) : (
          <div className="lg:col-span-3 py-20 bg-slate-700 rounded-[2.5rem] border border-slate-700 border-dashed text-center">
             <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Aucun document généré pour le moment.</p>
          </div>
        )}
      </div>
    </div>
  );
}
