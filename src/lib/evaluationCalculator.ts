import type {
  AreaCalculationResult,
  AreaCalculationStatus,
  CategoryV3,
  CriticalAlertItem,
  EvaluationCalculationResult,
  GlobalEvaluationStatus,
  KpiCalculationResult
} from '../types';
import { categoriesV3, SURVEY_VERSION_V3 } from '../data/categories_v3';

export interface ResponseInputItem {
  question_id?: string;
  id?: string;
  value?: string | number | null;
  observation?: string | null;
  photoData?: string | null;
  photo_data?: string | null;
}

export type ResponsesInput = Record<string, ResponseInputItem> | ResponseInputItem[];

export interface NormalizedValuation {
  kind: 'unanswered' | 'na' | 'numeric';
  numericValue: number | null; // 1.0, 0.7, 0.4, 0.0
  scorePercent: number | null; // 100, 70, 40, 0
}

/**
 * Normaliza la valoración ingresada en el formulario o almacenada en BD.
 * - Vacío / null / undefined => 'unanswered' (NO equivale a 0)
 * - 'NA' / 'N/A' => 'na' (excluido del denominador, redistribuye peso dentro del área)
 * - 100 / 70 / 40 / 0 (o sus decimales 1 / 0.7 / 0.4 / 0) => 'numeric'
 */
export function normalizeValuation(raw: string | number | null | undefined): NormalizedValuation {
  if (raw === undefined || raw === null) {
    return { kind: 'unanswered', numericValue: null, scorePercent: null };
  }

  if (typeof raw === 'string') {
    const trimmed = raw.trim().toUpperCase();
    if (trimmed === '' || trimmed === 'SIN RESPUESTA') {
      return { kind: 'unanswered', numericValue: null, scorePercent: null };
    }
    if (trimmed === 'NA' || trimmed === 'N/A') {
      return { kind: 'na', numericValue: null, scorePercent: null };
    }
    const cleanNumStr = trimmed.endsWith('%') ? trimmed.slice(0, -1).trim() : trimmed;
    const parsed = Number(cleanNumStr);
    if (!Number.isFinite(parsed)) {
      return { kind: 'unanswered', numericValue: null, scorePercent: null };
    }
    const isPercentScale = trimmed.endsWith('%') || parsed > 1;
    const decimal = isPercentScale ? parsed / 100 : parsed;
    const percent = isPercentScale ? parsed : Number((parsed * 100).toFixed(2));
    return { kind: 'numeric', numericValue: decimal, scorePercent: percent };
  }

  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const decimal = raw > 1 ? raw / 100 : raw;
    const percent = raw > 1 ? raw : Number((raw * 100).toFixed(2));
    return { kind: 'numeric', numericValue: decimal, scorePercent: percent };
  }

  return { kind: 'unanswered', numericValue: null, scorePercent: null };
}

function toResponseMap(input: ResponsesInput): Record<string, ResponseInputItem> {
  if (!Array.isArray(input)) {
    return input || {};
  }
  const map: Record<string, ResponseInputItem> = {};
  for (const item of input) {
    if (!item) continue;
    const key = String(item.question_id || item.id || '').toLowerCase();
    if (key) {
      map[key] = item;
    }
  }
  return map;
}

/**
 * Motor de Cálculo — Matriz Maestra GEDALUMA v3.0
 * Implementa literalmente las fórmulas de `Simulador ponderado` y `Resumen de calculo`:
 *
 * Nivel KPI:
 *   peso_base[i] = peso_area[a] / total_kpis_activos[a]
 *   peso_aplicable[i] = isNumber(valoracion[i]) ? peso_base[i] : 0
 *   aporte_bruto[i] = isNumber(valoracion[i]) ? peso_base[i] * valoracion[i] : 0
 *
 * Nivel Área:
 *   respondidos[a] = COUNT(numéricos) + COUNT('N/A')
 *   peso_aplicable_area[a] = SUM(peso_aplicable[i])
 *   aporte_bruto_area[a] = SUM(aporte_bruto[i])
 *   estado_area[a]:
 *     - respondidos[a] !== total_kpis_activos[a] => "Pendiente"
 *     - peso_aplicable_area[a] === 0 => "Sin aplicables"
 *     - caso contrario => "Completa"
 *   Si estado_area[a] === "Completa":
 *     resultado_area[a] = aporte_bruto_area[a] / peso_aplicable_area[a]
 *     aporte_final_area[a] = peso_area[a] * resultado_area[a]
 *     aporte_final_kpi[i] = (aporte_bruto[i] / peso_aplicable_area[a]) * peso_area[a]
 *
 * Nivel Global:
 *   estado_global = "Completa" únicamente si las 7 áreas están "Completa"
 *   nota_final = SUM(aporte_final_area[A..G]) si estado_global === "Completa", de lo contrario null.
 *   NO existe penalización matemática automática por KPI crítico.
 */
export function calculateEvaluationV3(
  responsesInput: ResponsesInput,
  categoriesList: CategoryV3[] = categoriesV3
): EvaluationCalculationResult {
  const responseMap = toResponseMap(responsesInput);
  const areas: AreaCalculationResult[] = [];
  const criticalAlerts: CriticalAlertItem[] = [];

  let totalActiveKpis = 0;
  let totalAnsweredKpis = 0;

  for (const cat of categoriesList) {
    const activeKpis = cat.questions;
    const activeKpisCount = activeKpis.length;
    totalActiveKpis += activeKpisCount;

    const weightDecimal = cat.weightDecimal ?? cat.weight / 100;
    const baseWeight = activeKpisCount > 0 ? weightDecimal / activeKpisCount : 0;

    let numericAnsweredCount = 0;
    let naCount = 0;
    let applicableWeight = 0;
    let grossContribution = 0;

    const kpiResults: KpiCalculationResult[] = activeKpis.map((q) => {
      const resp =
        responseMap[q.id] ||
        responseMap[q.id.toLowerCase()] ||
        responseMap[q.code] ||
        responseMap[q.code.toLowerCase()];

      const rawValue = resp?.value;
      const norm = normalizeValuation(rawValue);

      const isNumeric = norm.kind === 'numeric' && norm.numericValue !== null;
      const isNA = norm.kind === 'na';
      const isAnswered = isNumeric || isNA;

      if (isNumeric) numericAnsweredCount += 1;
      if (isNA) naCount += 1;

      const kpiApplicableWeight = isNumeric ? baseWeight : 0;
      const kpiGrossContribution = isNumeric ? baseWeight * (norm.numericValue as number) : 0;

      applicableWeight += kpiApplicableWeight;
      grossContribution += kpiGrossContribution;

      // Recolectar alertas de KPIs críticos (sin penalización matemática adicional)
      if (q.isCritical && isNumeric && (norm.scorePercent === 0 || norm.scorePercent === 40)) {
        criticalAlerts.push({
          areaCode: cat.code,
          areaName: cat.name,
          kpiId: q.id,
          code: q.code,
          text: q.text,
          scorePercent: norm.scorePercent,
          severity: norm.scorePercent === 0 ? 'priority' : 'warning',
          observation: resp?.observation || 'Sin observación registrada',
          hasPhoto: Boolean(resp?.photoData || resp?.photo_data)
        });
      }

      return {
        kpiId: q.id,
        code: q.code,
        areaCode: cat.code,
        text: q.text,
        isCritical: q.isCritical,
        rawValue,
        numericValue: norm.numericValue,
        isNA,
        isAnswered,
        baseWeight,
        applicableWeight: kpiApplicableWeight,
        grossContribution: kpiGrossContribution,
        finalContribution: null
      };
    });

    const answeredCount = numericAnsweredCount + naCount;
    totalAnsweredKpis += answeredCount;

    let status: AreaCalculationStatus;
    if (answeredCount !== activeKpisCount) {
      status = 'Pendiente';
    } else if (applicableWeight === 0) {
      status = 'Sin aplicables';
    } else {
      status = 'Completa';
    }

    let areaResult: number | null = null;
    let areaResultPercent: number | null = null;
    let finalContribution: number | null = null;
    let finalContributionPercent: number | null = null;

    if (status === 'Completa' && applicableWeight > 0) {
      areaResult = grossContribution / applicableWeight;
      areaResultPercent = Number((areaResult * 100).toFixed(2));
      finalContribution = weightDecimal * areaResult;
      finalContributionPercent = Number((finalContribution * 100).toFixed(2));

      for (const kpi of kpiResults) {
        kpi.finalContribution = (kpi.grossContribution / applicableWeight) * weightDecimal;
      }
    }

    areas.push({
      areaId: cat.id,
      areaCode: cat.code,
      areaName: cat.name,
      weight: cat.weight,
      weightDecimal,
      activeKpisCount,
      answeredCount,
      numericAnsweredCount,
      naCount,
      applicableWeight,
      grossContribution,
      status,
      areaResult,
      areaResultPercent,
      finalContribution,
      finalContributionPercent,
      kpis: kpiResults
    });
  }

  const completedAreasCount = areas.filter((a) => a.status === 'Completa').length;
  const globalStatus: GlobalEvaluationStatus =
    areas.length > 0 && completedAreasCount === areas.length ? 'Completa' : 'Pendiente';

  let finalScoreDecimal: number | null = null;
  let finalScorePercent: number | null = null;

  if (globalStatus === 'Completa') {
    finalScoreDecimal = areas.reduce((sum, a) => sum + (a.finalContribution ?? 0), 0);
    finalScorePercent = Number((finalScoreDecimal * 100).toFixed(2));
  }

  const priorityZeroCriticalAlerts = criticalAlerts.filter((a) => a.severity === 'priority');

  return {
    surveyVersion: SURVEY_VERSION_V3,
    areas,
    totalActiveKpis,
    totalAnsweredKpis,
    completedAreasCount,
    globalStatus,
    finalScoreDecimal,
    finalScorePercent,
    criticalAlerts,
    priorityZeroCriticalAlerts
  };
}

/**
 * Regla Opción B (confirmada por usuario):
 * - Fotografía OBLIGATORIA en 100%, 70%, 40% y 0% para áreas A, B, C, D y F.
 * - Fotografía OPCIONAL en N/A (todas las áreas) y en toda el área E y G.
 */
export function isPhotoMandatoryForResponse(
  areaCode: string,
  kpiCode: string,
  value: string | number | null | undefined
): boolean {
  const norm = normalizeValuation(value);
  if (norm.kind !== 'numeric') return false; // N/A o sin responder -> nunca obligatoria

  const upperArea = (areaCode || '').toUpperCase();
  const upperKpi = (kpiCode || '').toUpperCase();
  if (upperArea === 'E' || upperArea === 'G' || upperKpi.startsWith('E') || upperKpi.startsWith('G')) {
    return false;
  }

  return true;
}

const LEGACY_ONLY_QUESTION_IDS = new Set([
  'a12',
  'a13',
  'b8',
  'b9',
  'c8',
  'c9',
  'e3',
  'e4',
  'e5',
  'f6',
  'f7',
  'g8',
  'g9',
  'g10'
]);

/**
 * Detecta si una evaluación histórica pertenece a la encuesta archivada v2.0
 * para proteger su visualización y exportación PDF sin romper integridad referencial.
 */
export function isLegacyEvaluation(evaluation: any, responses: any[] = []): boolean {
  if (evaluation?.survey_version === SURVEY_VERSION_V3) return false;
  if (evaluation?.survey_version === 'v2.0' || evaluation?.survey_version === 'v2.0-archived') return true;
  if (!Array.isArray(responses) || responses.length === 0) return false;

  return responses.some((r) => {
    const qid = String(r?.question_id || r?.id || '').toLowerCase();
    return LEGACY_ONLY_QUESTION_IDS.has(qid);
  });
}
