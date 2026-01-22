
import React, { useState } from 'react';
import { ResumeData, ResumeTemplate, Education, Experience, ExtraCourse } from '../types';
import { generateProfessionalSummary } from '../services/geminiService';
import { TEMPLATE_LABELS } from '../constants';
import { Sparkles, Plus, Trash2, Search } from 'lucide-react';

interface Props {
  data: ResumeData;
  onChange: (newData: ResumeData) => void;
}

const ResumeEditor: React.FC<Props> = ({ data, onChange }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSearchingCep, setIsSearchingCep] = useState(false);

  const updateHeader = (field: keyof ResumeData, value: string) => {
    onChange({ ...data, [field]: value });
  };

  const handleCepBlur = async (cep: string) => {
    const cleanCep = cep.replace(/\D/g, '');
    if (cleanCep.length === 8) {
      setIsSearchingCep(true);
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
        const result = await response.json();
        if (!result.erro) {
          onChange({
            ...data,
            cep: cleanCep.replace(/(\d{5})(\d{3})/, '$1-$2'),
            address: result.logradouro || data.address,
            neighborhood: result.bairro || data.neighborhood,
            city: result.localidade || data.city,
            state: result.uf || data.state
          });
        }
      } catch (error) {
        console.error("Erro ao buscar CEP:", error);
      } finally {
        setIsSearchingCep(false);
      }
    }
  };

  const formatBirthDate = (value: string) => {
    const v = value.replace(/\D/g, '').slice(0, 8);
    if (v.length >= 5) {
      return `${v.slice(0, 2)}/${v.slice(2, 4)}/${v.slice(4)}`;
    } else if (v.length >= 3) {
      return `${v.slice(0, 2)}/${v.slice(2)}`;
    }
    return v;
  };

  const handleAiSummary = async () => {
    setIsGenerating(true);
    const summary = await generateProfessionalSummary(data);
    onChange({ ...data, summary });
    setIsGenerating(false);
  };

  const addEducation = () => {
    const newEd: Education = {
      id: crypto.randomUUID(),
      course: '',
      institution: '',
      status: 'Concluído',
      year: ''
    };
    onChange({ ...data, education: [...data.education, newEd] });
  };

  const addExperience = () => {
    const newEx: Experience = {
      id: crypto.randomUUID(),
      company: '',
      period: '',
      role: '',
      tasks: '',
      order: data.experiences.length
    };
    onChange({ ...data, experiences: [...data.experiences, newEx] });
  };

  const addExtraCourse = () => {
    const newCourse: ExtraCourse = {
      id: crypto.randomUUID(),
      name: '',
      institution: '',
      year: ''
    };
    onChange({ ...data, extraCourses: [...data.extraCourses, newCourse] });
  };

  return (
    <div className="space-y-8 pb-20 no-print">
      <section className="bg-white p-6 rounded-lg shadow-sm">
        <h3 className="text-lg font-semibold mb-4 text-indigo-700">Tipo de Perfil</h3>
        <select 
          className="w-full p-2 border rounded"
          value={data.templateType}
          onChange={(e) => onChange({ ...data, templateType: e.target.value as ResumeTemplate })}
        >
          {Object.entries(TEMPLATE_LABELS).map(([val, label]) => (
            <option key={val} value={val}>{label}</option>
          ))}
        </select>
      </section>

      <section className="bg-white p-6 rounded-lg shadow-sm">
        <h3 className="text-lg font-semibold mb-4 text-indigo-700">Informações Pessoais</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <input placeholder="Nome Completo" className="w-full p-2 border rounded" value={data.fullName} onChange={(e) => updateHeader('fullName', e.target.value)} />
          </div>
          <div className="relative">
            <input placeholder="CEP" className="w-full p-2 border rounded pr-10" value={data.cep} onChange={(e) => updateHeader('cep', e.target.value)} onBlur={(e) => handleCepBlur(e.target.value)} />
            <div className="absolute right-3 top-3 text-gray-400">{isSearchingCep ? <div className="animate-spin h-4 w-4 border-2 border-indigo-500 border-t-transparent rounded-full" /> : <Search size={16} />}</div>
          </div>
          <input placeholder="Endereço (Rua, nº)" className="p-2 border rounded" value={data.address} onChange={(e) => updateHeader('address', e.target.value)} />
          <input placeholder="Bairro" className="p-2 border rounded" value={data.neighborhood} onChange={(e) => updateHeader('neighborhood', e.target.value)} />
          <div className="grid grid-cols-3 gap-2">
            <input placeholder="Cidade" className="col-span-2 p-2 border rounded" value={data.city} onChange={(e) => updateHeader('city', e.target.value)} />
            <input placeholder="UF" className="p-2 border rounded uppercase" maxLength={2} value={data.state} onChange={(e) => updateHeader('state', e.target.value)} />
          </div>
          <input placeholder="Telefone principal" className="p-2 border rounded" value={data.phone} onChange={(e) => updateHeader('phone', e.target.value)} />
          <input placeholder="E-mail" className="p-2 border rounded" value={data.email} onChange={(e) => updateHeader('email', e.target.value)} />
          <input placeholder="Nascimento (DD/MM/AAAA)" className="p-2 border rounded" value={data.birthDate || ''} onChange={(e) => updateHeader('birthDate', formatBirthDate(e.target.value))} />
        </div>
      </section>

      <section className="bg-white p-6 rounded-lg shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-indigo-700">Resumo Profissional</h3>
          <button onClick={handleAiSummary} disabled={isGenerating} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50 text-xs font-bold uppercase tracking-widest transition">
            {isGenerating ? "..." : <Sparkles size={14} />} IA
          </button>
        </div>
        <textarea className="w-full p-2 border rounded h-32 text-sm" value={data.summary} onChange={(e) => updateHeader('summary', e.target.value)} />
      </section>

      <section className="bg-white p-6 rounded-lg shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-indigo-700">Formação Acadêmica</h3>
          <button onClick={addEducation} className="p-1 text-indigo-600 hover:bg-indigo-50 rounded"><Plus size={24} /></button>
        </div>
        <div className="space-y-4">
          {data.education.map((ed) => (
            <div key={ed.id} className="p-4 border rounded bg-gray-50 relative">
              <button onClick={() => onChange({...data, education: data.education.filter(e => e.id !== ed.id)})} className="absolute top-2 right-2 text-red-400 hover:text-red-600"><Trash2 size={18} /></button>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input placeholder="Curso" className="p-2 border rounded text-sm" value={ed.course} onChange={(e) => onChange({...data, education: data.education.map(x => x.id === ed.id ? {...x, course: e.target.value} : x)})} />
                <input placeholder="Instituição" className="p-2 border rounded text-sm" value={ed.institution} onChange={(e) => onChange({...data, education: data.education.map(x => x.id === ed.id ? {...x, institution: e.target.value} : x)})} />
                <input placeholder="Ano/Status" className="p-2 border rounded text-sm" value={ed.year} onChange={(e) => onChange({...data, education: data.education.map(x => x.id === ed.id ? {...x, year: e.target.value} : x)})} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white p-6 rounded-lg shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-indigo-700">Experiência Profissional</h3>
          <button onClick={addExperience} className="p-1 text-indigo-600 hover:bg-indigo-50 rounded"><Plus size={24} /></button>
        </div>
        {data.experiences.map((ex) => (
          <div key={ex.id} className="p-4 border rounded bg-gray-50 mb-4 relative">
            <button onClick={() => onChange({...data, experiences: data.experiences.filter(e => e.id !== ex.id)})} className="absolute top-2 right-2 text-red-400 hover:text-red-600"><Trash2 size={18} /></button>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-2">
              <input placeholder="Empresa" className="p-2 border rounded text-sm" value={ex.company} onChange={(e) => onChange({...data, experiences: data.experiences.map(x => x.id === ex.id ? {...x, company: e.target.value} : x)})} />
              <input placeholder="Período" className="p-2 border rounded text-sm" value={ex.period} onChange={(e) => onChange({...data, experiences: data.experiences.map(x => x.id === ex.id ? {...x, period: e.target.value} : x)})} />
              <input placeholder="Cargo" className="p-2 border rounded text-sm col-span-2" value={ex.role} onChange={(e) => onChange({...data, experiences: data.experiences.map(x => x.id === ex.id ? {...x, role: e.target.value} : x)})} />
            </div>
            <textarea placeholder="Atividades..." className="w-full p-2 border rounded h-24 text-sm" value={ex.tasks} onChange={(e) => onChange({...data, experiences: data.experiences.map(x => x.id === ex.id ? {...x, tasks: e.target.value} : x)})} />
          </div>
        ))}
      </section>

      <section className="bg-white p-6 rounded-lg shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-indigo-700">Cursos Extras</h3>
          <button onClick={addExtraCourse} className="p-1 text-indigo-600 hover:bg-indigo-50 rounded"><Plus size={24} /></button>
        </div>
        <div className="space-y-4">
          {data.extraCourses.map((ec) => (
            <div key={ec.id} className="p-4 border rounded bg-gray-50 relative">
              <button onClick={() => onChange({...data, extraCourses: data.extraCourses.filter(x => x.id !== ec.id)})} className="absolute top-2 right-2 text-red-400 hover:text-red-600"><Trash2 size={18} /></button>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input placeholder="Nome do Curso" className="p-2 border rounded text-sm" value={ec.name} onChange={(e) => onChange({...data, extraCourses: data.extraCourses.map(x => x.id === ec.id ? {...x, name: e.target.value} : x)})} />
                <input placeholder="Instituição" className="p-2 border rounded text-sm" value={ec.institution} onChange={(e) => onChange({...data, extraCourses: data.extraCourses.map(x => x.id === ec.id ? {...x, institution: e.target.value} : x)})} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white p-6 rounded-lg shadow-sm">
        <h3 className="text-lg font-semibold mb-2 text-indigo-700">Competências e Habilidades</h3>
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">
          DICA: Digite suas habilidades separadas por VÍRGULA (Ex: Excel, Liderança, Inglês).
        </p>
        <textarea 
          placeholder="Ex: Proatividade, Gestão de Tempo, Conhecimento em Python..."
          className="w-full p-2 border rounded h-20 text-sm"
          value={data.skills.join(', ')}
          onChange={(e) => onChange({ ...data, skills: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
        />
      </section>
    </div>
  );
};

export default ResumeEditor;
