import { useState, useRef } from 'react';
import { 
  BrainCircuit, 
  Send, 
  Loader2, 
  CheckCircle, 
  User, 
  Briefcase, 
  FileText, 
  MessageSquare, 
  Check, 
  ChevronRight,
  GitFork,
  Link2,
  Globe,
  ArrowRight,
  Share2
} from 'lucide-react';
import { api } from '../services/api';
import { ChatbotModal } from './ChatbotModal';
import confetti from 'canvas-confetti';

type Step = 1 | 2 | 3 | 4 | 5;

interface FormErrors {
    [key: string]: string;
}

export function ApplyPage() {
    const [step, setStep] = useState<Step>(1);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        date_naissance: '',
        family_status: 'Célibataire',
        dependents: '0',
        position: '',
        years_of_experience: '',
        current_salary: '',
        expected_salary: '',
        availability_date: '',
        cv_text: ''
    });

    const [errors, setErrors] = useState<FormErrors>({});
    const [touched, setTouched] = useState<Record<string, boolean>>({});
    const [submitting, setSubmitting] = useState(false);
    const [submittedCandidateId, setSubmittedCandidateId] = useState<string | null>(null);
    const [showChatbot, setShowChatbot] = useState(false);
    const [completed, setCompleted] = useState(false);
    
    const formRef = useRef<HTMLFormElement>(null);

    const steps = [
        { id: 1, label: 'Infos personnelles', icon: <User size={14} /> },
        { id: 2, label: 'Détails professionnels', icon: <Briefcase size={14} /> },
        { id: 3, label: 'Dépôt de CV', icon: <FileText size={14} /> },
        { id: 4, label: 'Présélection', icon: <MessageSquare size={14} /> },
        { id: 5, label: 'Terminé', icon: <Check size={14} /> }
    ];

    const validateField = (name: string, value: string) => {
        let error = '';
        if (name === 'name' && !value.trim()) error = 'Ce champ est obligatoire';
        if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = 'Format email invalide';
        if (name === 'date_naissance' && !value) error = 'Ce champ est obligatoire';
        if (name === 'position' && !value.trim()) error = 'Ce champ est obligatoire';
        if (name === 'cv_text' && value.length < 50) error = 'Veuillez fournir plus de détails dans votre CV (min 50 caractères)';
        if (name === 'years_of_experience' && isNaN(Number(value))) error = 'Veuillez entrer un nombre positif';
        
        setErrors(prev => ({ ...prev, [name]: error }));
        return !error;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (touched[name]) validateField(name, value);
    };

    const handleBlur = (name: string) => {
        setTouched(prev => ({ ...prev, [name]: true }));
        validateField(name, (formData as any)[name]);
    };

    const scrollToError = () => {
        const firstError = document.querySelector('.border-rose-500');
        if (firstError) {
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    };

    const nextStep = () => {
        // Validate current step fields
        const stepFields: Record<number, string[]> = {
            1: ['name', 'email', 'phone', 'date_naissance'],
            2: ['position'],
            3: ['cv_text']
        };

        const currentFields = stepFields[step] || [];
        let hasErrors = false;
        currentFields.forEach(field => {
            if (!validateField(field, (formData as any)[field])) hasErrors = true;
            setTouched(prev => ({ ...prev, [field]: true }));
        });

        if (hasErrors) {
            setTimeout(scrollToError, 100);
            return;
        }

        setStep(prev => prev + 1 as Step);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const prevStep = () => {
        setStep(prev => prev - 1 as Step);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await api.post('/candidates/apply', formData);
            if (res.success) {
                setSubmittedCandidateId(res.candidate.id);
                setStep(4);
                setShowChatbot(true);
            } else if (res.error) {
                setErrors({ global: res.error });
            }
        } catch (err) {
            setErrors({ global: 'Échec de la soumission. Veuillez vérifier votre connexion.' });
        } finally {
            setSubmitting(false);
        }
    };

    const handleChatbotComplete = () => {
        setShowChatbot(false);
        setStep(5);
        setCompleted(true);
        confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#6366F1', '#A855F7', '#F43F5E']
        });
    };

    if (completed) {
        return (
            <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 font-['Outfit']">
                <div className="max-w-2xl w-full bg-slate-900 border border-slate-700 rounded-[2.5rem] p-12 text-center shadow-2xl animate-in zoom-in duration-700">
                    <div className="w-24 h-24 bg-emerald-500/20 rounded-3xl flex items-center justify-center mx-auto mb-8 animate-bounce">
                        <CheckCircle size={48} className="text-emerald-500" />
                    </div>
                    
                    <h1 className="text-4xl font-black text-white mb-2 tracking-tighter uppercase italic">
                        Merci, {formData.name.split(' ')[0]} !
                    </h1>
                    <p className="text-xs font-black text-primary-400 uppercase tracking-[0.3em] mb-6">
                        Référence de candidature : #{submittedCandidateId?.slice(0, 8)}
                    </p>
                    
                    <div className="bg-slate-700 border border-slate-700 rounded-2xl p-6 mb-10 text-left">
                        <p className="text-white text-sm leading-relaxed mb-4">
                            Nous avons bien reçu votre profil et les résultats de la présélection IA. Une confirmation a été envoyée à <span className="text-white font-bold">{formData.email}</span>.
                        </p>
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Délai prévu : 5 jours ouvrables</p>
                    </div>

                    <div className="space-y-4 mb-10">
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-6">Prochaines étapes de votre parcours</h4>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                             {[
                                { l: 'Examen CV', s: 'done' },
                                { l: 'Appel RH', s: 'next' },
                                { l: 'Technique', s: 'wait' },
                                { l: 'Final', s: 'wait' }
                             ].map((st, i) => (
                                 <div key={i} className={`p-4 rounded-xl border ${st.s === 'done' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : st.s === 'next' ? 'bg-primary-500/10 border-primary-500/20 text-primary-400' : 'bg-slate-700 border-slate-700 text-slate-400'}`}>
                                     <p className="text-[10px] font-black uppercase tracking-tighter">{st.l}</p>
                                 </div>
                             ))}
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <button 
                            onClick={() => {
                                const link = window.location.origin + '/apply';
                                navigator.clipboard.writeText(link);
                                alert('Lien copié dans le presse-papier !');
                            }}
                            className="flex items-center justify-center gap-3 px-8 py-4 bg-slate-700 border border-slate-700 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-100 transition-all group"
                        >
                            <Share2 size={16} /> Partager l'opportunité
                        </button>
                        <button 
                            onClick={() => window.location.href = '/'}
                            className="flex items-center justify-center gap-3 px-8 py-4 bg-primary-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-primary-550 transition-all shadow-xl shadow-primary-900/20"
                        >
                            Retour au portail <ArrowRight size={16} />
                        </button>
                    </div>
                </div>
                
                <p className="mt-12 text-[10px] font-black text-slate-700 uppercase tracking-[0.5em]">TalentFlow Intelligence v4.0</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-900 text-white font-['Outfit'] flex flex-col">
            {/* Minimal Header */}
            <header className="px-8 py-6 flex items-center justify-between border-b border-slate-700 bg-black/20 backdrop-blur-md sticky top-0 z-50">
                <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center shadow-lg shadow-primary-600/20">
                        <BrainCircuit size={20} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-black text-white tracking-tighter uppercase leading-none">TalentFlow</h1>
                        <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mt-0.5">Portail Carrières</p>
                    </div>
                </div>
                
                {/* Desktop Progress */}
                <div className="hidden md:flex items-center space-x-8">
                    {steps.map((s, i) => (
                        <div key={s.id} className="flex items-center">
                            <div className={`flex items-center gap-2 transition-all ${step === s.id ? 'text-primary-400' : step > s.id ? 'text-emerald-500' : 'text-slate-400'}`}>
                                <div className={`w-6 h-6 rounded-lg flex items-center justify-center border text-[10px] font-black ${
                                    step === s.id ? 'bg-primary-500/20 border-primary-500/40 text-primary-400' : 
                                    step > s.id ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-500' : 
                                    'bg-slate-700 border-slate-700 text-slate-400'
                                }`}>
                                    {step > s.id ? <Check size={12} /> : s.id}
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-widest">{s.label}</span>
                            </div>
                            {i < steps.length - 1 && <div className="w-8 h-px bg-slate-700 mx-4" />}
                        </div>
                    ))}
                </div>

                <div className="text-right">
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Candidature locale</p>
                    <p className="text-[10px] font-bold text-white">Casablanca, Maroc</p>
                </div>
            </header>

            <div className="flex-1 flex flex-col items-center py-12 md:py-20 px-6">
                {/* Mobile Progress Bar */}
                <div className="md:hidden w-full max-w-md mb-12">
                    <div className="flex justify-between items-center mb-4 px-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-primary-400">Étape {step}: {steps.find(s => s.id === step)?.label}</span>
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Progression : {Math.round((step/5)*100)}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-700 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-primary-600 transition-all duration-500 ease-out"
                            style={{ width: `${(step/5)*100}%` }}
                        />
                    </div>
                </div>

                <div className="w-full max-w-2xl relative">
                    <form 
                        ref={formRef}
                        onSubmit={handleSubmit} 
                        className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700"
                    >
                        {/* Step 1: Personal */}
                        {step === 1 && (
                            <div className="space-y-8 transition-all">
                                <div className="mb-10">
                                    <h2 className="text-4xl font-black text-white tracking-tighter italic uppercase mb-2">Créez votre identité</h2>
                                    <p className="text-slate-500 text-sm font-medium tracking-tight">Dites-nous qui vous êtes et comment vous joindre.</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <FormGroup label="Nom complet" name="name" error={errors.name} touched={touched.name}>
                                        <input 
                                            name="name" required value={formData.name} onChange={handleChange} onBlur={() => handleBlur('name')}
                                            placeholder="Ex: Jean Dupont" 
                                            className={`w-full bg-slate-700 border ${errors.name && touched.name ? 'border-rose-500/50' : 'border-slate-700'} rounded-2xl p-5 focus:outline-none focus:border-primary-500 transition-all font-medium text-sm text-white`}
                                        />
                                    </FormGroup>
                                    <FormGroup label="Adresse Email" name="email" error={errors.email} touched={touched.email}>
                                        <input 
                                            name="email" type="email" required value={formData.email} onChange={handleChange} onBlur={() => handleBlur('email')}
                                            placeholder="jean@exemple.com" 
                                            className={`w-full bg-slate-700 border ${errors.email && touched.email ? 'border-rose-500/50' : 'border-slate-700'} rounded-2xl p-5 focus:outline-none focus:border-primary-500 transition-all font-medium text-sm text-white`}
                                        />
                                    </FormGroup>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <FormGroup label="Téléphone" name="phone">
                                        <input 
                                            name="phone" value={formData.phone} onChange={handleChange}
                                            placeholder="+212 6..." 
                                            className="w-full bg-slate-700 border border-slate-700 rounded-2xl p-5 focus:outline-none focus:border-primary-500 transition-all font-medium text-sm text-white"
                                        />
                                    </FormGroup>
                                    <FormGroup label="Date de naissance" name="date_naissance" error={errors.date_naissance} touched={touched.date_naissance}>
                                        <input 
                                            name="date_naissance" type="date" required value={formData.date_naissance} onChange={handleChange} onBlur={() => handleBlur('date_naissance')}
                                            className={`w-full bg-slate-700 border ${errors.date_naissance && touched.date_naissance ? 'border-rose-500/50' : 'border-slate-700'} rounded-2xl p-5 focus:outline-none focus:border-primary-500 transition-all font-medium text-sm text-white`}
                                        />
                                    </FormGroup>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <FormGroup label="Situation Familiale" name="family_status">
                                        <select 
                                            name="family_status" value={formData.family_status} onChange={handleChange}
                                            className="w-full bg-slate-700 border border-slate-700 rounded-2xl p-5 focus:outline-none focus:border-primary-500 transition-all font-medium text-sm text-slate-400"
                                        >
                                            <option value="Célibataire">Célibataire</option>
                                            <option value="Marié(e)">Marié(e)</option>
                                            <option value="Divorcé(e)">Divorcé(e)</option>
                                            <option value="Veuf(ve)">Veuf(ve)</option>
                                        </select>
                                    </FormGroup>
                                </div>

                                <FormGroup label="Personnes à charge" name="dependents">
                                    <input 
                                        name="dependents" type="number" min="0" value={formData.dependents} onChange={handleChange}
                                        className="w-full bg-slate-700 border border-slate-700 rounded-2xl p-5 focus:outline-none focus:border-primary-500 transition-all font-medium text-sm text-white"
                                    />
                                </FormGroup>
                            </div>
                        )}

                        {/* Step 2: Professional */}
                        {step === 2 && (
                            <div className="space-y-8 animate-in slide-in-from-right-10 duration-500">
                                <div className="mb-10">
                                    <h2 className="text-4xl font-black text-white tracking-tighter italic uppercase mb-2">Parcours professionnel</h2>
                                    <p className="text-slate-500 text-sm font-medium tracking-tight">Votre expertise et vos attentes professionnelles.</p>
                                </div>

                                <FormGroup label="Poste visé" name="position" error={errors.position} touched={touched.position}>
                                    <input 
                                        name="position" required value={formData.position} onChange={handleChange} onBlur={() => handleBlur('position')}
                                        placeholder="Ex: Développeur Fullstack Senior" 
                                        className={`w-full bg-slate-700 border ${errors.position && touched.position ? 'border-rose-500/50' : 'border-slate-700'} rounded-2xl p-5 focus:outline-none focus:border-primary-500 transition-all font-medium text-sm text-white`}
                                    />
                                </FormGroup>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <FormGroup label="Années d'expérience" name="years_of_experience">
                                        <input 
                                            name="years_of_experience" type="number" value={formData.years_of_experience} onChange={handleChange}
                                            placeholder="Ex: 5" 
                                            className="w-full bg-slate-700 border border-slate-700 rounded-2xl p-5 focus:outline-none focus:border-primary-500 transition-all font-medium text-sm text-white"
                                        />
                                    </FormGroup>
                                    <FormGroup label="Date de disponibilité" name="availability_date">
                                        <input 
                                            name="availability_date" type="date" value={formData.availability_date} onChange={handleChange}
                                            className="w-full bg-slate-700 border border-slate-700 rounded-2xl p-5 focus:outline-none focus:border-primary-500 transition-all font-medium text-sm text-white"
                                        />
                                    </FormGroup>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <FormGroup label="Salaire actuel (Mensuel MAD)" name="current_salary">
                                        <input 
                                            name="current_salary" type="number" value={formData.current_salary} onChange={handleChange}
                                            placeholder="Ex: 15000" 
                                            className="w-full bg-slate-700 border border-slate-700 rounded-2xl p-5 focus:outline-none focus:border-primary-500 transition-all font-medium text-sm text-white"
                                        />
                                    </FormGroup>
                                    <FormGroup label="Salaire souhaité (Mensuel MAD)" name="expected_salary">
                                        <input 
                                            name="expected_salary" type="number" value={formData.expected_salary} onChange={handleChange}
                                            placeholder="Ex: 25000" 
                                            className="w-full bg-slate-700 border border-slate-700 rounded-2xl p-5 focus:outline-none focus:border-primary-500 transition-all font-medium text-sm text-white"
                                        />
                                    </FormGroup>
                                </div>
                            </div>
                        )}

                        {/* Step 3: CV */}
                        {step === 3 && (
                            <div className="space-y-8 animate-in slide-in-from-right-10 duration-500">
                                <div className="mb-10">
                                    <h2 className="text-4xl font-black text-white tracking-tighter italic uppercase mb-2">Atouts majeurs</h2>
                                    <p className="text-slate-500 text-sm font-medium tracking-tight">Collez le contenu de votre CV pour une analyse IA instantanée.</p>
                                </div>

                                <FormGroup label="Texte du CV / Résumé d'expérience" name="cv_text" error={errors.cv_text} touched={touched.cv_text}>
                                    <textarea 
                                        name="cv_text" required value={formData.cv_text} onChange={handleChange} onBlur={() => handleBlur('cv_text')}
                                        placeholder="Mettez en avant vos compétences, projets et réalisations..." 
                                        rows={12}
                                        className={`w-full bg-slate-700 border ${errors.cv_text && touched.cv_text ? 'border-rose-500/50' : 'border-slate-700'} rounded-3xl p-6 focus:outline-none focus:border-primary-500 transition-all font-medium text-sm text-white resize-none`}
                                    />
                                </FormGroup>
                                
                                {errors.global && (
                                    <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-sm rounded-2xl flex items-center gap-3">
                                        <ShieldAlert size={18} /> {errors.global}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Navigation Buttons */}
                        <div className="pt-8 flex flex-col sm:flex-row gap-4">
                            {step > 1 && (
                                <button 
                                    type="button" 
                                    onClick={prevStep}
                                    className="flex-1 px-8 py-5 bg-slate-700 border border-slate-700 text-slate-400 hover:text-primary-400 hover:bg-slate-100 active:scale-[0.98] transition-all rounded-2xl font-black uppercase tracking-widest text-xs"
                                >
                                    Étape précédente
                                </button>
                            )}
                            
                            {step < 3 ? (
                                <button 
                                    type="button" 
                                    onClick={nextStep}
                                    className="flex-1 px-8 py-5 bg-primary-600 hover:bg-primary-550 text-white rounded-2xl font-black uppercase tracking-widest text-xs active:scale-[0.98] transition-all shadow-xl shadow-primary-900/20 flex items-center justify-center gap-2"
                                >
                                    Suivant <ChevronRight size={16} />
                                </button>
                            ) : (
                                <button 
                                    type="submit"
                                    disabled={submitting}
                                    className="flex-1 px-8 py-5 bg-emerald-600 hover:bg-emerald-550 text-white rounded-2xl font-black uppercase tracking-widest text-xs active:scale-[0.98] transition-all shadow-xl shadow-emerald-900/20 flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {submitting ? <Loader2 size={18} className="animate-spin" /> : 'Soumettre ma candidature'} <Send size={16} />
                                </button>
                            )}
                        </div>
                    </form>
                </div>
            </div>

            {/* Simple Footer */}
            <footer className="mt-20 py-12 px-8 border-t border-slate-700 bg-black/40">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
                    <div className="flex items-center gap-6">
                        <div className="flex items-center space-x-2">
                             <BrainCircuit size={16} className="text-primary-500" />
                             <span className="text-[10px] font-black uppercase text-white tracking-widest">TalentFlow Intelligence</span>
                        </div>
                        <div className="h-4 w-px bg-slate-700" />
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">© 2026 NexoGen Systems</p>
                    </div>
                    <div className="flex items-center gap-8">
                        <a href="#" className="text-[10px] font-black text-slate-500 hover:text-primary-400 uppercase tracking-wider transition-colors">Politique de confidentialité</a>
                        <a href="#" className="text-[10px] font-black text-slate-500 hover:text-primary-400 uppercase tracking-wider transition-colors">Contacter le support</a>
                        <div className="flex items-center gap-4">
                            <GitFork size={16} className="text-slate-400 hover:text-white cursor-pointer transition-colors" />
                            <Link2 size={16} className="text-slate-400 hover:text-white cursor-pointer transition-colors" />
                            <Globe size={16} className="text-slate-400 hover:text-white cursor-pointer transition-colors" />
                        </div>
                    </div>
                </div>
            </footer>

            {/* Chatbot Modal when application submitted */}
            {showChatbot && submittedCandidateId && (
                <div className="animate-in fade-in duration-1000">
                    <ChatbotModal 
                        candidateId={submittedCandidateId} 
                        candidateName={formData.name}
                        onComplete={handleChatbotComplete}
                        isPublic={true}
                    />
                </div>
            )}
        </div>
    );
}

function FormGroup({ label, children, error, touched }: any) {
    return (
        <div className="space-y-2 group">
            <label className={`text-[10px] font-black uppercase tracking-[0.2em] ml-1 transition-colors ${
                error && touched ? 'text-rose-500' : 'text-slate-500 group-focus-within:text-primary-500'
            }`}>
                {label}
            </label>
            {children}
            {error && touched && (
                <p className="text-[10px] font-bold text-rose-500 ml-1 animate-in slide-in-from-top-1">
                    {error}
                </p>
            )}
        </div>
    );
}

const ShieldAlert = ({ size, className }: { size?: number, className?: string }) => (
    <svg 
      width={size || 24} 
      height={size || 24} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
);
