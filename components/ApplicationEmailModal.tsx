
import React, { useState } from 'react';
import { ResumeData } from '../types';
import { generateApplicationEmail } from '../services/geminiService';
import { X, Send, Copy, Sparkles, Check, Info } from 'lucide-react';

interface Props {
  resume: ResumeData;
  onClose: () => void;
}

const ApplicationEmailModal: React.FC<Props> = ({ resume, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'form' | 'result'>('form');
  const [formData, setFormData] = useState({
    company: '',
    recipient: '',
    role: ''
  });
  const [emailBody, setEmailBody] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!formData.company || !formData.role) return;
    setLoading(true);
    const text = await generateApplicationEmail(resume, formData);
    setEmailBody(text);
    setLoading(false);
    setStep('result');
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(emailBody);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenMail = () => {
    const subject = encodeURIComponent(`Candidatura: ${formData.role} - ${resume.fullName}`);
    const body = encodeURIComponent(emailBody);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  return (
    <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-xl z-[200] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl relative overflow-hidden flex flex-col border border-white/20">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-900 transition-colors bg-slate-50 rounded-full"
        >
          <X size={20} />
        </button>

        <div className="p-8 sm:p-12 overflow-y-auto max-h-[90vh]">
          {step === 'form' ? (
            <div className="animate-in slide-in-from-bottom-4 duration-500">
              <div className="w-16 h-16 bg-indigo-600 text-white rounded-3xl flex items-center justify-center mb-6 shadow-xl shadow-indigo-200">
                <Send size={28} />
              </div>
              <h2 className="text-3xl font-black text-slate-900 mb-2 uppercase tracking-tighter italic">Preparar Candidatura</h2>
              <p className="text-slate-500 mb-8 font-medium italic">Insira os detalhes da vaga para que a IA crie o e-mail perfeito.</p>

              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Empresa</label>
                  <input 
                    className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-indigo-500 transition-all outline-none font-bold"
                    placeholder="Ex: Google, Nubank, Padaria do Bairro..."
                    value={formData.company}
                    onChange={(e) => setFormData({...formData, company: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Recrutador (Opcional)</label>
                    <input 
                      className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-indigo-500 transition-all outline-none font-bold"
                      placeholder="Ex: Maria Souza"
                      value={formData.recipient}
                      onChange={(e) => setFormData({...formData, recipient: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Cargo Desejado</label>
                    <input 
                      className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-indigo-500 transition-all outline-none font-bold"
                      placeholder="Ex: Auxiliar Administrativo"
                      value={formData.role}
                      onChange={(e) => setFormData({...formData, role: e.target.value})}
                    />
                  </div>
                </div>

                <div className="pt-6">
                  <button 
                    onClick={handleGenerate}
                    disabled={loading || !formData.company || !formData.role}
                    className="w-full py-5 bg-slate-900 hover:bg-indigo-600 text-white rounded-3xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 transition-all shadow-xl active:scale-95 disabled:opacity-50"
                  >
                    {loading ? (
                      <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                    ) : (
                      <><Sparkles size={18} /> Criar Mensagem Estratégica</>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="animate-in slide-in-from-bottom-4 duration-500">
              <div className="flex justify-between items-end mb-6">
                <div>
                  <h2 className="text-3xl font-black text-slate-900 mb-1 uppercase tracking-tighter italic">Mensagem Pronta</h2>
                  <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">IA gerou uma apresentação personalizada</p>
                </div>
                <button onClick={() => setStep('form')} className="text-[10px] font-black text-slate-400 hover:text-slate-900 uppercase tracking-widest bg-slate-50 px-3 py-1.5 rounded-lg transition">Editar Dados</button>
              </div>

              <div className="bg-slate-50 p-6 rounded-[32px] border-2 border-slate-100 mb-8 relative">
                <div className="whitespace-pre-line text-sm text-slate-700 leading-relaxed font-medium">
                  {emailBody}
                </div>
                <div className="mt-6 p-4 bg-white rounded-2xl border border-slate-100 flex items-start gap-3">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                    <Info size={16} />
                  </div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight leading-normal">
                    Lembre-se de baixar o PDF do seu currículo e anexar manualmente ao e-mail antes de enviar.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button 
                  onClick={handleCopy}
                  className="flex items-center justify-center gap-3 py-5 bg-white border-2 border-slate-200 text-slate-900 rounded-3xl font-black uppercase tracking-widest text-xs hover:bg-slate-50 transition active:scale-95"
                >
                  {copied ? <><Check size={18} className="text-emerald-500" /> Copiado!</> : <><Copy size={18} /> Copiar Texto</>}
                </button>
                <button 
                  onClick={handleOpenMail}
                  className="flex items-center justify-center gap-3 py-5 bg-indigo-600 text-white rounded-3xl font-black uppercase tracking-widest text-xs hover:bg-indigo-700 transition shadow-xl shadow-indigo-100 active:scale-95"
                >
                  <Send size={18} /> Abrir no E-mail
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplicationEmailModal;
