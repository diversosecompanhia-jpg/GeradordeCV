
import React from 'react';
import { ResumeData, ResumeTemplate } from '../types';

interface Props {
  data: ResumeData;
}

const ResumePreview: React.FC<Props> = ({ data }) => {
  const isFirstJob = data.templateType === ResumeTemplate.FIRST_JOB;
  const sortedExperiences = [...data.experiences].sort((a, b) => b.order - a.order);

  const fullAddress = [
    data.address,
    data.neighborhood,
    data.city ? `${data.city} - ${data.state}` : data.state,
    data.cep
  ].filter(Boolean).join(', ');

  const phones = [
    data.phone ? `Tel: ${data.phone}` : '',
    data.secondaryPhone ? `Recado: ${data.secondaryPhone}` : ''
  ].filter(Boolean).join(' | ');

  const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <div className="mt-8 mb-4">
      <h2 className="text-[12pt] font-bold border-b-[1.5pt] border-slate-800 uppercase tracking-[0.05em] text-slate-900">
        {children}
      </h2>
    </div>
  );

  return (
    <div id="resume-document" className="bg-white p-[15mm] mx-auto resume-container w-[210mm] min-h-[297mm] text-slate-900 printable-area font-sans shadow-none">
      <header className="mb-10 text-center">
        <h1 className="text-[22pt] font-black uppercase tracking-tight leading-none mb-3 text-slate-900 italic">
          {data.fullName || 'SEU NOME COMPLETO'}
        </h1>
        <div className="text-[9.5pt] space-y-0.5 text-slate-700 font-medium">
          {fullAddress && <p className="tracking-tight">{fullAddress}</p>}
          <div className="flex justify-center gap-x-3 items-center">
            {phones && <span>{phones}</span>}
            {phones && data.email && <span className="text-slate-300 text-[12pt]">•</span>}
            {data.email && <span className="font-bold underline text-indigo-700">{data.email}</span>}
          </div>
          <div className="flex justify-center gap-x-2 text-[8.5pt] font-black text-slate-400 uppercase tracking-[0.2em] mt-2">
            {[data.birthDate, data.nationality, data.civilStatus].filter(Boolean).join(' • ')}
          </div>
        </div>
      </header>

      <section>
        <SectionTitle>{isFirstJob ? "Objetivo Profissional" : "Resumo Profissional"}</SectionTitle>
        <p className="text-[10pt] text-justify leading-[1.6] text-slate-800 font-normal">
          {data.summary || 'Utilize a IA do editor para gerar um resumo profissional impactante aqui.'}
        </p>
      </section>

      {sortedExperiences.length > 0 && (
        <section>
          <SectionTitle>Experiência Profissional</SectionTitle>
          <div className="space-y-6">
            {sortedExperiences.map((ex) => (
              <div key={ex.id} className="text-[10pt]">
                <div className="flex justify-between items-baseline mb-1.5">
                  <div className="font-bold uppercase text-slate-900 text-[10.5pt]">
                    {ex.company} <span className="text-slate-300 font-light mx-1">|</span> {ex.role}
                  </div>
                  <span className="text-[9pt] font-black text-slate-500 uppercase tracking-tighter">{ex.period}</span>
                </div>
                <div className="text-slate-700 text-justify leading-[1.5] text-[10pt] whitespace-pre-line pl-3 border-l-2 border-slate-100 italic">
                  {ex.tasks}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.education.length > 0 && (
        <section>
          <SectionTitle>Formação Acadêmica</SectionTitle>
          <div className="space-y-4">
            {data.education.map((ed) => (
              <div key={ed.id} className="text-[10pt]">
                <div className="flex justify-between items-baseline mb-0.5">
                  <span className="font-bold text-slate-900 uppercase tracking-tight">{ed.course}</span>
                  <span className="text-[9pt] font-black text-slate-500">{ed.year}</span>
                </div>
                <p className="text-slate-600 font-medium italic">{ed.institution}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.extraCourses.length > 0 && (
        <section>
          <SectionTitle>Cursos Complementares</SectionTitle>
          <div className="space-y-2">
            {data.extraCourses.map((ec) => (
              <div key={ec.id} className="text-[10pt] flex justify-between items-center group">
                <div>
                  <span className="font-bold text-slate-800 uppercase text-[9.5pt]">{ec.name}</span>
                  <span className="text-slate-400 mx-1">—</span>
                  <span className="text-slate-600 font-medium">{ec.institution}</span>
                </div>
                <span className="text-[8.5pt] font-black text-slate-400">{ec.year}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.skills.length > 0 && (
        <section>
          <SectionTitle>Habilidades e Competências</SectionTitle>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {data.skills.map((skill, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-[10pt] font-bold text-slate-700">{skill}</span>
                {i < data.skills.length - 1 && <span className="text-slate-200">|</span>}
              </div>
            ))}
          </div>
        </section>
      )}

      <footer className="mt-auto pt-10 text-center no-print border-t border-slate-100">
         <p className="text-[8pt] text-slate-300 font-black uppercase tracking-[0.5em] mt-4">Diversos & Cia — Seu futuro começa aqui</p>
      </footer>
    </div>
  );
};

export default ResumePreview;
