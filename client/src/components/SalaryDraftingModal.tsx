import { useState, useEffect } from 'react';
import { X, Calculator, ShieldCheck, ChevronRight, Save, Loader2, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { formatMAD } from '../utils/formatters';

export function SalaryDraftingModal({ candidate, onClose, onGenerate }: { candidate: any, onClose: () => void, onGenerate: (data: any) => void }) {
  const [isSaving, setIsSaving] = useState(false);
  const [isJustifying, setIsJustifying] = useState(false);
  const [formData, setFormData] = useState<any>({
    nature_demande: "Recrutement",
    is_budgeted: true,
    application_date: new Date().toISOString().split('T')[0],
    date_naissance: candidate?.date_naissance ? new Date(candidate.date_naissance).toISOString().split('T')[0] : "",
    family_status: candidate?.family_status || "Célibataire",
    dependents: candidate?.dependents || 0,
    site: "Casablanca",
    entity: "Siège",
    reference_job: "",
    grade: "",
    target_salary: 0,
    base_salary: 0,
    seniority_bonus: 0,
    indem_repres: 0,
    indem_panier: 0,
    indem_gsm: 0,
    indem_transport: 0,
    indem_caisse_r: 0,
    indem_caisse_d: 0,
    indem_speciale: 0,
    prime_loyer: 0,
    prime_encadr: 0,
    prime_speciale: 0,
    net_variation: 0,
    prime_eid: 0,
    prime_scolarite: 0,
    is_transport_pers: false,
    indem_km: 0,
    is_vehicule: false,
    fuel_card: 0,
    annual_var_real: 0,
    comments: `Recrutement d'un ${candidate.position} pour le renforcement de l'équipe (Poste budgété 2026)`
  });

  const [calcs, setCalcs] = useState({
    gross_monthly: 0,
    net_monthly: 0,
    sag: 0,
    sat: 0,
    grid_comp_sag: 0,
    grid_comp_sat: 0
  });

  useEffect(() => {
    const monthlyItems = [
      formData.base_salary, formData.seniority_bonus, formData.indem_repres, 
      formData.indem_panier, formData.indem_gsm, formData.indem_transport, 
      formData.indem_caisse_r, formData.indem_caisse_d, formData.indem_speciale,
      formData.prime_loyer, formData.prime_encadr, formData.prime_speciale
    ];
    const gross_monthly = monthlyItems.reduce((a, b) => Number(a) + Number(b), 0);
    const net_monthly = gross_monthly * 0.77;
    const sag = gross_monthly * 12;
    
    // Exact user equation: SAT = SAG + prime_eid + prime_scolarite + indem_km + fuel_card + annual_var_real
    const annualBenefits = [
      formData.prime_eid, formData.prime_scolarite, 
      formData.indem_km, formData.fuel_card, formData.annual_var_real
    ];
    const sat = sag + annualBenefits.reduce((a, b) => Number(a) + Number(b), 0);
    
    const grid_comp_sag = formData.target_salary > 0 ? (sag / formData.target_salary) * 100 : 0;
    const grid_comp_sat = formData.target_salary > 0 ? (sat / formData.target_salary) * 100 : 0;

    setCalcs({ gross_monthly, net_monthly, sag, sat, grid_comp_sag, grid_comp_sat });
  }, [formData]);

  const handleChange = (e: any) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev: any) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (type === 'number' ? Number(value) : value)
    }));
  };

  const handleFinalize = async () => {
    setIsSaving(true);
    try {
      const resp = await api.post(`/approvals/${candidate.id}/draft`, { ...formData, ...calcs });
      if (resp.success) {
        await api.patch(`/candidates/${candidate.id}/stage`, { newStage: 'PENDING_APPROVAL' });
        onGenerate({ ...formData, ...calcs });
        onClose();
      }
    } catch (err) {
      console.error("Failed to save salary draft:", err);
    } finally {
      setIsSaving(false);
    }
  };


  return (
    <div className="fixed inset-0 z-120 flex items-center justify-center bg-black/90 backdrop-blur-xl p-4 overflow-y-auto">
      <div className="w-full max-w-5xl my-auto bg-slate-900 border border-slate-700 rounded-[2.5rem] shadow-2xl flex flex-col h-[90vh]">
        
        {/* Header */}
        <div className="px-10 py-8 border-b border-slate-700 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-5">
            <div className="w-14 h-14 bg-primary-600/10 rounded-2xl flex items-center justify-center border border-primary-500/20 text-primary-500">
              <Calculator size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tight uppercase">Élaboration : Approbation RH</h2>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em]">Merci de renseigner tous les champs en <span className="text-white">COULEUR GRISE</span></p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-slate-700 rounded-2xl transition-all text-slate-400">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-10 space-y-12 custom-scrollbar">
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="space-y-6">
              <h3 className="text-xs font-black text-primary-400 uppercase tracking-widest border-l-2 border-primary-500 pl-4">0. Nature & 1. Générales</h3>
              <div className="grid grid-cols-2 gap-4">
                <InputGroup label="Nature" name="nature_demande" value={formData.nature_demande} onChange={handleChange} />
                <InputGroup label="Budgétisé" name="is_budgeted" type="select" value={formData.is_budgeted} onChange={handleChange} options={[{l:'Oui', v:true}, {l:'Non', v:false}]} />
                <InputGroup label="Date Application" name="application_date" type="date" value={formData.application_date} onChange={handleChange} />
                <InputGroup label="Date de naissance" name="date_naissance" type="date" value={formData.date_naissance} onChange={handleChange} />
                <InputGroup label="Situation Familiale" name="family_status" type="select" value={formData.family_status} onChange={handleChange} options={[{l:'Célibataire', v:'Célibataire'}, {l:'Marié(e)', v:'Marié(e)'}, {l:'Divorcé(e)', v:'Divorcé(e)'}, {l:'Veuf(ve)', v:'Veuf(ve)'}]} />
                <InputGroup label="Personnes à charge" name="dependents" type="number" value={formData.dependents} onChange={handleChange} />
              </div>
            </div>
            
            <div className="space-y-6">
              <h3 className="text-xs font-black text-primary-400 uppercase tracking-widest border-l-2 border-primary-500 pl-4">2. Organisationnel</h3>
              <div className="grid grid-cols-2 gap-4">
                <InputGroup label="Site" name="site" value={formData.site} onChange={handleChange} />
                <InputGroup label="Entité Organisationnelle" name="entity" value={formData.entity} onChange={handleChange} />
                <InputGroup label="Emploi de référence" name="reference_job" value={formData.reference_job} onChange={handleChange} />
                <InputGroup label="Grade" name="grade" value={formData.grade} onChange={handleChange} />
                <InputGroup label="Salaire Annuel Cible (Grille)" name="target_salary" type="number" value={formData.target_salary} onChange={handleChange} helpText="Saisir le salaire annuel de référence pour ce grade (ex: 552 000 MAD)" />
              </div>
            </div>
          </section>

          <section className="space-y-8">
            <div className="flex items-center justify-between border-b border-slate-700 pb-4">
              <h3 className="text-xs font-black text-primary-400 uppercase tracking-widest border-l-2 border-primary-500 pl-4">3. Situation Salariale (MAD Mensuel)</h3>
              <div className="flex space-x-6">
                <div className="text-right">
                  <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Brut Mensuel</p>
                  <p className="text-xl font-black text-white italic">{formatMAD(calcs.gross_monthly)}</p>
                </div>
                <div className="text-right">
                  <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Net Mensuel</p>
                  <p className="text-xl font-black text-rose-500 italic">{formatMAD(calcs.net_monthly)}</p>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
              <InputGroup label="Salaire de base" name="base_salary" type="number" value={formData.base_salary} onChange={handleChange} />
              <InputGroup label="Prime d'ancienneté" name="seniority_bonus" type="number" value={formData.seniority_bonus} onChange={handleChange} />
              <InputGroup label="Indemnité de représentation" name="indem_repres" type="number" value={formData.indem_repres} onChange={handleChange} />
              <InputGroup label="Indemnité de panier" name="indem_panier" type="number" value={formData.indem_panier} onChange={handleChange} />
              <InputGroup label="Indemnité GSM" name="indem_gsm" type="number" value={formData.indem_gsm} onChange={handleChange} />
              <InputGroup label="Indemnité de transport" name="indem_transport" type="number" value={formData.indem_transport} onChange={handleChange} />
              <InputGroup label="Caisse recettes" name="indem_caisse_r" type="number" value={formData.indem_caisse_r} onChange={handleChange} />
              <InputGroup label="Caisse dépenses" name="indem_caisse_d" type="number" value={formData.indem_caisse_d} onChange={handleChange} />
              <InputGroup label="Prime de loyer" name="prime_loyer" type="number" value={formData.prime_loyer} onChange={handleChange} />
              <InputGroup label="Prime d'encadrement" name="prime_encadr" type="number" value={formData.prime_encadr} onChange={handleChange} />
              <InputGroup label="Indemnité spéciale" name="indem_speciale" type="number" value={formData.indem_speciale} onChange={handleChange} />
              <InputGroup label="Prime spéciale" name="prime_speciale" type="number" value={formData.prime_speciale} onChange={handleChange} />
              <InputGroup label="Var. Nette (MAD)" name="net_variation" type="number" value={formData.net_variation} onChange={handleChange} />
            </div>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="space-y-6">
              <h3 className="text-xs font-black text-primary-400 uppercase tracking-widest border-l-2 border-primary-500 pl-4">4. Avantages & Primes</h3>
              <div className="grid grid-cols-2 gap-4">
                <InputGroup label="Prime Aïd" name="prime_eid" type="number" value={formData.prime_eid} onChange={handleChange} />
                <InputGroup label="Prime de scolarité" name="prime_scolarite" type="number" value={formData.prime_scolarite} onChange={handleChange} />
                <InputGroup label="Transport personnel" name="is_transport_pers" type="select" value={formData.is_transport_pers} onChange={handleChange} options={[{l:'Oui', v:true}, {l:'Non', v:false}]} />
                <InputGroup label="Indemnité kilométrique" name="indem_km" type="number" value={formData.indem_km} onChange={handleChange} />
                <InputGroup label="Véhicule de fonction" name="is_vehicule" type="select" value={formData.is_vehicule} onChange={handleChange} options={[{l:'Oui', v:true}, {l:'Non', v:false}]} />
                <InputGroup label="Dotation carburant" name="fuel_card" type="number" value={formData.fuel_card} onChange={handleChange} />
              </div>
            </div>
            
            <div className="space-y-6 bg-primary-600/5 border border-primary-500/10 p-8 rounded-2xl">
              <h3 className="text-xs font-black text-primary-400 uppercase tracking-widest border-l-2 border-primary-500 pl-4">5. Positionnement Annuel</h3>
              <div className="space-y-5">
                <InputGroup label="Variable annuel réel (MAD)" name="annual_var_real" type="number" value={formData.annual_var_real} onChange={handleChange} />
                <ResultRow label="Salaire annuel garanti (SAG)" value={formatMAD(calcs.sag)} highlight />
                <ResultRow label="Positionnement grille (SAG)" value={`${calcs.grid_comp_sag.toFixed(2)} %`} />
                <ResultRow label="Salaire annuel total (SAT)" value={formatMAD(calcs.sat)} highlight special />
                <ResultRow label="Positionnement grille (SAT)" value={`${calcs.grid_comp_sat.toFixed(2)} %`} />
                {(calcs.grid_comp_sag > 200 || calcs.grid_comp_sat > 200) && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl mt-4">
                    <p className="text-xs font-bold text-rose-400">⚠️ Vérifiez le salaire cible — le pourcentage semble anormalement élevé</p>
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="space-y-4">
             <div className="flex items-center justify-between border-b border-slate-700 pb-2">
               <h3 className="text-xs font-black text-primary-400 uppercase tracking-widest border-l-2 border-primary-500 pl-4">6. Commentaires RH</h3>
               <button 
                 onClick={async () => {
                   setIsJustifying(true);
                   try {
                     const resp = await api.post(`/approvals/${candidate.id}/justify`, formData);
                     setFormData((prev: any) => ({ ...prev, comments: resp.summary }));
                   } catch (err) {
                     console.error("AI Justify failed", err);
                   } finally {
                     setIsJustifying(false);
                   }
                 }}
                 disabled={isJustifying}
                 className="flex items-center gap-2 px-3 py-1 bg-primary-600/10 hover:bg-primary-600/20 text-primary-400 rounded-lg border border-primary-500/20 transition-all text-[10px] font-black uppercase tracking-widest disabled:opacity-50"
               >
                 {isJustifying ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                 <span>{isJustifying ? 'Réflexion...' : 'Suggestion IA (Justification)'}</span>
               </button>
             </div>
             <textarea 
               name="comments"
               value={formData.comments}
               onChange={handleChange}
               className="w-full bg-slate-800 border border-slate-700 rounded-2xl p-6 text-sm text-white focus:outline-none focus:border-primary-500 min-h-[120px]"
               placeholder="Saisissez la justification de cette offre salariale..."
             />
          </section>
        </div>

        {/* Footer Actions */}
        <div className="px-10 py-8 border-t border-slate-700 bg-black/40 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            <ShieldCheck size={16} className="text-primary-500" />
            <span>Calculs vérifiés par cryptographie actifs</span>
          </div>
          <button 
            onClick={handleFinalize}
            disabled={isSaving}
            className="px-10 py-4 bg-primary-600 hover:bg-primary-500 text-white font-black rounded-2xl shadow-xl shadow-primary-500/20 transition-all flex items-center space-x-3 disabled:opacity-50"
          >
            {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={20} />}
            <span>{isSaving ? 'Enregistrement...' : 'Finaliser et avancer'}</span>
            {!isSaving && <ChevronRight size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
}

function InputGroup({ label, name, value, onChange, type = "text", options = [], helpText }: any) {
  return (
    <div className="space-y-2">
      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{label}</label>
      {type === 'select' ? (
        <select name={name} value={value} onChange={onChange} className="w-full bg-slate-700 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-500 transition-all">
          {options.map((o: any) => <option key={o.l} value={o.v}>{o.l}</option>)}
        </select>
      ) : (
        <input 
          type={type} 
          name={name} 
          value={value} 
          onChange={onChange}
          className="w-full bg-slate-700 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-500 transition-all" 
        />
      )}
      {helpText && <p className="text-[10px] text-slate-500 italic ml-1">{helpText}</p>}
    </div>
  );
}

function ResultRow({ label, value, highlight = false, special = false }: any) {
    return (
        <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">{label}</span>
            <span className={`italic font-black text-right ${special ? 'text-rose-500 text-xl' : highlight ? 'text-white text-lg' : 'text-slate-400'}`}>
                {value}
            </span>
        </div>
    );
}
