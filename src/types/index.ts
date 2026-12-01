export type Role = 'admin' | 'evaluator' | 'ghost';

export interface Option {
  id: string;
  label: string;
}

export interface Employee {
  id: string;
  name: string;
  created_at: string;
}

export interface Penalty {
  id: string;
  employee_id: string;
  severity: string;
  reason: string;
  amount: number;
  observation?: string;
  reported_by: string;
  created_at: string;
  employees?: Employee;
}

export interface User {
  id: string;
  name: string;
  role: Role;
  pin: string;
  username?: string;
  email?: string;
}

export interface Isla {
  id: string;
  name: string;
  location: string;
  manager: string;
}

export interface Evaluation {
  id: string;
  islaId: string;
  evaluatorId: string;
  startTime: string;
  endTime: string | null;
  type: 'internal' | 'ghost';
  totalScore: number;
  status: 'draft' | 'completed';
}

export interface Response {
  id: string;
  evaluationId: string;
  category: string;
  questionId: string;
  score?: number; // legacy/rating
  value?: string | number; // new format for mixed types
  observation?: string;
  photoUrl?: string;
}

export interface RubricMap {
  '100': string;
  '70': string;
  '40': string;
  '0': string;
  NA: string;
}

export interface QuestionV3 {
  id: string;
  code: string;
  text: string;
  isCritical: boolean;
  baseWeight?: number; // percentage e.g. 1.8182
  baseWeightDecimal?: number; // decimal e.g. 0.0181818...
  rubrics: RubricMap;
  evidenceRule?: string;
  type?: 'kpi_choice' | 'text';
  pendingConfirmation?: boolean;
}

export interface CategoryV3 {
  id: string;
  code: string;
  name: string;
  weight: number; // percentage e.g. 20
  weightDecimal?: number; // decimal e.g. 0.2
  questions: QuestionV3[];
}

export type AreaCalculationStatus = 'Pendiente' | 'Sin aplicables' | 'Completa';
export type GlobalEvaluationStatus = 'Pendiente' | 'Completa';

export interface KpiCalculationResult {
  kpiId: string;
  code: string;
  areaCode: string;
  text: string;
  isCritical: boolean;
  rawValue: string | number | null | undefined;
  numericValue: number | null; // 1.0, 0.7, 0.4, 0.0 or null
  isNA: boolean;
  isAnswered: boolean;
  baseWeight: number; // decimal (0..1)
  applicableWeight: number; // decimal (0..1)
  grossContribution: number; // decimal (0..1)
  finalContribution: number | null; // decimal (0..1), null if area not Completa
}

export interface AreaCalculationResult {
  areaId: string;
  areaCode: string;
  areaName: string;
  weight: number; // percentage (e.g. 20)
  weightDecimal: number; // decimal (e.g. 0.20)
  activeKpisCount: number;
  answeredCount: number;
  numericAnsweredCount: number;
  naCount: number;
  applicableWeight: number; // decimal
  grossContribution: number; // decimal
  status: AreaCalculationStatus;
  areaResult: number | null; // decimal (0..1), null if not Completa
  areaResultPercent: number | null; // percentage (0..100), null if not Completa
  finalContribution: number | null; // decimal (0..weightDecimal), null if not Completa
  finalContributionPercent: number | null; // percentage (0..weight), null if not Completa
  kpis: KpiCalculationResult[];
}

export interface CriticalAlertItem {
  areaCode: string;
  areaName: string;
  kpiId: string;
  code: string;
  text: string;
  scorePercent: number; // 0 or 40
  severity: 'priority' | 'warning'; // 0% => priority (Acción Prioritaria), 40% => warning
  observation: string;
  hasPhoto: boolean;
}

export interface EvaluationCalculationResult {
  surveyVersion: string;
  areas: AreaCalculationResult[];
  totalActiveKpis: number;
  totalAnsweredKpis: number;
  completedAreasCount: number;
  globalStatus: GlobalEvaluationStatus;
  finalScoreDecimal: number | null; // 0..1 or null if not Completa
  finalScorePercent: number | null; // 0..100 (rounded to 2 decimals) or null if not Completa
  criticalAlerts: CriticalAlertItem[];
  priorityZeroCriticalAlerts: CriticalAlertItem[];
}

export interface Category {
  id: string;
  name: string;
  weight: number; // For ghost client this can be 0
  questions: Question[];
}

export interface Question {
  id: string;
  text: string;
  type?: 'rating' | 'choice' | 'text'; // Default to 'rating' if undefined
  options?: string[];
}

export interface LogbookEntry {
  id: string;
  isla_id: string;
  isla_name: string;
  task_category: string;
  task_subcategory?: string;
  description: string;
  date: string;
  start_time: string;
  end_time?: string;
  status: 'scheduled' | 'in_progress' | 'completed';
  created_by: string;
  is_valid?: boolean;
  created_at: string;
}
