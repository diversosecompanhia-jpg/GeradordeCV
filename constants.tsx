
import { ResumeData, ResumeTemplate } from './types';

export const INITIAL_RESUME: ResumeData = {
  id: 'temp-id',
  title: 'Meu Novo Currículo',
  templateType: ResumeTemplate.EXPERIENCED,
  lastModified: Date.now(),
  fullName: '',
  cep: '',
  address: '',
  neighborhood: '',
  city: '',
  state: '',
  phone: '',
  secondaryPhone: '',
  email: '',
  summary: '',
  education: [],
  experiences: [],
  extraCourses: [],
  skills: [],
};

export const TEMPLATE_LABELS = {
  [ResumeTemplate.FIRST_JOB]: 'Primeiro Emprego / Jovem Aprendiz',
  [ResumeTemplate.EXPERIENCED]: 'Profissional Experiente',
  [ResumeTemplate.PROMOTION]: 'Mudança / Promoção'
};
