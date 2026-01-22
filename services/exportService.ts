
import { ResumeData } from "../types";

export const exportToPDF = () => {
  // Ocultar elementos temporários e disparar impressão nativa que permite salvar como PDF
  setTimeout(() => {
    window.print();
  }, 300);
};

export const exportToDOCX = (data: ResumeData) => {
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

  const isFirstJob = data.templateType === 'FIRST_JOB';

  const content = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head><meta charset='utf-8'><title>${data.fullName}</title>
    <style>
      body { font-family: 'Arial', sans-serif; line-height: 1.5; color: #000; padding: 20pt; }
      h1 { font-size: 20pt; margin-bottom: 2pt; text-align: center; text-transform: uppercase; font-weight: bold; border-bottom: 2px solid #000; padding-bottom: 10pt; }
      .header-info { font-size: 10pt; text-align: center; margin-bottom: 15pt; color: #333; }
      h2 { font-size: 12pt; border-bottom: 1pt solid #000; margin-top: 15pt; margin-bottom: 5pt; color: #000; text-transform: uppercase; font-weight: bold; }
      p { margin: 4pt 0; font-size: 11pt; text-align: justify; }
      .bold { font-weight: bold; }
    </style>
    </head>
    <body>
      <h1>${data.fullName || 'SEU NOME'}</h1>
      <div class="header-info">
        <p>${fullAddress}</p>
        <p>${phones}${data.email ? ' | ' + data.email : ''}</p>
        <p>${[data.birthDate, data.nationality, data.civilStatus].filter(Boolean).join(' • ')}</p>
      </div>

      <h2>${isFirstJob ? 'OBJETIVO PROFISSIONAL' : 'RESUMO PROFISSIONAL'}</h2>
      <p>${data.summary}</p>

      <h2>EXPERIÊNCIA PROFISSIONAL</h2>
      ${data.experiences.sort((a,b) => b.order - a.order).map(ex => `
        <p><span class="bold">${ex.company} — ${ex.role}</span> (${ex.period})</p>
        <p>${ex.tasks}</p>
      `).join('')}

      <h2>FORMAÇÃO ACADÊMICA</h2>
      ${data.education.map(ed => `
        <p><span class="bold">${ed.course}</span> — ${ed.institution} (${ed.year})</p>
      `).join('')}

      ${data.extraCourses.length > 0 ? `
        <h2>CURSOS COMPLEMENTARES</h2>
        ${data.extraCourses.map(ec => `<p><span class="bold">${ec.name}</span> — ${ec.institution}</p>`).join('')}
      ` : ''}

      ${data.skills.length > 0 ? `
        <h2>HABILIDADES</h2>
        <p>${data.skills.join(' • ')}</p>
      ` : ''}
    </body>
    </html>
  `;
  
  const blob = new Blob(['\ufeff', content], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${(data.fullName || 'Curriculo').replace(/\s+/g, '_')}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
