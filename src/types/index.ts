// Types for the Sales Training Roleplay Application

export type ConversationTone = 'formal' | 'casual' | 'technical' | 'friendly';

export type InterlocutorMood =
  | 'interested'
  | 'skeptical'
  | 'busy'
  | 'hostile'
  | 'indifferent'
  | 'enthusiastic'
  | 'price-focused'
  | 'competitor-loyal';

export type SessionType = 'sales-meeting' | 'objection-handling';

export interface CompanyContext {
  id: string;
  type: 'file' | 'url' | 'text';
  name: string;
  content: string;
}

export interface RoleplayConfig {
  sessionType: SessionType;
  tone: ConversationTone;
  mood: InterlocutorMood;
  companyContexts: CompanyContext[];
  customerName: string;
  customerRole: string;
  customerCompany: string;
  productOrService: string;
  additionalInstructions?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

export interface EvaluationCriteria {
  name: string;
  score: number; // 1-10
  feedback: string;
}

export interface EvaluationResult {
  overallScore: number;
  criteria: EvaluationCriteria[];
  strengths: string[];
  areasForImprovement: string[];
  recommendations: string[];
  summary: string;
}

export interface SessionState {
  status: 'setup' | 'active' | 'ended' | 'evaluating' | 'results';
  config: RoleplayConfig | null;
  messages: Message[];
  evaluation: EvaluationResult | null;
  startTime: Date | null;
  endTime: Date | null;
}

// Evaluation criteria names
export const EVALUATION_CRITERIA = [
  'Apertura y rapport',
  'Identificación de necesidades',
  'Presentación de valor',
  'Manejo de objeciones',
  'Técnicas de cierre',
  'Escucha activa',
  'Comunicación clara',
  'Conocimiento del producto',
  'Empatía y conexión',
  'Profesionalismo'
] as const;

// Labels for UI
export const TONE_LABELS: Record<ConversationTone, string> = {
  formal: 'Formal',
  casual: 'Casual',
  technical: 'Técnico',
  friendly: 'Amigable'
};

export const MOOD_LABELS: Record<InterlocutorMood, string> = {
  interested: 'Interesado',
  skeptical: 'Escéptico',
  busy: 'Ocupado/Apurado',
  hostile: 'Hostil/Difícil',
  indifferent: 'Indiferente',
  enthusiastic: 'Entusiasta',
  'price-focused': 'Enfocado en precio',
  'competitor-loyal': 'Leal a competencia'
};

export const SESSION_TYPE_LABELS: Record<SessionType, string> = {
  'sales-meeting': 'Cita Comercial',
  'objection-handling': 'Manejo de Objeciones'
};

export const MOOD_DESCRIPTIONS: Record<InterlocutorMood, string> = {
  interested: 'El cliente muestra interés genuino y hace preguntas constructivas',
  skeptical: 'El cliente duda de las afirmaciones y pide pruebas concretas',
  busy: 'El cliente tiene poco tiempo y quiere ir al grano rápidamente',
  hostile: 'El cliente está molesto o tiene una actitud defensiva',
  indifferent: 'El cliente no muestra mucho interés ni compromiso',
  enthusiastic: 'El cliente está muy emocionado y receptivo',
  'price-focused': 'El cliente se centra principalmente en costos y descuentos',
  'competitor-loyal': 'El cliente está satisfecho con su proveedor actual'
};
