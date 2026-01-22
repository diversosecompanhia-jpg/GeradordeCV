
import React, { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, Award, ChevronRight, MessageSquare } from 'lucide-react';

const QUESTIONS = [
  {
    question: "Fale um pouco sobre você.",
    options: [
      { text: "Falar sobre hobbies e vida pessoal detalhadamente.", correct: false, feedback: "Em entrevistas, o foco deve ser sua trajetória profissional e acadêmica relevante para a vaga." },
      { text: "Focar em conquistas profissionais, formação e objetivos de carreira.", correct: true, feedback: "Excelente! Comece com um resumo da sua carreira, destaque habilidades e o que você busca agora." },
      { text: "Dizer apenas que está precisando muito do emprego.", correct: false, feedback: "Isso demonstra desespero. Foque no que VOCÊ pode oferecer à empresa." }
    ]
  },
  {
    question: "Qual é o seu maior ponto fraco?",
    options: [
      { text: "Dizer 'sou perfeccionista' ou 'trabalho demais'.", correct: false, feedback: "Essas respostas são clichês e parecem falsas. Recrutadores buscam autoconhecimento real." },
      { text: "Dizer que não tem nenhum ponto fraco.", correct: false, feedback: "Todos temos pontos a melhorar. Negar isso demonstra falta de maturidade ou arrogância." },
      { text: "Mencionar uma falha real e o que você está fazendo para superá-la.", correct: true, feedback: "Correto! Mostra honestidade e proatividade em buscar melhoria contínua." }
    ]
  },
  {
    question: "Por que você quer trabalhar nesta empresa?",
    options: [
      { text: "Porque o salário é bom e os benefícios também.", correct: false, feedback: "Embora importante, as empresas buscam pessoas alinhadas aos valores e cultura delas." },
      { text: "Mencionar valores da empresa e como seu perfil se alinha à missão dela.", correct: true, feedback: "Perfeito! Estudar a empresa antes demonstra interesse genuíno e preparação." },
      { text: "Porque é perto da minha casa.", correct: false, feedback: "Isso beneficia apenas você. O recrutador quer saber o que a empresa ganha contratando você." }
    ]
  },
  {
    question: "Como você lida com críticas?",
    options: [
      { text: "Levo para o lado pessoal e fico chateado.", correct: false, feedback: "Críticas no trabalho devem ser vistas como oportunidades de crescimento, não ataques pessoais." },
      { text: "Escuto atentamente e busco entender como posso melhorar.", correct: true, feedback: "Isso mesmo! Inteligência emocional e receptividade ao feedback são cruciais." },
      { text: "Ignoro e continuo fazendo do meu jeito.", correct: false, feedback: "Resistência a mudanças é um dos maiores motivos de demissão ou não contratação." }
    ]
  },
  {
    question: "Onde você se vê daqui a 5 anos?",
    options: [
      { text: "Dizendo que não tem ideia do futuro.", correct: false, feedback: "Demonstra falta de planejamento e ambição profissional." },
      { text: "Mencionar metas de crescimento profissional alinhadas ao setor.", correct: true, feedback: "Correto! Mostra que você tem uma visão de carreira e pretende evoluir." },
      { text: "Dizer que quer ser o dono da empresa.", correct: false, feedback: "Pode soar agressivo demais ou como uma ameaça ao gestor atual, dependendo do tom." }
    ]
  }
];

interface Props {
  onFinish: (score: number, total: number) => void;
  onBack: () => void;
}

const InterviewSimulator: React.FC<Props> = ({ onFinish, onBack }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const handleOptionClick = (index: number, isCorrect: boolean) => {
    if (selectedOption !== null) return;
    setSelectedOption(index);
    if (isCorrect) setScore(score + 1);
  };

  const handleNext = () => {
    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(currentStep + 1);
      setSelectedOption(null);
    } else {
      setShowResult(true);
      onFinish(score, QUESTIONS.length);
    }
  };

  const reset = () => {
    setCurrentStep(0);
    setScore(0);
    setShowResult(false);
    setSelectedOption(null);
  };

  if (showResult) {
    return (
      <div className="bg-white p-8 md:p-12 rounded-[40px] shadow-2xl text-center max-w-2xl mx-auto border border-slate-100 animate-in zoom-in duration-300">
        <div className="w-24 h-24 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
          <Award size={48} />
        </div>
        <h2 className="text-3xl font-black text-slate-900 mb-2 uppercase tracking-tighter">Simulado Concluído!</h2>
        <p className="text-slate-500 mb-8 font-medium italic">Parabéns por praticar. O conhecimento é a chave do sucesso.</p>
        
        <div className="text-6xl font-black text-indigo-600 mb-4">
          {Math.round((score / QUESTIONS.length) * 100)}%
        </div>
        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mb-10">Você acertou {score} de {QUESTIONS.length} questões.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button 
            onClick={reset}
            className="flex items-center justify-center gap-2 py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-800 transition shadow-xl"
          >
            <RotateCcw size={16} /> Refazer Teste
          </button>
          <button 
            onClick={onBack}
            className="flex items-center justify-center gap-2 py-5 border-2 border-slate-200 text-slate-600 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-50 transition"
          >
            Voltar ao Início
          </button>
        </div>
      </div>
    );
  }

  const q = QUESTIONS[currentStep];

  return (
    <div className="max-w-3xl mx-auto w-full px-4 py-8">
      <div className="mb-8 flex justify-between items-center">
        <button onClick={onBack} className="text-slate-400 hover:text-indigo-600 font-black text-[10px] uppercase tracking-widest flex items-center gap-2 transition">
           Sair do Simulado
        </button>
        <div className="bg-indigo-50 px-4 py-2 rounded-full border border-indigo-100 shadow-sm">
           <span className="text-indigo-600 font-black text-xs uppercase tracking-tighter">Questão {currentStep + 1} de {QUESTIONS.length}</span>
        </div>
      </div>

      <div className="bg-white p-8 md:p-10 rounded-[40px] shadow-2xl border border-slate-100 relative overflow-hidden animate-in slide-in-from-right-4 duration-500">
        <div className="absolute top-0 left-0 h-1.5 bg-indigo-600 transition-all duration-700 ease-out" style={{ width: `${((currentStep + 1) / QUESTIONS.length) * 100}%` }} />
        
        <div className="flex gap-4 mb-8">
          <div className="bg-slate-100 p-4 rounded-3xl text-indigo-600 shrink-0 shadow-sm">
            <MessageSquare size={28} />
          </div>
          <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">{q.question}</h3>
        </div>

        <div className="space-y-4 mb-10">
          {q.options.map((opt, idx) => (
            <button
              key={idx}
              disabled={selectedOption !== null}
              onClick={() => handleOptionClick(idx, opt.correct)}
              className={`w-full text-left p-6 rounded-[24px] border-2 transition-all duration-300 flex items-start gap-5 group ${
                selectedOption === idx 
                  ? (opt.correct ? 'border-emerald-500 bg-emerald-50/50' : 'border-red-500 bg-red-50/50')
                  : selectedOption !== null && opt.correct
                    ? 'border-emerald-500 bg-emerald-50/30'
                    : 'border-slate-100 hover:border-indigo-100 bg-white hover:bg-indigo-50/20'
              }`}
            >
              <div className={`shrink-0 mt-0.5 transition-colors ${selectedOption === idx ? (opt.correct ? 'text-emerald-500' : 'text-red-500') : 'text-slate-200 group-hover:text-indigo-300'}`}>
                {selectedOption === idx ? (opt.correct ? <CheckCircle2 size={24} /> : <XCircle size={24} />) : <div className="w-6 h-6 rounded-full border-2 border-current" />}
              </div>
              <div className="flex-1">
                <p className="font-bold text-slate-800 text-[15px] leading-tight">{opt.text}</p>
                {selectedOption === idx && (
                  <p className={`text-xs mt-3 font-semibold leading-relaxed animate-in fade-in duration-500 ${opt.correct ? 'text-emerald-700' : 'text-red-700'}`}>
                    <span className="uppercase tracking-widest font-black mr-2">{opt.correct ? 'Dica:' : 'Melhore:'}</span>
                    {opt.feedback}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>

        {selectedOption !== null && (
          <button 
            onClick={handleNext}
            className="w-full py-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black flex items-center justify-center gap-3 transition-all shadow-xl shadow-indigo-200 animate-in slide-in-from-bottom-2"
          >
            {currentStep === QUESTIONS.length - 1 ? 'FINALIZAR SIMULADO' : 'PRÓXIMA PERGUNTA'} <ChevronRight size={20} />
          </button>
        )}
      </div>
    </div>
  );
};

export default InterviewSimulator;
