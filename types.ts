
export enum ResumeTemplate {
  FIRST_JOB = 'FIRST_JOB',
  EXPERIENCED = 'EXPERIENCED',
  PROMOTION = 'PROMOTION'
}

export interface User {
  id: string;
  name: string;
  email: string;
  picture: string;
}

export interface Education {
  id: string;
  course: string;
  institution: string;
  status: 'Concluído' | 'Cursando' | 'Interrompido';
  year: string;
}

export interface Experience {
  id: string;
  company: string;
  period: string;
  role: string;
  tasks: string; // Paragraph format
  order: number; // For descending sort
}

export interface ExtraCourse {
  id: string;
  name: string;
  institution: string;
  year: string;
}

export interface ResumeData {
  id: string;
  title: string;
  templateType: ResumeTemplate;
  lastModified: number;
  
  // Header
  fullName: string;
  cep: string;
  address: string;
  neighborhood: string;
  city: string;
  state: string;
  phone: string;
  secondaryPhone?: string;
  email: string;
  
  // Optional Header
  birthDate?: string;
  nationality?: string;
  civilStatus?: string;
  
  // Content
  summary: string;
  education: Education[];
  experiences: Experience[];
  extraCourses: ExtraCourse[];
  skills: string[];
}

export interface SimulationResult {
  lastScore: number;
  totalQuestions: number;
  lastAccess: number;
}

export interface UserAccount {
  resumes: ResumeData[];
  simulation?: SimulationResult;
}
