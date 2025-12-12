
export interface Experience {
  id: string;
  role: string;
  company: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string; // Raw text or bullet points
}

export interface Education {
  id: string;
  degree: string;
  institution: string;
  year: string;
}

export interface Skill {
  name: string;
  category: 'Hard' | 'Soft';
}

export interface ResumeData {
  fullName: string;
  email: string;
  phone: string;
  linkedin: string;
  location: string;
  summary: string;
  experience: Experience[];
  education: Education[];
  skills: (string | Skill)[];
  projects: {
    id: string;
    name: string;
    description: string;
  }[];
}

export enum AppMode {
  LANDING = 'LANDING',
  BUILDER = 'BUILDER',
  SEO_PAGE = 'SEO_PAGE',
}

export type SEORoute = 
  | 'ai-resume-builder-ats-match-tool'
  | 'how-to-build-resume-in-canva-using-ai'
  | 'free-ats-friendly-resume-templates'
  | 'best-ai-resume-builders-2025'
  | 'resume-examples-for-job-application';

export interface AIRecommendation {
  type: 'rewrite' | 'skill_add' | 'missing_info' | 'general';
  suggestion: string;
  originalText?: string;
  reason: string;
}

export interface JobDescriptionAnalysis {
  matchScore: number;
  missingSkills: string[];
  keywordsFound: string[];
  advice: string;
}

export interface ExperienceImprovement {
  id: string; // The ID of the experience entry to update
  originalRole: string;
  tailoredDescription: string; // The new suggested bullet points
  reasoning: string; // Why this change helps match the job
}

export interface TailoredResumeAnalysis {
  matchScore: number;
  summarySuggestion: string;
  summaryReasoning: string;
  experienceImprovements: ExperienceImprovement[];
  missingKeywords: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  suggestion?: string; // If the model suggests a specific text block to add
  timestamp: number;
}

export interface JobSearchCriteria {
  title: string;
  location: string;
  keywords: string[];
  type: 'any' | 'remote' | 'hybrid' | 'onsite';
  salaryRange?: string;
  experienceLevel?: 'entry' | 'mid' | 'senior' | 'lead';
}

export interface JobPosting {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  summary: string;
  link: string;
}

export type TemplateId = 'classic' | 'modern' | 'minimal';
