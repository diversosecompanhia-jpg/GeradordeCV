
import React, { useState, useEffect, useRef } from 'react';
import { ResumeData, User, SimulationResult } from './types';
import { INITIAL_RESUME } from './constants';
import ResumeEditor from './components/ResumeEditor';
import ResumePreview from './components/ResumePreview';
import InterviewSimulator from './components/InterviewSimulator';
import ApplicationEmailModal from './components/ApplicationEmailModal';
import { exportToPDF, exportToDOCX } from './services/exportService';
import { 
  FileText, Download, Plus, Trash, LogOut, 
  Home, Printer, PlayCircle, AlertTriangle, Info, ShieldCheck, Copy, Check, Mail
} from 'lucide-react';

const GOOGLE_CLIENT_ID = "315477981022-270fr3ko4k3nm6i4ft6rmqoci4rc40ac.apps.googleusercontent.com";
const LOGO_URL = "https://i.postimg.cc/LYNTkwMt/5057640620784028425.jpg";

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState<boolean>(false);
  const [resumes, setResumes] = useState<ResumeData[]>([]);
  const [simulation, setSimulation] = useState<SimulationResult | null>(null);
  const [activeResumeId, setActiveResumeId] = useState<string | null>(null);
  const [view, setView] = useState<'dashboard' | 'editor' | 'simulator'>('dashboard');
  const [showPrintHint, setShowPrintHint] = useState(false);
  const [showOAuthHelp, setShowOAuthHelp] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const googleBtnRef = useRef<HTMLDivElement>(null);
  const activeResume = resumes.find(r => r.id === activeResumeId);
  const currentOrigin = window.location.origin;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(currentOrigin);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const decodeJwt = (token: string) => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
      return JSON.parse(jsonPayload);
    } catch (e) { return null; }
  };

  const initGoogleButton = () => {
    const g = (window as any).google;
    if (g?.accounts?.id && googleBtnRef.current) {
      g.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response: any) => {
          const profile = decodeJwt(response.credential);
          if (profile) {
            const userData: User = { 
              id: profile.sub, 
              name: profile.name, 
              email: profile.email, 
              picture: profile.picture 
            };
            setUser(userData);
            setIsGuest(false);
            localStorage.setItem('diversos_user', JSON.stringify(userData));
            localStorage.removeItem('diversos_is_guest');
          }
        },
        auto_select: false,
        cancel_on_tap_outside: true
      });
      g.accounts.id.renderButton(googleBtnRef.current, { 
        theme: "outline", 
        size: "large", 
        width: "320",
        text: "signin_with",
        shape: "pill",
        logo_alignment: "left"
      });
    }
  };

  useEffect(() => {
    const savedUser = localStorage.getItem('diversos_user');
    const savedGuest = localStorage.getItem('diversos_is_guest');
    if (savedUser) setUser(JSON.parse(savedUser));
    else if (savedGuest === 'true') setIsGuest(true);

    const checkGsi = setInterval(() => { 
      if ((window as any).google?.accounts?.id) { 
        initGoogleButton();
        clearInterval(checkGsi); 
      } 
    }, 500);
    return () => clearInterval(checkGsi);
  }, []);

  useEffect(() => {
    if (!user && !isGuest && view === 'dashboard') {
      initGoogleButton();
    }
  }, [user, isGuest, view]);

  useEffect(() => {
    const storageKey = user ? `resumes_${user.id}` : (isGuest ? 'resumes_guest' : null);
    const simKey = user ? `simulation_${user.id}` : 'simulation_guest';
    
    if (storageKey) {
      const saved = localStorage.getItem(storageKey);
      if (saved) setResumes(JSON.parse(saved));
    }
    
    const savedSim = localStorage.getItem(simKey);
    if (savedSim) setSimulation(JSON.parse(savedSim));
  }, [user, isGuest]);

  useEffect(() => {
    const storageKey = user ? `resumes_${user.id}` : (isGuest ? 'resumes_guest' : null);
    if (storageKey && (user || isGuest)) {
      localStorage.setItem(storageKey, JSON.stringify(resumes));
    }
  }, [resumes, user, isGuest]);

  const updateActiveResume = (updated: ResumeData) => {
    setResumes(resumes.map(r => r.id === updated.id ? { ...updated, lastModified: Date.now() } : r));
  };

  const handleSimulationFinish = (score: number, total: number) => {
    const result: SimulationResult = {
      lastScore: score,
      totalQuestions: total,
      lastAccess: Date.now()
    };
    setSimulation(result);
    const simKey = user ? `simulation_${user.id}` : 'simulation_guest';
    localStorage.setItem(simKey, JSON.stringify(result));
  };

  const Logo = ({ className = "h-16 w-16" }: { className?: string }) => (
    <div className={`${className} bg-white rounded-full flex items-center justify-center shadow-xl border border-slate-200 relative overflow-hidden group p-0.5 transition-transform hover:scale-105`}>
      <img 
        src={LOGO_URL} 
        alt="Diversos & Cia" 
        className="w-full h-full object-cover rounded-full"
        onError={(e) => {
          (e.target as HTMLImageElement).style.display = 'none';
          (e.target as HTMLImageElement).parentElement!.classList.add('bg-slate-900');
          (e.target as HTMLImageElement).parentElement!.innerHTML = '<span class="text-white font-black text-2xl tracking-tighter">D&C</span>';
        }}
      />
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-slate-900 overflow-x-hidden selection:bg-indigo-100 selection:text-indigo-900">
      {/* HEADER NAV */}
      <nav className="bg-slate-900 text-white p-3 px-6 flex justify-between items-center sticky top-0 z-50 no-print border-b border-white/5 shadow-2xl backdrop-blur-md bg-opacity-95">
        <div className="flex items-center gap-3 cursor-pointer hover:opacity-90 transition group" onClick={() => setView('dashboard')}>
          <Logo className="h-10 w-10" />
          <div className="flex flex-col">
            <span className="font-black text-lg leading-none tracking-tighter uppercase group-hover:text-indigo-400 transition">DIVERSOS</span>
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">& CIA</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {view !== 'dashboard' && (
            <button onClick={() => setView('dashboard')} className="flex items-center gap-2 text-slate-400 hover:text-white transition font-black text-[10px] uppercase tracking-widest bg-white/5 px-4 py-2.5 rounded-xl border border-white/5">
              <Home size={16} /> Painel
            </button>
          )}

          {view === 'editor' && (
            <div className="flex gap-2">
              <button 
                onClick={() => setShowEmailModal(true)} 
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2.5 rounded-xl text-xs font-black shadow-lg uppercase tracking-wider transition active:scale-95 border border-white/10"
              >
                <Mail size={16} /> Candidatura
              </button>
              <button onClick={() => { setShowPrintHint(true); exportToPDF(); }} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5 rounded-xl text-xs font-black shadow-lg uppercase tracking-wider transition active:scale-95">
                <Printer size={16} /> PDF
              </button>
              <button onClick={() => activeResume && exportToDOCX(activeResume)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2.5 rounded-xl text-xs font-black shadow-lg uppercase tracking-wider transition active:scale-95">
                <Download size={16} /> WORD
              </button>
            </div>
          )}
          
          {(user || isGuest) && (
            <div className="flex items-center gap-3 border-l border-white/10 pl-3 ml-2">
              {user?.picture && <img src={user.picture} className="w-8 h-8 rounded-full border border-white/20 shadow-lg" alt="" />}
              <button 
                onClick={() => { if(confirm("Deseja sair da sua conta?")) { setUser(null); setIsGuest(false); setView('dashboard'); localStorage.clear(); window.location.reload(); } }} 
                className="p-2.5 text-slate-400 hover:text-red-400 transition bg-white/5 rounded-full border border-white/5 group"
                title="Sair"
              >
                <LogOut size={18} className="group-hover:-translate-x-0.5 transition-transform" />
              </button>
            </div>
          )}
        </div>
      </nav>

      <main className="flex-1 flex flex-col">
        {view === 'dashboard' ? (
          <div className="max-w-6xl mx-auto p-6 md:p-12 w-full animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row justify-between items-end md:items-center mb-16 gap-6">
              <div>
                <h1 className="text-6xl font-black text-slate-900 tracking-tighter leading-[0.9] italic">
                  {user ? `Oi, ${user.name.split(' ')[0]}!` : (isGuest ? "Olá, Visitante!" : "Bem-vindo")}
                </h1>
                <p className="text-slate-500 mt-4 text-xl font-medium tracking-tight max-w-lg">Crie currículos que chamam a atenção de recrutadores e treine para o sucesso.</p>
              </div>
              {(user || isGuest) && (
                <button 
                  onClick={() => {
                    const newR = { ...INITIAL_RESUME, id: crypto.randomUUID(), title: `Meu Currículo ${resumes.length+1}`, lastModified: Date.now() };
                    setResumes([newR, ...resumes]);
                    setActiveResumeId(newR.id);
                    setView('editor');
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-5 rounded-[32px] font-black text-sm flex items-center gap-3 shadow-2xl shadow-indigo-200 transition-all uppercase tracking-widest active:scale-95 hover:-translate-y-1"
                >
                  <Plus size={20} strokeWidth={3} /> Novo Currículo
                </button>
              )}
            </div>

            {!user && !isGuest ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[60px] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] border border-slate-100 max-w-4xl mx-auto relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 blur-[120px] rounded-full -mr-48 -mt-48"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/5 blur-[120px] rounded-full -ml-48 -mb-48"></div>
                
                <div className="mb-10 relative z-10 flex flex-col items-center">
                  <Logo className="h-44 w-44" />
                  <div className="mt-6 flex flex-col items-center">
                    <span className="font-black text-4xl leading-none tracking-tighter uppercase text-slate-900">DIVERSOS</span>
                    <span className="text-sm font-bold text-indigo-600 uppercase tracking-[0.4em]">& CIA</span>
                  </div>
                </div>
                
                <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight text-center relative z-10 px-6 uppercase italic">Excelência Profissional</h2>
                <p className="text-slate-500 mb-12 text-center max-w-md font-medium relative z-10 leading-relaxed px-6">
                  Pronto para dar o próximo passo na sua carreira? Entre para salvar seus dados ou comece agora mesmo.
                </p>
                
                <div className="flex flex-col items-center gap-6 relative z-10 w-full max-w-sm px-6">
                  <div className="w-full flex flex-col items-center">
                    <div ref={googleBtnRef} className="min-h-[50px] transition-all hover:scale-[1.02]"></div>
                    
                    <button 
                      onClick={() => setShowOAuthHelp(!showOAuthHelp)}
                      className="mt-6 flex items-center gap-1 text-[10px] font-bold text-slate-400 hover:text-indigo-600 transition uppercase tracking-[0.1em]"
                    >
                      <AlertTriangle size={12} className="text-amber-500" /> Problemas com o login do Google?
                    </button>
                    
                    {showOAuthHelp && (
                      <div className="mt-4 p-5 bg-slate-900 border border-white/10 rounded-[32px] text-[11px] text-slate-300 animate-in fade-in slide-in-from-top-4 shadow-2xl">
                        <p className="font-black mb-3 uppercase text-white flex items-center gap-2"><Info size={14}/> Solução do Erro 403:</p>
                        <p className="mb-3 leading-relaxed">Para habilitar o Google, você deve autorizar esta URL no Console do Google Cloud (ID: ...ac):</p>
                        <div className="mb-4 bg-white/5 p-4 rounded-2xl border border-white/10 flex justify-between items-center group">
                          <code className="select-all font-mono font-bold text-indigo-400 break-all text-[12px]">{currentOrigin}</code>
                          <button onClick={copyToClipboard} className="ml-3 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition flex items-center gap-2 font-black uppercase text-[9px]">
                            {copied ? <Check size={14}/> : <Copy size={14} />} {copied ? 'Ok' : 'Copiar'}
                          </button>
                        </div>
                        <p className="leading-relaxed text-slate-400">Adicione em <b>"Origens JavaScript autorizadas"</b> nas configurações OAuth do Google.</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-4 w-full">
                    <div className="h-px bg-slate-100 flex-1"></div>
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest italic">Ou Alternativa</span>
                    <div className="h-px bg-slate-100 flex-1"></div>
                  </div>

                  <button 
                    onClick={() => { setIsGuest(true); localStorage.setItem('diversos_is_guest', 'true'); }} 
                    className="w-full py-5 bg-white hover:bg-slate-50 text-slate-900 text-xs font-black uppercase tracking-widest rounded-3xl transition-all shadow-xl border border-slate-200 active:scale-95 flex items-center justify-center gap-3"
                  >
                    <ShieldCheck size={18} className="text-indigo-600" /> Usar como Visitante
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {/* Simulator Card */}
                <div className="group bg-slate-900 p-8 rounded-[48px] border border-slate-800 shadow-2xl flex flex-col relative overflow-hidden transition-all hover:scale-[1.02] hover:-translate-y-1">
                  <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:opacity-20 transition-opacity">
                    <PlayCircle size={160} className="text-indigo-500" />
                  </div>
                  <div className="bg-indigo-600 p-4 rounded-3xl text-white mb-8 self-start shadow-xl shadow-indigo-900/20">
                    <PlayCircle size={32} />
                  </div>
                  <h3 className="font-black text-2xl text-white mb-2 uppercase tracking-tighter italic">Simulador</h3>
                  <button 
                    onClick={() => setView('simulator')}
                    className="w-full py-5 bg-white hover:bg-indigo-50 text-slate-900 rounded-3xl font-black transition-all shadow-xl mt-12 uppercase tracking-widest text-xs relative z-10 active:scale-95"
                  >
                    Abrir Simulador
                  </button>
                </div>

                {/* Resumes List */}
                {resumes.map(resume => (
                  <div key={resume.id} className="group bg-white p-8 rounded-[48px] border border-slate-200 shadow-sm hover:shadow-2xl transition-all duration-500 relative flex flex-col hover:border-indigo-100 hover:-translate-y-1">
                    <div className="flex justify-between items-start mb-8">
                      <div className="bg-slate-50 p-4 rounded-3xl text-slate-300 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all border border-slate-100">
                        <FileText size={32} />
                      </div>
                      <div className="flex gap-2">
                         <button onClick={() => { const newR = { ...resume, id: crypto.randomUUID(), title: `${resume.title} (Cópia)`, lastModified: Date.now() }; setResumes([newR, ...resumes]); }} title="Duplicar" className="p-3 text-slate-300 hover:text-indigo-600 transition-all opacity-0 group-hover:opacity-100 bg-slate-50 rounded-full hover:bg-indigo-50"><Plus size={18} /></button>
                         <button onClick={() => { if(confirm("Remover este currículo?")) setResumes(resumes.filter(r => r.id !== resume.id)) }} className="p-3 text-slate-300 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100 bg-slate-50 rounded-full hover:bg-red-50"><Trash size={18} /></button>
                      </div>
                    </div>
                    <h3 className="font-black text-2xl text-slate-800 mb-1 truncate uppercase tracking-tighter">{resume.title || "Sem Título"}</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-10">Atualizado: {new Date(resume.lastModified).toLocaleDateString()}</p>
                    <button onClick={() => { setActiveResumeId(resume.id); setView('editor'); }} className="w-full py-5 bg-slate-900 hover:bg-indigo-600 text-white rounded-3xl font-black transition-all uppercase tracking-widest text-xs active:scale-95 shadow-xl shadow-slate-200">Editar Agora</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : view === 'simulator' ? (
          <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col justify-center animate-in fade-in zoom-in duration-500">
             <InterviewSimulator onFinish={handleSimulationFinish} onBack={() => setView('dashboard')} />
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
            <div className="w-full lg:w-[45%] overflow-y-auto p-4 md:p-10 bg-white border-r border-slate-200 no-print scrollbar-hide">
              <div className="max-w-xl mx-auto">
                <div className="mb-10 flex items-center justify-between gap-4">
                  <button onClick={() => setView('dashboard')} className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 transition text-[10px] font-black uppercase tracking-widest"><Home size={16} /> Painel</button>
                  <input className="text-right text-xs font-black text-slate-800 bg-transparent focus:outline-none px-2 py-1 w-2/3 uppercase tracking-tighter border-b-2 border-slate-100 focus:border-indigo-500 transition-all" value={activeResume?.title || ''} onChange={(e) => activeResume && updateActiveResume({ ...activeResume, title: e.target.value })} />
                </div>
                {activeResume && <ResumeEditor data={activeResume} onChange={updateActiveResume} />}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto bg-slate-200/40 p-6 md:p-12 flex justify-center scrollbar-hide items-start">
              <div className="origin-top scale-[0.55] sm:scale-[0.7] md:scale-[0.8] lg:scale-100 transition-all duration-500 shadow-2xl rounded-sm bg-white hover:shadow-indigo-200">
                {activeResume && <ResumePreview data={activeResume} />}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODALS */}
      {showEmailModal && activeResume && (
        <ApplicationEmailModal 
          resume={activeResume} 
          onClose={() => setShowEmailModal(false)} 
        />
      )}

      {showPrintHint && (
        <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-md z-[100] flex items-center justify-center no-print p-6">
          <div className="bg-white p-10 rounded-[48px] max-w-md text-center shadow-2xl animate-in zoom-in duration-300 border border-white/20">
            <div className="w-24 h-24 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner"><Printer size={48} /></div>
            <h3 className="text-3xl font-black text-slate-900 mb-4 uppercase tracking-tighter italic">Gerando seu PDF</h3>
            <p className="text-slate-500 mb-10 leading-relaxed font-medium">A janela de impressão irá abrir. Escolha <span className="font-black text-indigo-600 underline">Salvar como PDF</span> para baixar o arquivo pronto para envio.</p>
            <button onClick={() => setShowPrintHint(false)} className="w-full py-5 bg-slate-900 text-white rounded-[24px] font-black uppercase tracking-widest text-xs hover:bg-slate-800 transition shadow-lg active:scale-95">Entendido!</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
