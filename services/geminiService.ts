
import { GoogleGenAI } from "@google/genai";
import { ResumeData, ResumeTemplate } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateProfessionalSummary = async (data: ResumeData): Promise<string> => {
  const experienceText = data.experiences
    .map(e => `${e.role} na ${e.company} (${e.period}): ${e.tasks}`)
    .join("; ");
    
  const educationText = data.education
    .map(ed => `${ed.course} na ${ed.institution}`)
    .join(", ");

  const templateContext = {
    [ResumeTemplate.FIRST_JOB]: "Foco em potencial, vontade de aprender e formação acadêmica inicial.",
    [ResumeTemplate.EXPERIENCED]: "Foco em resultados, tempo de mercado e competências técnicas consolidadas.",
    [ResumeTemplate.PROMOTION]: "Foco em liderança, crescimento contínuo e conquistas específicas na empresa atual."
  };

  const prompt = `
    Como um especialista em RH, escreva um resumo profissional de no máximo 4 linhas para um currículo.
    Estilo do currículo: ${templateContext[data.templateType]}
    Nome: ${data.fullName}
    Experiências: ${experienceText || 'Nenhuma experiência prévia listada.'}
    Formação: ${educationText}
    Habilidades: ${data.skills.join(", ")}
    
    Regras:
    1. Linguagem profissional, direta e clara.
    2. Foco no cargo desejado e valor que o profissional agrega.
    3. Use o português do Brasil.
    4. Retorne APENAS o texto do resumo.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text?.trim() || "Erro ao gerar resumo. Tente novamente.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Erro de conexão com a IA. Preencha manualmente.";
  }
};

export const generateApplicationEmail = async (data: ResumeData, appInfo: { company: string, recipient: string, role: string }): Promise<string> => {
  const prompt = `
    Escreva uma mensagem de e-mail profissional de apresentação para uma candidatura de emprego.
    Dados do Candidato: ${data.fullName}, Especialista em: ${data.skills.slice(0,3).join(", ")}.
    Dados da Vaga: Empresa ${appInfo.company}, Cargo de ${appInfo.role}. 
    Destinatário: ${appInfo.recipient}.
    
    O texto deve:
    1. Ser cordial e profissional.
    2. Mencionar que o currículo segue em anexo em formato PDF.
    3. Destacar brevemente como o perfil de ${data.fullName} se alinha à empresa ${appInfo.company}.
    4. Convidar para uma entrevista.
    5. Ser curto e direto ao ponto (máximo 3 parágrafos).
    
    Retorne APENAS o corpo do e-mail em português.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text?.trim() || "Olá, segue em anexo meu currículo para a vaga...";
  } catch (error) {
    return "Erro ao gerar mensagem. Por favor, tente novamente.";
  }
};
