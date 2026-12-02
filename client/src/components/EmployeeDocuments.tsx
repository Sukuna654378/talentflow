import { useState, useEffect } from 'react';
import { FileText, Download, Loader2, Search, FileBox, ExternalLink } from 'lucide-react';
import { api } from '../services/api';
import { API_BASE_URL } from '../config';
import { formatDateFR } from '../utils/formatters';

export function EmployeeDocuments() {
    const [documents, setDocuments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        try {
            setLoading(true);
            const data = await api.get('/employee/me/documents');
            setDocuments(Array.isArray(data) ? data : data.documents || []);
        } catch (err) {
            console.error("Failed to fetch documents", err);
            setDocuments([]);
        } finally {
            setLoading(false);
        }
    };

    const docs = Array.isArray(documents) ? documents : [];

    const filteredDocs = docs.filter(doc => 
        doc && doc.type && (
            doc.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (doc.file_path && doc.file_path.toLowerCase().includes(searchTerm.toLowerCase()))
        )
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loader2 className="animate-spin text-primary-500" size={40} />
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-white tracking-tighter mb-2">Mes Documents</h1>
                    <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-xs">Dossier administratif & Contrats</p>
                </div>
                
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                    <input 
                        type="text"
                        placeholder="Rechercher un document..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-slate-700 border border-slate-700 rounded-2xl py-3 pl-12 pr-6 text-sm font-medium focus:outline-none focus:border-primary-500/50 transition-all min-w-[300px]"
                    />
                </div>
            </div>

            {filteredDocs.length === 0 ? (
                <div className="bg-slate-900 border border-dashed border-slate-700 rounded-3xl p-20 text-center space-y-4">
                    <div className="w-16 h-16 bg-slate-700 rounded-2xl flex items-center justify-center mx-auto text-slate-400">
                        <FileBox size={32} />
                    </div>
                    <p className="text-slate-500 font-black uppercase tracking-widest text-xs">Aucun document ne correspond à votre recherche</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredDocs.map((doc) => (
                        <div key={doc.id} className="group bg-slate-900 border border-slate-700 rounded-3xl p-6 hover:border-primary-500/30 transition-all relative overflow-hidden">
                            <div className="flex items-start justify-between mb-8 relative z-10">
                                <div className="w-12 h-12 bg-linear-to-br from-primary-500/20 to-indigo-500/20 rounded-xl flex items-center justify-center text-primary-400">
                                    <FileText size={24} />
                                </div>
                                <div className="px-3 py-1 bg-slate-700 border border-slate-700 rounded-lg text-[8px] font-black uppercase tracking-[0.2em] text-slate-500 italic">
                                    Copie officielle
                                </div>
                            </div>

                            <div className="space-y-1 relative z-10">
                                <h3 className="text-lg font-black text-white tracking-tight uppercase italic">{doc.type.replace('_', ' ')}</h3>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                    Généré le {formatDateFR(doc.createdAt)}
                                </p>
                            </div>

                            <div className="mt-8 flex items-center gap-3 relative z-10">
                                {doc.file_path ? (
                                    <button 
                                        onClick={() => window.open(`${API_BASE_URL}/storage/docs/${doc.file_path}`, '_blank')}
                                        className="flex-1 bg-slate-700 border border-slate-700 hover:bg-primary-600 hover:border-primary-500 hover:text-white text-slate-400 font-bold text-xs py-3 rounded-xl transition-all flex items-center justify-center space-x-2"
                                    >
                                        <Download size={14} />
                                        <span>Télécharger le PDF</span>
                                    </button>
                                ) : (
                                    <div className="flex-1 bg-slate-700 border border-slate-700 text-slate-400 font-bold text-[10px] py-3 rounded-xl text-center uppercase tracking-widest">
                                        Traitement...
                                    </div>
                                )}
                                <div className="p-3 bg-slate-700 border border-slate-700 rounded-xl text-slate-500 group-hover:text-primary-400 group-hover:border-primary-500/30 cursor-pointer">
                                    <ExternalLink size={14} />
                                </div>
                            </div>

                            {/* Background decoration */}
                            <div className="absolute top-[-20%] right-[-10%] w-32 h-32 bg-primary-500/5 rounded-full blur-2xl group-hover:bg-primary-500/10 transition-colors" />
                        </div>
                    ))}
                </div>
            )}

            <div className="bg-linear-to-r from-slate-900 to-indigo-950 border border-slate-700 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
                 <div>
                    <h4 className="text-white font-black text-xl italic mb-1">Un document manque ?</h4>
                    <p className="text-slate-400 text-sm font-medium">Veuillez contacter le département RH pour les fichiers archivés ou les révisions manuelles.</p>
                 </div>
                 <button className="bg-slate-700 border border-slate-700 hover:bg-slate-700 text-white font-black uppercase tracking-widest px-8 py-3 rounded-2xl text-xs transition-all">
                    Demander les archives
                 </button>
            </div>
        </div>
    );
}
