import { BrainCircuit, Zap, Heart, ArrowRight, Cpu } from 'lucide-react';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white font-['Outfit'] selection:bg-primary-500/30">
      
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0c]/80 backdrop-blur-xl border-b border-slate-700 py-4 px-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-linear-to-br from-primary-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-primary-500/20 group-hover:scale-110 transition-transform">
              <BrainCircuit className="text-white w-6 h-6" />
            </div>
            <span className="text-2xl font-black tracking-tighter uppercase italic">TalentFlow</span>
          </div>
          
          <div className="flex items-center gap-8">
            <button 
              onClick={() => window.location.href = '/login'}
              className="text-sm font-black uppercase tracking-widest text-slate-400 hover:text-white transition-colors"
            >
              Connexion staff
            </button>
            <button 
              onClick={() => window.location.href = '/apply'}
              className="bg-primary-600 hover:bg-primary-550 text-white px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest shadow-xl shadow-primary-900/20 transition-all active:scale-[0.98]"
            >
              Postuler maintenant
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-20 px-8 overflow-hidden">
        {/* Abstract Background Blobs */}
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary-600/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-0 -right-20 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[150px]" />
        
        <div className="max-w-7xl mx-auto relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-700 border border-slate-700 mb-8 animate-in fade-in slide-in-from-top-4 duration-1000">
             <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
             <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Nous recrutons : Ingénieurs Senior & Leads Produit</span>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter bg-clip-text text-transparent bg-linear-to-b from-white via-white to-white/40 leading-[1.1] mb-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            Rejoignez le futur <br /> de <span className="italic text-primary-500">l'innovation.</span>
          </h1>
          
          <p className="max-w-2xl mx-auto text-slate-400 text-lg md:text-xl font-medium leading-relaxed mb-12 animate-in fade-in duration-1000 delay-300">
            Nous construisons un moteur de décision intelligent pour les talents. Aidez-nous à redéfinir le monde du travail avec l'IA et l'automatisation.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center animate-in fade-in duration-1000 delay-500">
            <button 
              onClick={() => window.location.href = '/apply'}
              className="px-10 py-5 bg-primary-600 hover:bg-primary-550 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-sm shadow-2xl shadow-primary-900/40 transition-all hover:-translate-y-1 flex items-center gap-3"
            >
              Postuler maintenant <ArrowRight size={18} />
            </button>
            <button 
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-10 py-5 bg-slate-700 border border-slate-700 text-white hover:bg-slate-700 rounded-2xl font-black uppercase tracking-[0.2em] text-sm transition-all"
            >
              En savoir plus
            </button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-32 px-8 bg-black/40">
        <div className="max-w-7xl mx-auto">
          <div className="mb-20 text-center">
            <h2 className="text-[10px] font-black text-primary-500 uppercase tracking-[0.5em] mb-4">Pourquoi TalentFlow ?</h2>
            <h3 className="text-4xl font-black tracking-tighter uppercase italic">Conçu pour l'excellence.</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Cpu className="text-primary-400" />}
              title="Présélection par IA"
              desc="Votre CV est analysé instantanément par notre cluster Mistral-Medium pour un matching précis."
            />
            <FeatureCard 
              icon={<Zap className="text-orange-400" />}
              title="Processus rapide"
              desc="Nos flux automatisés vous font passer de la candidature à la décision en quelques jours, pas en semaines."
            />
            <FeatureCard 
              icon={<Heart className="text-rose-400" />}
              title="Avantages attractifs"
              desc="Salaire compétitif (MAD), couverture CIMR complète, indemnité de transport et stack moderne."
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 px-8 border-t border-slate-700">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <BrainCircuit className="text-primary-500 w-6 h-6" />
              <span className="text-xl font-black tracking-tighter uppercase italic">TalentFlow</span>
            </div>
            <p className="text-slate-500 text-sm max-w-xs leading-relaxed font-medium">
              La prochaine génération de l'acquisition de talents. Créateur d'expériences de recrutement depuis 2026.
            </p>
          </div>
          
          <div>
            <h4 className="text-[10px] font-black text-white uppercase tracking-widest mb-6">Nous rejoindre</h4>
            <ul className="space-y-4">
              <li><a href="/apply" className="text-slate-500 hover:text-primary-400 text-sm font-bold transition-colors">Postuler maintenant</a></li>
              <li><a href="#" className="text-slate-500 hover:text-primary-400 text-sm font-bold transition-colors">Vérifier mon statut</a></li>
              <li><a href="#" className="text-slate-500 hover:text-primary-400 text-sm font-bold transition-colors">Postes ouverts</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-[10px] font-black text-white uppercase tracking-widest mb-6">Interne</h4>
            <ul className="space-y-4">
              <li><a href="/login" className="text-slate-500 hover:text-primary-400 text-sm font-bold transition-colors">Connexion staff</a></li>
              <li><a href="#" className="text-slate-500 hover:text-primary-400 text-sm font-bold transition-colors">Journal d'audit</a></li>
              <li><a href="#" className="text-slate-500 hover:text-primary-400 text-sm font-bold transition-colors">Santé système</a></li>
            </ul>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto mt-20 pt-8 border-t border-slate-700 text-center">
          <p className="text-[10px] font-black text-slate-700 uppercase tracking-[0.5em]">© 2026 NEXOGEN SYSTEMS • TOUS DROITS RÉSERVÉS</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: any) {
  return (
    <div className="group p-10 bg-slate-700 border border-slate-700 rounded-2xl hover:bg-slate-700 hover:border-slate-700 transition-all hover:-translate-y-2">
      <div className="w-14 h-14 rounded-2xl bg-slate-700 flex items-center justify-center mb-8 border border-slate-700 group-hover:bg-primary-500/10 group-hover:border-primary-500/20 transition-all">
        {icon}
      </div>
      <h4 className="text-xl font-black tracking-tighter mb-4 italic uppercase">{title}</h4>
      <p className="text-slate-500 text-sm leading-relaxed font-medium group-hover:text-slate-400 transition-colors">
        {desc}
      </p>
    </div>
  );
}
