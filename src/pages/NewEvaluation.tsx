import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { mockIslas, mockEmployees, categories, ghostCategories, calculateGhostKPI, getStoredIslaEmployeeMap, SURVEY_VERSION_V3 } from '../data/mock';
import { Camera, ChevronRight, Check, Loader2, Award, Package, UserCheck, AlertTriangle } from 'lucide-react';
import SignatureCanvas from 'react-signature-canvas';
import { supabase } from '../lib/supabase';
import { generatePDF } from '../lib/pdfGenerator';
import { calculateEvaluationV3, isPhotoMandatoryForResponse } from '../lib/evaluationCalculator';
import { ProductCatalogModal } from '../components/ProductCatalogModal';

export function NewEvaluation() {
  const { user } = useAuth();
  
  // Header variables
  const [selectedIsla, setSelectedIsla] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [customEmployeeName, setCustomEmployeeName] = useState('');
  const [auditorType, setAuditorType] = useState('');
  const [customAuditorName, setCustomAuditorName] = useState('');
  const [visitDate, setVisitDate] = useState(new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState('Mañana (10am - 12h30)');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  
  const [step, setStep] = useState(0); 
  const [responses, setResponses] = useState<Record<string, { 
    value?: string | number; 
    score?: number; 
    photo?: string;
    photoData?: string;
    observation?: string;
  }>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [employees, setEmployees] = useState<any[]>(mockEmployees.filter(e => !e.name.toLowerCase().includes('susana')));
  
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const { data, error } = await supabase.from('employees').select('*');
        if (!error && data && data.length > 0) {
          setEmployees(data.filter((e: any) => !e.name.toLowerCase().includes('susana')));
        }
      } catch (err) {
        console.warn('V3 tables might not exist yet', err);
      }
    };
    fetchEmployees();
  }, []);
  
  const evalSigRef = useRef<SignatureCanvas>(null);

  const [showCatalogModal, setShowCatalogModal] = useState(false);
  const searchParams = new URLSearchParams(window.location.search);
  const isGhostModeParam = searchParams.get('mode') === 'ghost' || searchParams.get('role') === 'ghost';
  const hasDirectMode = isGhostModeParam || searchParams.has('isla') || searchParams.has('employee');

  const [entryMode, setEntryMode] = useState<'selection' | 'form'>(hasDirectMode ? 'form' : 'selection');
  const isGhost = user?.role === 'ghost' || isGhostModeParam;
  const activeCategories = isGhost ? ghostCategories : categories;

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIsla) {
      alert('Por favor selecciona la isla evaluada.');
      return;
    }
    if (!isGhost && (!selectedEmployee || !auditorType)) {
      alert('Por favor completa todos los datos de cabecera de auditoría.');
      return;
    }

    // Record start time from system
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setStartTime(nowTime);

    setStep(1);
  };

  const handleAnswer = (qId: string, value: string | number) => {
    setResponses(prev => ({
      ...prev,
      [qId]: { ...prev[qId], value, score: typeof value === 'number' ? value : undefined }
    }));
  };

  const handleObservation = (qId: string, observation: string) => {
    setResponses(prev => ({
      ...prev,
      [qId]: { ...prev[qId], observation }
    }));
  };

  const handlePhoto = (qId: string, file: File) => {
    const url = URL.createObjectURL(file);
    
    // Compress and convert to base64 for DB
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        let scaleSize = 1;
        if (img.width > MAX_WIDTH) {
          scaleSize = MAX_WIDTH / img.width;
        }
        canvas.width = img.width * scaleSize;
        canvas.height = img.height * scaleSize;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL('image/jpeg', 0.6);
        
        setResponses(prev => ({
          ...prev,
          [qId]: { ...prev[qId], photo: url, photoData: base64 }
        }));
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // KPI Calculation for Ghost Client & Matriz Maestra v3.0
  const ghostKPI = isGhost ? calculateGhostKPI(responses) : null;
  const v3Calc = !isGhost ? calculateEvaluationV3(responses, categories) : null;

  const calculateScore = (): number | null => {
    if (isGhost) {
      return ghostKPI ? ghostKPI.percentage : 0;
    }
    return v3Calc ? v3Calc.finalScorePercent : null;
  };

  const getInterpretation = (score: number | null) => {
    if (isGhost && ghostKPI) {
      return { 
        text: `${ghostKPI.rango} | ${ghostKPI.bono}`, 
        color: ghostKPI.color,
        action: ghostKPI.accion
      };
    }
    if (score === null) {
      return { text: 'Evaluación Pendiente', color: '#64748b', action: 'Complete las 7 áreas (al menos 1 KPI aplicable por área) para emitir nota final' };
    }
    if (score >= 90) return { text: 'Isla Excelente', color: '#009C48', action: 'Mantener estándar' };
    if (score >= 80) return { text: 'Isla Buena', color: '#0284c7', action: 'Supervisión regular' };
    if (score >= 70) return { text: 'Isla en mejora', color: '#f7b500', action: 'Plan de acción' };
    return { text: 'Isla crítica', color: 'var(--danger)', action: 'Auditoría urgente' };
  };

  const handleFinish = async () => {
    const finalScoreVal = calculateScore();
    if (!isGhost && (!v3Calc || v3Calc.globalStatus !== 'Completa' || finalScoreVal === null)) {
      alert('No se puede guardar ni emitir nota final: las 7 áreas deben estar en estado "Completa" (ningún KPI pendiente y al menos 1 KPI aplicable en cada área).');
      return;
    }

    setIsSaving(true);
    let savedEvalRecord: any = null;

    try {
      const autoEndTime = endTime || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const finalScore = finalScoreVal ?? 0;
      const interpretation = getInterpretation(finalScore);
      const isla = mockIslas.find(i => i.id === selectedIsla);
      
      const employeeObj = employees.find(e => e.id === selectedEmployee || e.name === selectedEmployee);
      const evaluatedName = selectedEmployee || customEmployeeName.trim() || employeeObj?.name || 'No especificada';

      const auditorName = isGhost ? (user?.name || 'Cliente Fantasma') : 
                          (auditorType === 'supervisor' ? 'Supervisor Richard' : 
                          auditorType === 'fernando' ? 'Fernando Brito' : 
                          auditorType === 'marcia' ? 'Marcia Quintana' : 
                          customAuditorName);

      const areaResultsSummary = v3Calc ? v3Calc.areas.map(a => ({
        areaCode: a.areaCode,
        areaName: a.areaName,
        weight: a.weight,
        activeKpisCount: a.activeKpisCount,
        answeredCount: a.answeredCount,
        naCount: a.naCount,
        status: a.status,
        areaResultPercent: a.areaResultPercent,
        finalContributionPercent: a.finalContributionPercent
      })) : null;

      const formResponsesArr = activeCategories.flatMap(cat => {
        const qArr = cat.questions.map(q => ({
          question_id: q.id,
          question_text: q.text,
          value: String(responses[q.id]?.value ?? ''),
          observation: responses[q.id]?.observation || null,
          photo_data: responses[q.id]?.photoData || null
        }));
        if (responses[cat.id]?.observation || responses[cat.id]?.photoData) {
          qArr.push({
            question_id: cat.id,
            question_text: `[Evidencia General] ${cat.name}`,
            value: 'Evidencia adjunta',
            observation: responses[cat.id]?.observation || null,
            photo_data: responses[cat.id]?.photoData || null
          });
        }
        return qArr;
      });
                          
      // 1. Guardar en Supabase con fallback local
      try {
        const insertPayload: any = {
          isla_id: selectedIsla,
          isla_name: isla?.name || 'Desconocida',
          evaluator_name: auditorName,
          evaluator_role: isGhost ? 'ghost' : user?.role,
          evaluated_employee: evaluatedName,
          total_score: finalScore,
          status: interpretation.text
        };

        if (!isGhost) {
          insertPayload.survey_version = SURVEY_VERSION_V3;
          insertPayload.global_status = v3Calc?.globalStatus || 'Completa';
          insertPayload.area_results = areaResultsSummary;
          insertPayload.critical_alerts = v3Calc?.criticalAlerts || [];
        }
        if (auditorType) insertPayload.auditor_type = auditorType;
        if (timeSlot) insertPayload.time_slot = timeSlot;
        if (startTime) insertPayload.start_time = startTime;
        if (autoEndTime) insertPayload.end_time = autoEndTime;

        const { data: evalData, error: evalError } = await supabase
          .from('evaluations')
          .insert([insertPayload])
          .select()
          .single();

        if (evalError) {
          console.warn("Supabase evaluations insert warning, reintentando payload básico:", evalError);
          const { data: retryData, error: retryError } = await supabase
            .from('evaluations')
            .insert([{
              isla_id: selectedIsla,
              isla_name: isla?.name || 'Desconocida',
              evaluator_name: auditorName,
              evaluator_role: isGhost ? 'ghost' : user?.role,
              evaluated_employee: evaluatedName,
              total_score: finalScore,
              status: interpretation.text
            }])
            .select()
            .single();

          if (retryError) {
            const causeMsg = retryError.message || retryError.details || retryError.hint || JSON.stringify(retryError);
            throw new Error(`Error en Tabla evaluations: ${causeMsg} (Código DB: ${retryError.code || 'N/A'})`);
          }
          savedEvalRecord = {
            ...retryData,
            survey_version: !isGhost ? SURVEY_VERSION_V3 : undefined,
            area_results: areaResultsSummary,
            critical_alerts: v3Calc?.criticalAlerts || []
          };
        } else {
          savedEvalRecord = evalData;
        }

        // Guardar respuestas en Supabase
        if (savedEvalRecord && savedEvalRecord.id) {
          const responsesToInsert = formResponsesArr.map(r => ({
            evaluation_id: savedEvalRecord.id,
            ...r
          }));

          const { error: respError } = await supabase
            .from('responses')
            .insert(responsesToInsert);

          if (respError) {
            console.warn("Error guardando respuestas individuales en Supabase:", respError);
            const causeMsg = respError.message || respError.details || respError.hint || JSON.stringify(respError);
            throw new Error(`Error en Tabla responses: ${causeMsg} (Código DB: ${respError.code || 'N/A'})`);
          }
        }

        alert('✅ Evaluación v3.0 guardada exitosamente en la base de datos Supabase.');

      } catch (dbError: any) {
        const errorCause = dbError.message || dbError.details || dbError.hint || String(dbError);
        console.error("Error conectando con Supabase:", dbError);
        
        savedEvalRecord = {
          id: `eval_offline_${Date.now()}`,
          isla_id: selectedIsla,
          isla_name: isla?.name || 'Desconocida',
          evaluator_name: auditorName,
          evaluator_role: isGhost ? 'ghost' : user?.role,
          evaluated_employee: evaluatedName,
          auditor_type: auditorType || null,
          time_slot: timeSlot || null,
          start_time: startTime || null,
          end_time: autoEndTime || null,
          date: visitDate || new Date().toISOString().split('T')[0],
          total_score: finalScore,
          status: interpretation.text,
          survey_version: !isGhost ? SURVEY_VERSION_V3 : undefined,
          global_status: !isGhost ? (v3Calc?.globalStatus || 'Completa') : 'Completa',
          area_results: areaResultsSummary,
          critical_alerts: v3Calc?.criticalAlerts || [],
          responses: formResponsesArr,
          created_at: new Date().toISOString()
        };

        const existingOffline = JSON.parse(localStorage.getItem('gedaluma_offline_evaluations') || '[]');
        localStorage.setItem('gedaluma_offline_evaluations', JSON.stringify([savedEvalRecord, ...existingOffline]));

        alert(`⚠️ NOTA: La evaluación fue guardada en el respaldo local del navegador para no perder tu información.\n\n📌 CAUSA DEL ERROR AL GUARDAR EN SUPABASE:\n${errorCause}`);
      }

      // Preguntar por PDF
      const wantsPDF = window.confirm('¿Desea generar y descargar el documento PDF en este momento?');
      
      if (wantsPDF && savedEvalRecord) {
        let evalDataSig = undefined;
        if (evalSigRef.current && !evalSigRef.current.isEmpty()) {
          evalDataSig = evalSigRef.current.getCanvas().toDataURL('image/png');
        }

        generatePDF(savedEvalRecord, formResponsesArr, evalDataSig);
      }
      
      if (user?.role === 'admin') {
        window.location.href = '/dashboard';
      } else {
        window.location.href = '/evaluate';
      }
    } catch (error: any) {
      console.error("Error en flujo de guardado:", error);
      alert(`Ocurrió un detalle al procesar la evaluación: ${error?.message || String(error)}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleNextStep = () => {
    for (const cat of activeCategories) {
      for (const q of cat.questions) {
        if ((q as any).type === 'text') continue; // Optional / qualitative (ghost)

        const resp = responses[q.id];
        if (!resp || resp.value === undefined || resp.value === '') {
          alert(`Evaluación pendiente: falta responder el indicador "${q.text}" (${cat.name}).\nLos KPIs sin responder NO equivalen a cero.`);
          return;
        }

        if (!isGhost) {
          const val = resp.value;
          const isCritical = Boolean((q as any).isCritical);

          // Validaciones de texto obligatorias según valoración
          if (!resp.observation || resp.observation.trim() === '') {
            if (val === 'NA' || val === 'N/A') {
              alert(`Para la opción "N/A - No aplica", es obligatorio registrar la "Justificación escrita".\nFalta en: "${q.text}".`);
            } else if (val === 100 || val === '100') {
              alert(`Para la calificación "100% - Cumple estándar GEDALUMA", es obligatorio registrar la "Observación".\nFalta en: "${q.text}".`);
            } else if (val === 70 || val === '70') {
              const fieldLabel = isCritical ? 'hallazgo (KPI Crítico)' : 'observación / desviación breve';
              alert(`Para la calificación "70% - Cumplimiento alto", es obligatorio registrar el campo de ${fieldLabel}.\nFalta en: "${q.text}".`);
            } else if (val === 40 || val === '40') {
              alert(`Para la calificación "40% - Cumplimiento bajo", es obligatorio registrar la "Observación y acción correctiva".\nFalta en: "${q.text}".`);
            } else if (val === 0 || val === '0') {
              const extraCrit = isCritical ? ' y plan de acción prioritaria (KPI Crítico)' : '';
              alert(`Para la calificación "0% - No cumple", es obligatorio registrar la "Observación y acción correctiva"${extraCrit}.\nFalta en: "${q.text}".`);
            }
            return;
          }

          // Regla Opción B: Fotografía obligatoria en 100%, 70%, 40%, 0% para áreas A, B, C, D y F; opcional en N/A y áreas E y G
          const photoRequired = isPhotoMandatoryForResponse(cat.id, q.code || q.id, val);
          if (photoRequired && !resp.photoData) {
            const valLabel = typeof val === 'number' ? `${val}%` : val;
            alert(`Para la calificación "${valLabel}" en el área ${cat.id}, es OBLIGATORIO subir 1 FOTOGRAFÍA de evidencia.\nFalta en: "${q.text}".`);
            return;
          }
        }
      }
    }

    // Bloqueo estricto v3.0: si alguna área queda "Sin aplicables" (todos los KPIs del área en N/A) o "Pendiente", NO emitir nota final
    if (!isGhost && v3Calc) {
      const nonApplicableAreas = v3Calc.areas.filter(a => a.status === 'Sin aplicables');
      if (nonApplicableAreas.length > 0) {
        const names = nonApplicableAreas.map(a => a.areaName).join('\n• ');
        alert(`⛔ NO SE PUEDE EMITIR NOTA FINAL:\n\nLas siguientes áreas tienen todos sus KPIs marcados como N/A ("Sin aplicables"):\n• ${names}\n\nDebe evaluarse al menos 1 KPI con puntuación (100%, 70%, 40% o 0%) en cada una de las 7 áreas.`);
        return;
      }

      if (v3Calc.globalStatus !== 'Completa' || v3Calc.finalScorePercent === null) {
        alert('⛔ La evaluación aún tiene áreas en estado "Pendiente". Completa las 7 áreas para emitir la nota final.');
        return;
      }
    }

    // Automatically record end time from system
    const autoEndTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setEndTime(autoEndTime);

    setStep(2);
  };

  return (
    <div className="container" style={{ maxWidth: '900px', paddingBottom: '60px' }}>
      <ProductCatalogModal 
        isOpen={showCatalogModal}
        onClose={() => setShowCatalogModal(false)}
      />

      <header className="flex justify-between items-center header-flex-mobile" style={{ marginBottom: '32px', paddingBottom: '16px', borderBottom: '1px solid var(--border-color)' }}>
        <div>
          <h1 className="text-2xl">{isGhost ? 'Módulo Cliente Fantasma GEDALUMA' : 'Panel Operativo de Evaluaciones e Inventarios'}</h1>
          <p className="text-muted">Evaluador / Supervisor: {user?.name}</p>
        </div>
      </header>

      {/* SELECCIÓN INICIAL DE PROCESO PARA EL EVALUADOR */}
      {step === 0 && entryMode === 'selection' && (
        <div className="card" style={{ maxWidth: '780px', margin: '0 auto', textAlign: 'center', padding: '32px 20px' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#009C48', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Portal Operativo GEDALUMA
          </span>
          <h2 className="text-2xl font-bold mt-2 mb-2" style={{ color: 'var(--text-primary)' }}>
            Selecciona la Gestión a Realizar
          </h2>
          <p className="text-muted mb-8" style={{ fontSize: '0.9rem' }}>
            Escoge entre Evaluación de Auditoría Interna, Evaluación de Cliente Fantasma o Conteo de Inventario:
          </p>

          <div className="grid grid-cols-3 gap-4">
            <button
              onClick={() => setEntryMode('form')}
              className="btn hover-lift"
              style={{
                padding: '20px 12px',
                borderRadius: '14px',
                border: '2px solid #009C48',
                background: 'rgba(0, 156, 72, 0.05)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
                textAlign: 'center'
              }}
            >
              <Award size={38} style={{ color: '#009C48' }} />
              <div>
                <h3 className="font-bold text-base" style={{ margin: 0, color: '#009C48' }}>📋 Evaluación</h3>
                <p className="text-muted" style={{ fontSize: '0.78rem', marginTop: '4px' }}>
                  Auditoría interna de desempeño e isla
                </p>
              </div>
            </button>

            <Link
              to="/evaluate?mode=ghost"
              className="btn hover-lift"
              style={{
                padding: '20px 12px',
                borderRadius: '14px',
                border: '2px solid #f7b500',
                background: 'rgba(247, 181, 0, 0.06)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '10px',
                textDecoration: 'none',
                textAlign: 'center'
              }}
            >
              <UserCheck size={38} style={{ color: '#b48200' }} />
              <div>
                <h3 className="font-bold text-base" style={{ margin: 0, color: '#b48200' }}>🕵️ Cliente Fantasma</h3>
                <p className="text-muted" style={{ fontSize: '0.78rem', marginTop: '4px' }}>
                  Evaluación de experiencia de compra y bonos
                </p>
              </div>
            </Link>

            <Link
              to="/inventory/new"
              className="btn hover-lift"
              style={{
                padding: '20px 12px',
                borderRadius: '14px',
                border: '2px solid #0284c7',
                background: 'rgba(2, 132, 199, 0.05)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '10px',
                textDecoration: 'none',
                textAlign: 'center'
              }}
            >
              <Package size={38} style={{ color: '#0284c7' }} />
              <div>
                <h3 className="font-bold text-base" style={{ margin: 0, color: '#0284c7' }}>📦 Inventario</h3>
                <p className="text-muted" style={{ fontSize: '0.78rem', marginTop: '4px' }}>
                  Conteo físico vs sistema y montos PVP ($)
                </p>
              </div>
            </Link>
          </div>
        </div>
      )}

      {/* STEP 0: CHECKLIST MAESTRO / CABECERA */}
      {step === 0 && entryMode === 'form' && (
        <div className="card" style={{ maxWidth: '650px', margin: '0 auto' }}>
          <div className="flex justify-between items-center mb-4">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Award size={24} style={{ color: '#009C48' }} />
              <h2 className="text-xl">Variables de Cabecera (Checklist Maestro)</h2>
            </div>
            {!hasDirectMode && (
              <button 
                type="button" 
                onClick={() => setEntryMode('selection')}
                className="btn btn-ghost text-muted"
                style={{ fontSize: '0.82rem' }}
              >
                ← Cambiar opción
              </button>
            )}
          </div>

          <form onSubmit={handleStart} className="flex flex-col gap-4">
            <div className="form-group">
              <label className="form-label">Isla evaluada *</label>
              <select 
                className="form-control"
                value={selectedIsla}
                onChange={(e) => setSelectedIsla(e.target.value)}
                required
              >
                <option value="" disabled>Seleccione una isla...</option>
                {mockIslas.map(isla => (
                  <option key={isla.id} value={isla.id}>ISLA {isla.name} - {isla.location}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Fecha de la visita *</label>
              <input 
                type="date" 
                className="form-control" 
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                required
              />
            </div>

            {/* SECCIÓN HORARIO DE VISITA (CLIENTE FANTASMA) */}
            {isGhost && (
              <div className="form-group">
                <label className="form-label">Horario de Visita *</label>
                <select 
                  className="form-control"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  required
                >
                  <option value="Mañana (10am - 12h30)">Mañana (10am - 12h30)</option>
                  <option value="Mediodía (12h30-14h00)">Mediodía (12h30-14h00)</option>
                  <option value="Tarde (14h00-17h30)">Tarde (14h00-17h30)</option>
                </select>
              </div>
            )}

            {/* AVISO HORA AUTOMÁTICA DE SISTEMA */}
            {isGhost && (
              <div className="form-group" style={{ background: 'rgba(0, 156, 72, 0.08)', padding: '14px', borderRadius: '8px', border: '1px solid rgba(0, 156, 72, 0.2)' }}>
                <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#009C48', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  ⏱️ Registro de Hora Automático por el Sistema
                </span>
                <p className="text-muted" style={{ fontSize: '0.82rem', marginTop: '4px' }}>
                  La hora exacta de inicio y finalización será capturada automáticamente por la plataforma al avanzar y guardar la evaluación.
                </p>
              </div>
            )}

            {isGhost && (
              <div className="form-group">
                <label className="form-label">Nombre del Evaluador *</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={customAuditorName || user?.name || ''}
                  onChange={(e) => setCustomAuditorName(e.target.value)}
                  placeholder="Nombre completo del evaluador"
                  required
                />
              </div>
            )}

            {!isGhost && (
              <div className="form-group">
                <label className="form-label">Nombre del Evaluador *</label>
                <select 
                  className="form-control"
                  value={auditorType}
                  onChange={(e) => setAuditorType(e.target.value)}
                  required
                >
                  <option value="" disabled>Seleccione el evaluador...</option>
                  <option value="supervisor">Supervisor (Richard)</option>
                  <option value="fernando">Fernando Brito</option>
                  <option value="marcia">Marcia Quintana</option>
                  <option value="otro">Otra persona (Ingresar nombre)</option>
                </select>
              </div>
            )}

            {!isGhost && auditorType === 'otro' && (
              <div className="form-group">
                <label className="form-label">Nombre del Evaluador Manual *</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={customAuditorName}
                  onChange={(e) => setCustomAuditorName(e.target.value)}
                  placeholder="Ej. María López"
                  required
                />
              </div>
            )}

            {/* DESPLEGABLE DE EMPLEADOS FILTRADOS POR LA ISLA SELECCIONADA */}
            <div className="form-group">
              <label className="form-label font-bold">
                Empleado / Vendedora a Evaluar {isGhost ? '(Opcional)' : '*'}
              </label>
              <select 
                className="form-control"
                value={selectedEmployee}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedEmployee(val);
                  if (val !== 'otro') {
                    setCustomEmployeeName(val);
                  } else {
                    setCustomEmployeeName('');
                  }
                }}
                required={!isGhost}
                disabled={!selectedIsla}
              >
                {!selectedIsla ? (
                  <option value="" disabled>-- Primero seleccione una isla evaluada --</option>
                ) : (
                  <>
                    <option value="">
                      {isGhost ? '-- No identificada / No especificada (Opcional) --' : 'Seleccione la empleada de esta isla...'}
                    </option>

                    {/* Empleados oficialmente asignados a la isla seleccionada */}
                    {(getStoredIslaEmployeeMap()[selectedIsla] || []).map(empName => (
                      <option key={empName} value={empName}>
                        👤 {empName}
                      </option>
                    ))}

                    <option value="otro">-- Otra empleada (Ingresar nombre manualmente) --</option>
                  </>
                )}
              </select>
            </div>

            {(selectedEmployee === 'otro' || isGhost) && (
              <div className="form-group">
                <label className="form-label">Escribir nombre de la empleada (Ingreso manual)</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={customEmployeeName}
                  onChange={(e) => setCustomEmployeeName(e.target.value)}
                  placeholder="Ej. Shirley Reyes (Dejar en blanco si no se conoce el nombre)"
                />
              </div>
            )}

            <button type="submit" className="btn btn-primary hover-lift" style={{ marginTop: '16px', background: '#009C48', borderColor: '#009C48', justifyContent: 'center' }}>
              Iniciar Cuestionario <ChevronRight size={20} />
            </button>
          </form>
        </div>
      )}

      {/* STEP 1: CUESTIONARIO DE EVALUACIÓN CON CATEGORÍAS */}
      {step === 1 && (
        <div className="card">
          <div className="flex justify-between items-center mb-6 flex-wrap gap-3" style={{ paddingBottom: '16px', borderBottom: '1px solid var(--border-color)' }}>
            <div>
              <h2 className="text-xl font-bold">{isGhost ? 'Protocolo Cliente Fantasma GEDALUMA' : 'Matriz Maestra de Evaluación GEDALUMA v3.0'}</h2>
              <p className="text-muted" style={{ fontSize: '0.88rem' }}>
                {isGhost
                  ? 'Responda objetivamente cada ítem. Los marcados como NE o N/A se excluyen del denominador.'
                  : '7 áreas (100%) | 42 KPIs activos. N/A redistribuye peso dentro del área; KPIs sin responder no equivalen a 0%.'}
              </p>
            </div>
            
            <div style={{ textAlign: 'right' }}>
              <span className="text-muted" style={{ fontSize: '0.9rem', fontWeight: 700, display: 'block' }}>
                Progreso: {isGhost
                  ? `${Object.keys(responses).length} / ${activeCategories.reduce((acc, cat) => acc + cat.questions.length, 0)}`
                  : `${v3Calc?.totalAnsweredKpis || 0} / ${v3Calc?.totalActiveKpis || 42} KPIs`}
              </span>
              {!isGhost && v3Calc && (
                <span style={{
                  display: 'inline-block',
                  marginTop: '4px',
                  padding: '2px 10px',
                  borderRadius: '12px',
                  fontSize: '0.76rem',
                  fontWeight: 800,
                  background: v3Calc.globalStatus === 'Completa' ? 'rgba(0, 156, 72, 0.14)' : 'rgba(245, 158, 11, 0.16)',
                  color: v3Calc.globalStatus === 'Completa' ? '#009C48' : '#b45309'
                }}>
                  Estado Global: {v3Calc.globalStatus} ({v3Calc.completedAreasCount}/7 áreas)
                </span>
              )}
            </div>
          </div>

          {/* Panel de alertas prioritarias en tiempo real (KPIs críticos en 0%) */}
          {!isGhost && v3Calc && v3Calc.priorityZeroCriticalAlerts.length > 0 && (
            <div style={{
              marginBottom: '20px',
              padding: '14px 16px',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '2px solid #ef4444',
              borderRadius: '10px',
              color: '#991b1b'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 900, fontSize: '0.92rem', marginBottom: '6px' }}>
                <AlertTriangle size={18} />
                BANDERA DE ACCIÓN PRIORITARIA: {v3Calc.priorityZeroCriticalAlerts.length} KPI(s) Crítico(s) calificado(s) en 0%
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.83rem' }}>
                {v3Calc.priorityZeroCriticalAlerts.map(a => (
                  <li key={a.kpiId}><strong>[{a.code}]</strong> {a.text}</li>
                ))}
              </ul>
              <p style={{ margin: '6px 0 0 0', fontSize: '0.78rem', opacity: 0.9 }}>
                Sin penalización matemática automática adicional; requiere acción correctiva inmediata y seguimiento prioritario.
              </p>
            </div>
          )}

          {/* Tarjeta flotante de resumen en tiempo real para Cliente Fantasma */}
          {isGhost && ghostKPI && (
            <div className="glass-panel" style={{ 
              marginBottom: '24px', 
              padding: '16px 20px', 
              background: 'linear-gradient(135deg, rgba(0, 156, 72, 0.08) 0%, rgba(247, 181, 0, 0.08) 100%)',
              border: `1px solid ${ghostKPI.color}`,
              borderRadius: '12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)' }}>
                  KPI Cliente Fantasma en Tiempo Real (Hora inicio: {startTime})
                </span>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: ghostKPI.color }}>
                  {ghostKPI.percentage}% <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>({ghostKPI.puntosObtenidos} / {ghostKPI.puntosMaximos} pts evaluables)</span>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <span style={{ 
                  display: 'inline-block', padding: '4px 10px', borderRadius: '12px', 
                  fontSize: '0.8rem', fontWeight: 700, background: ghostKPI.color, color: '#fff' 
                }}>
                  {ghostKPI.bono}
                </span>
                <p style={{ fontSize: '0.82rem', marginTop: '4px', color: 'var(--text-secondary)' }}>
                  Acción: {ghostKPI.accion}
                </p>
              </div>
            </div>
          )}

          {/* RENDERING CATEGORIES & QUESTIONS */}
          <div className="flex flex-col gap-8">
            {activeCategories.map((cat) => {
              const areaCalc = !isGhost && v3Calc ? v3Calc.areas.find(a => a.areaCode === cat.id) : null;
              const areaStatusColor = areaCalc?.status === 'Completa'
                ? '#009C48'
                : areaCalc?.status === 'Sin aplicables'
                  ? '#dc2626'
                  : '#b45309';

              return (
                <div key={cat.id} className="evaluation-category-box" style={{ padding: '20px', border: areaCalc?.status === 'Sin aplicables' ? '2px solid #ef4444' : '1px solid var(--border-color)', borderRadius: '12px', background: 'var(--surface-color)', maxWidth: '100%', overflow: 'hidden' }}>
                  {/* CATEGORY HEADER */}
                  <div style={{ marginBottom: '16px', paddingBottom: '10px', borderBottom: '1px solid var(--border-color)' }}>
                    <h3 className="text-xl font-bold flex-wrap" style={{ margin: 0, color: '#009C48', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                      <span style={{ maxWidth: '100%', wordBreak: 'normal', overflowWrap: 'break-word' }}>{cat.name}</span>
                      {!isGhost && areaCalc && (
                        <div className="flex items-center gap-2 flex-wrap" style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                          <span style={{ padding: '2px 8px', borderRadius: '6px', background: 'var(--bg-color)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
                            Peso: {cat.weight}% ({cat.questions.length} KPIs · {(cat.weight / cat.questions.length).toFixed(2)}%/KPI)
                          </span>
                          <span style={{ padding: '2px 8px', borderRadius: '6px', background: `${areaStatusColor}18`, color: areaStatusColor, border: `1px solid ${areaStatusColor}55` }}>
                            {areaCalc.status} ({areaCalc.answeredCount}/{areaCalc.activeKpisCount})
                          </span>
                          {areaCalc.status === 'Completa' && areaCalc.areaResultPercent !== null && areaCalc.finalContributionPercent !== null && (
                            <span style={{ padding: '2px 8px', borderRadius: '6px', background: 'rgba(0, 156, 72, 0.12)', color: '#009C48' }}>
                              Área: {areaCalc.areaResultPercent.toFixed(2)}% | Aporte: {areaCalc.finalContributionPercent.toFixed(2)}%
                            </span>
                          )}
                        </div>
                      )}
                    </h3>

                    {!isGhost && areaCalc?.status === 'Sin aplicables' && (
                      <div style={{ marginTop: '10px', padding: '10px 12px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#b91c1c', fontSize: '0.82rem', fontWeight: 700 }}>
                        ⛔ Área en estado "Sin aplicables": todos los KPIs fueron marcados como N/A. Según la Matriz v3.0, no se puede emitir nota final si un área queda sin indicadores aplicables.
                      </div>
                    )}
                  </div>

                  {/* PREGUNTAS DE LA CATEGORÍA */}
                  {cat.questions.map((q: any, idx: number) => {
                    const questionCode = !isGhost ? (q.code || `${cat.id}${idx + 1}`) : q.code || `P${idx + 1}`;
                    const currentVal = responses[q.id]?.value;
                    const isPhotoRequired = !isGhost && isPhotoMandatoryForResponse(cat.id, questionCode, currentVal);
                    const isPhotoExempt = !isPhotoRequired;
                    
                    return (
                      <div key={q.id} className="flex flex-col gap-3 evaluation-question-item" style={{ marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px dashed var(--border-color)', maxWidth: '100%' }}>
                        <div className="flex justify-between items-start gap-2 flex-wrap">
                          <p style={{ fontWeight: 700, fontSize: '1rem', lineHeight: 1.45, wordBreak: 'normal', overflowWrap: 'break-word', margin: 0, flex: 1 }}>
                            <span style={{ color: '#009C48', fontWeight: 800, marginRight: '6px' }}>{questionCode}.</span>
                            {q.text.startsWith(questionCode) ? q.text.replace(`${questionCode}.`, '').trim() : q.text}
                          </p>
                          {!isGhost && q.baseWeight && (
                            <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', fontWeight: 600, whiteSpace: 'nowrap', background: 'var(--bg-color)', padding: '2px 7px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                              Peso base: {Number(q.baseWeight).toFixed(2)}%
                            </span>
                          )}
                        </div>

                        {/* EVALUACIÓN AUDITORÍA V3: 5 OPCIONES DE VALORACIÓN CON RÚBRICAS ESPECÍFICAS */}
                        {!isGhost && q.type !== 'text' && (
                          <div className="flex flex-col gap-2 mt-2">
                            {/* ALERTA VISUAL DE INDICADOR CRÍTICO */}
                            {q.isCritical && (
                              <div style={{
                                padding: '6px 12px',
                                borderRadius: '8px',
                                background: currentVal === 0 ? '#dc2626' : 'rgba(239, 68, 68, 0.1)',
                                border: '1px solid #ef4444',
                                color: currentVal === 0 ? '#ffffff' : '#b91c1c',
                                fontWeight: 800,
                                fontSize: '0.8rem',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                alignSelf: 'flex-start',
                                marginBottom: '4px'
                              }}>
                                {currentVal === 0
                                  ? '🚨 ACCIÓN PRIORITARIA ACTIVADA — KPI CRÍTICO EN 0%'
                                  : '🚨 KPI CRÍTICO (Prioridad visual y seguimiento obligatorio ante hallazgos)'}
                              </div>
                            )}

                            {/* OPCIONES DE SELECCIÓN ÚNICA CON SUS CRITERIOS OBSERVABLES */}
                            <div className="grid grid-cols-1 gap-2" style={{ width: '100%' }}>
                              {/* 100% */}
                              <button
                                type="button"
                                onClick={() => handleAnswer(q.id, 100)}
                                className={`btn evaluation-option-btn ${responses[q.id]?.value === 100 ? 'btn-primary' : 'btn-ghost'}`}
                                style={{
                                  padding: '12px 14px',
                                  background: responses[q.id]?.value === 100 ? '#009C48' : 'var(--bg-color)',
                                  borderColor: responses[q.id]?.value === 100 ? '#009C48' : 'var(--border-color)',
                                  color: responses[q.id]?.value === 100 ? '#fff' : 'inherit',
                                  borderRadius: '8px'
                                }}
                              >
                                <span className="option-title">🔘 100% - Cumple estándar GEDALUMA</span>
                                <span className="option-rubric">{q.rubrics?.['100'] || 'Satisface completamente el estándar definido.'}</span>
                              </button>

                              {/* 70% */}
                              <button
                                type="button"
                                onClick={() => handleAnswer(q.id, 70)}
                                className={`btn evaluation-option-btn ${responses[q.id]?.value === 70 ? 'btn-primary' : 'btn-ghost'}`}
                                style={{
                                  padding: '12px 14px',
                                  background: responses[q.id]?.value === 70 ? '#0284c7' : 'var(--bg-color)',
                                  borderColor: responses[q.id]?.value === 70 ? '#0284c7' : 'var(--border-color)',
                                  color: responses[q.id]?.value === 70 ? '#fff' : 'inherit',
                                  borderRadius: '8px'
                                }}
                              >
                                <span className="option-title">🔘 70% - Cumplimiento alto</span>
                                <span className="option-rubric">{q.rubrics?.['70'] || 'Existe una desviación menor, puntual y corregible.'}</span>
                              </button>

                              {/* 40% */}
                              <button
                                type="button"
                                onClick={() => handleAnswer(q.id, 40)}
                                className={`btn evaluation-option-btn ${responses[q.id]?.value === 40 ? 'btn-primary' : 'btn-ghost'}`}
                                style={{
                                  padding: '12px 14px',
                                  background: responses[q.id]?.value === 40 ? '#f59e0b' : 'var(--bg-color)',
                                  borderColor: responses[q.id]?.value === 40 ? '#f59e0b' : 'var(--border-color)',
                                  color: responses[q.id]?.value === 40 ? '#fff' : 'inherit',
                                  borderRadius: '8px'
                                }}
                              >
                                <span className="option-title">🔘 40% - Cumplimiento bajo</span>
                                <span className="option-rubric">{q.rubrics?.['40'] || 'Se observan varias fallas o condición deficiente.'}</span>
                              </button>

                              {/* 0% */}
                              <button
                                type="button"
                                onClick={() => handleAnswer(q.id, 0)}
                                className={`btn evaluation-option-btn ${responses[q.id]?.value === 0 ? 'btn-danger' : 'btn-ghost'}`}
                                style={{
                                  padding: '12px 14px',
                                  background: responses[q.id]?.value === 0 ? '#ef4444' : 'var(--bg-color)',
                                  borderColor: responses[q.id]?.value === 0 ? '#ef4444' : 'var(--border-color)',
                                  color: responses[q.id]?.value === 0 ? '#fff' : 'inherit',
                                  borderRadius: '8px'
                                }}
                              >
                                <span className="option-title">🔘 0% - No cumple</span>
                                <span className="option-rubric">{q.rubrics?.['0'] || 'Existe incumplimiento grave o generalizado.'}</span>
                              </button>

                              {/* N/A */}
                              <button
                                type="button"
                                onClick={() => handleAnswer(q.id, 'NA')}
                                className={`btn evaluation-option-btn ${responses[q.id]?.value === 'NA' ? 'btn-outline' : 'btn-ghost'}`}
                                style={{
                                  padding: '12px 14px',
                                  background: responses[q.id]?.value === 'NA' ? 'rgba(100, 116, 139, 0.2)' : 'var(--bg-color)',
                                  borderColor: responses[q.id]?.value === 'NA' ? '#64748b' : 'var(--border-color)',
                                  color: responses[q.id]?.value === 'NA' ? '#334155' : 'inherit',
                                  borderRadius: '8px'
                                }}
                              >
                                <span className="option-title">🔘 N/A - No aplica (Se excluye del denominador)</span>
                                <span className="option-rubric">{q.rubrics?.['NA'] || 'Solo procede con justificación objetiva.'}</span>
                              </button>
                            </div>

                            {/* CAMPOS CONDICIONALES DINÁMICOS SEGÚN SELECCIÓN */}
                            {/* 1. Condición 100%: Observación Obligatoria + Foto (Opción B) */}
                            {responses[q.id]?.value === 100 && (
                              <div style={{ marginTop: '8px', padding: '14px', background: 'rgba(0, 156, 72, 0.08)', border: '1px solid #009C48', borderRadius: '8px' }}>
                                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#007a38', marginBottom: '6px' }}>
                                  ✓ Observación (Obligatorio) + Evidencia Fotográfica {isPhotoExempt ? '(Opcional en Área ' + cat.id + ')' : '(Obligatoria)'}:
                                </label>
                                <div className="flex flex-col gap-3">
                                  <textarea
                                    className="form-control"
                                    rows={2}
                                    placeholder="Describe la observación de cumplimiento del estándar GEDALUMA..."
                                    value={responses[q.id]?.observation || ''}
                                    onChange={(e) => handleObservation(q.id, e.target.value)}
                                    required
                                  />

                                  <div className="flex items-center gap-4 flex-wrap">
                                    <label
                                      className="btn btn-outline"
                                      style={{
                                        borderColor: responses[q.id]?.photoData ? '#009C48' : '#007a38',
                                        color: responses[q.id]?.photoData ? '#009C48' : '#007a38',
                                        cursor: 'pointer',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        fontWeight: 700,
                                        fontSize: '0.85rem'
                                      }}
                                    >
                                      <Camera size={18} />
                                      {responses[q.id]?.photoData ? '✓ Fotografía Cargada (Cambiar)' : (isPhotoExempt ? '📷 Subir Fotografía de Evidencia (Opcional)' : '📷 Subir Fotografía de Evidencia (Obligatoria)')}
                                      <input
                                        type="file"
                                        accept="image/*"
                                        capture="environment"
                                        style={{ display: 'none' }}
                                        onChange={(e) => {
                                          if (e.target.files && e.target.files[0]) {
                                            handlePhoto(q.id, e.target.files[0]);
                                          }
                                        }}
                                      />
                                    </label>

                                    {responses[q.id]?.photo && (
                                      <img
                                        src={responses[q.id]?.photo}
                                        alt="Evidencia"
                                        style={{ height: '50px', width: '60px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--border-color)' }}
                                      />
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* 2. Condición 70%: Desviación breve (Estándar) o Hallazgo (Crítico) + Foto (Opción B) */}
                            {responses[q.id]?.value === 70 && (
                              <div style={{ marginTop: '8px', padding: '14px', background: 'rgba(2, 132, 199, 0.08)', border: '1px solid #0284c7', borderRadius: '8px' }}>
                                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#0369a1', marginBottom: '6px' }}>
                                  {q.isCritical
                                    ? `📝 Registrar Hallazgo — KPI Crítico (Obligatorio) + Evidencia Fotográfica ${isPhotoExempt ? '(Opcional)' : '(Obligatoria)'}:`
                                    : `📝 Observación / Desviación breve (Obligatorio) + Evidencia Fotográfica ${isPhotoExempt ? '(Opcional)' : '(Obligatoria)'}:`}
                                </label>
                                <div className="flex flex-col gap-3">
                                  <textarea
                                    className="form-control"
                                    rows={2}
                                    placeholder={q.isCritical ? 'Registra el hallazgo detectado en este KPI crítico...' : 'Describe puntualmente la desviación menor corregible...'}
                                    value={responses[q.id]?.observation || ''}
                                    onChange={(e) => handleObservation(q.id, e.target.value)}
                                    required
                                  />

                                  <div className="flex items-center gap-4 flex-wrap">
                                    <label
                                      className="btn btn-outline"
                                      style={{
                                        borderColor: responses[q.id]?.photoData ? '#009C48' : '#0284c7',
                                        color: responses[q.id]?.photoData ? '#009C48' : '#0284c7',
                                        cursor: 'pointer',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        fontWeight: 700,
                                        fontSize: '0.85rem'
                                      }}
                                    >
                                      <Camera size={18} />
                                      {responses[q.id]?.photoData ? '✓ Fotografía Cargada (Cambiar)' : (isPhotoExempt ? '📷 Subir Fotografía de Evidencia (Opcional)' : '📷 Subir Fotografía de Evidencia (Obligatoria)')}
                                      <input
                                        type="file"
                                        accept="image/*"
                                        capture="environment"
                                        style={{ display: 'none' }}
                                        onChange={(e) => {
                                          if (e.target.files && e.target.files[0]) {
                                            handlePhoto(q.id, e.target.files[0]);
                                          }
                                        }}
                                      />
                                    </label>

                                    {responses[q.id]?.photo && (
                                      <img
                                        src={responses[q.id]?.photo}
                                        alt="Evidencia"
                                        style={{ height: '50px', width: '60px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--border-color)' }}
                                      />
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* 3. Condición 40% y 0%: Observación/acción correctiva obligatoria + Alerta Prioritaria en Crítico 0% + Foto (Opción B) */}
                            {(responses[q.id]?.value === 40 || responses[q.id]?.value === 0) && (
                              <div style={{
                                marginTop: '8px',
                                padding: '14px',
                                background: responses[q.id]?.value === 0 ? 'rgba(239, 68, 68, 0.08)' : 'rgba(245, 158, 11, 0.08)',
                                border: `${responses[q.id]?.value === 0 && q.isCritical ? '2px' : '1px'} solid ${responses[q.id]?.value === 0 ? '#ef4444' : '#f59e0b'}`,
                                borderRadius: '8px'
                              }}>
                                {responses[q.id]?.value === 0 && q.isCritical && (
                                  <div style={{
                                    marginBottom: '8px',
                                    padding: '6px 10px',
                                    borderRadius: '6px',
                                    background: '#dc2626',
                                    color: '#ffffff',
                                    fontSize: '0.78rem',
                                    fontWeight: 800
                                  }}>
                                    🚩 BANDERA DE ACCIÓN PRIORITARIA: Este hallazgo crítico en 0% se resaltará en el resumen, Dashboard y PDF.
                                  </div>
                                )}
                                <label style={{
                                  display: 'block',
                                  fontSize: '0.82rem',
                                  fontWeight: 800,
                                  color: responses[q.id]?.value === 0 ? '#b91c1c' : '#b45309',
                                  marginBottom: '6px'
                                }}>
                                  {responses[q.id]?.value === 0 && q.isCritical
                                    ? `🚨 Observación, Acción Correctiva y Acción Prioritaria (Obligatorio) + Evidencia Fotográfica ${isPhotoExempt ? '(Opcional / Recomendada)' : '(Obligatoria)'}:`
                                    : `⚠️ Observación y Acción Correctiva (Obligatorio) + Evidencia Fotográfica ${isPhotoExempt ? '(Opcional / Recomendada)' : '(Obligatoria)'}:`}
                                </label>

                                <div className="flex flex-col gap-3">
                                  <textarea
                                    className="form-control"
                                    rows={2}
                                    placeholder="Detalla el hallazgo observado y la acción correctiva inmediata requerida..."
                                    value={responses[q.id]?.observation || ''}
                                    onChange={(e) => handleObservation(q.id, e.target.value)}
                                    required
                                  />

                                  <div className="flex items-center gap-4 flex-wrap">
                                    <label
                                      className="btn btn-outline"
                                      style={{
                                        borderColor: responses[q.id]?.photoData ? '#009C48' : (responses[q.id]?.value === 0 ? '#ef4444' : '#f59e0b'),
                                        color: responses[q.id]?.photoData ? '#009C48' : (responses[q.id]?.value === 0 ? '#ef4444' : '#f59e0b'),
                                        cursor: 'pointer',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        fontWeight: 700,
                                        fontSize: '0.85rem'
                                      }}
                                    >
                                      <Camera size={18} />
                                      {responses[q.id]?.photoData ? '✓ Fotografía Cargada (Cambiar)' : (isPhotoExempt ? '📷 Subir Fotografía de Evidencia (Opcional)' : '📷 Subir Fotografía de Evidencia (Obligatoria)')}
                                      <input
                                        type="file"
                                        accept="image/*"
                                        capture="environment"
                                        style={{ display: 'none' }}
                                        onChange={(e) => {
                                          if (e.target.files && e.target.files[0]) {
                                            handlePhoto(q.id, e.target.files[0]);
                                          }
                                        }}
                                      />
                                    </label>

                                    {responses[q.id]?.photo && (
                                      <img
                                        src={responses[q.id]?.photo}
                                        alt="Evidencia"
                                        style={{ height: '50px', width: '60px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--border-color)' }}
                                      />
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* 4. Condición N/A: Justificación obligatoria + Foto opcional */}
                            {responses[q.id]?.value === 'NA' && (
                              <div style={{ marginTop: '8px', padding: '14px', background: 'rgba(100, 116, 139, 0.08)', border: '1px solid #94a3b8', borderRadius: '8px' }}>
                                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                                  ℹ️ Justificación de N/A (Obligatoria - Se excluye del denominador) + Evidencia Fotográfica (Opcional):
                                </label>
                                <div className="flex flex-col gap-3">
                                  <textarea
                                    className="form-control"
                                    rows={2}
                                    placeholder="Explica el motivo por el cual este indicador no aplica a esta isla..."
                                    value={responses[q.id]?.observation || ''}
                                    onChange={(e) => handleObservation(q.id, e.target.value)}
                                    required
                                  />

                                  <div className="flex items-center gap-4 flex-wrap">
                                    <label
                                      className="btn btn-outline"
                                      style={{
                                        borderColor: responses[q.id]?.photoData ? '#009C48' : '#64748b',
                                        color: responses[q.id]?.photoData ? '#009C48' : '#475569',
                                        cursor: 'pointer',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        fontWeight: 700,
                                        fontSize: '0.85rem'
                                      }}
                                    >
                                      <Camera size={18} />
                                      {responses[q.id]?.photoData ? '✓ Fotografía Cargada (Cambiar)' : '📷 Subir Fotografía de Evidencia (Opcional)'}
                                      <input
                                        type="file"
                                        accept="image/*"
                                        capture="environment"
                                        style={{ display: 'none' }}
                                        onChange={(e) => {
                                          if (e.target.files && e.target.files[0]) {
                                            handlePhoto(q.id, e.target.files[0]);
                                          }
                                        }}
                                      />
                                    </label>

                                    {responses[q.id]?.photo && (
                                      <img
                                        src={responses[q.id]?.photo}
                                        alt="Evidencia"
                                        style={{ height: '50px', width: '60px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--border-color)' }}
                                      />
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* COMENTARIO GENERAL Y ADJUNTAR FOTO DE LA CATEGORÍA (AUDITORÍA INTERNA) */}
                  {!isGhost && (
                    <div className="form-group" style={{ marginTop: '16px', padding: '16px', background: 'var(--bg-color)', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                      <label className="form-label" style={{ fontWeight: 700 }}>Observaciones generales y Evidencia de la Categoría {cat.name} (Opcional)</label>
                      <div className="flex flex-col gap-3">
                        <textarea 
                          className="form-control" 
                          rows={2} 
                          placeholder={`Escribe un comentario o hallazgo general sobre la categoría ${cat.name}...`}
                          value={responses[cat.id]?.observation || ''}
                          onChange={(e) => handleObservation(cat.id, e.target.value)}
                        />
                        <div className="flex items-center gap-4">
                          <label className="btn btn-outline" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Camera size={18} /> Adjuntar Foto de la Categoría
                            <input 
                              type="file" 
                              accept="image/*" 
                              capture="environment" 
                              style={{ display: 'none' }}
                              onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                  handlePhoto(cat.id, e.target.files[0]);
                                }
                              }}
                            />
                          </label>
                          {responses[cat.id]?.photo && (
                            <img src={responses[cat.id]?.photo} alt="Evidencia de Categoría" style={{ height: '55px', borderRadius: '4px', border: '1px solid var(--border-color)' }} />
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* RESUMEN DE CÁLCULO POR ÁREA EN VIVO (MATRIZ v3.0) */}
          {!isGhost && v3Calc && (
            <div style={{ marginTop: '28px', padding: '18px', borderRadius: '12px', border: '1px solid var(--border-color)', background: 'var(--bg-color)' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '12px', color: '#009C48' }}>
                Resumen de Cálculo por Área (Matriz Maestra v3.0)
              </h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                      <th style={{ padding: '8px 6px' }}>Área</th>
                      <th style={{ padding: '8px 6px', textAlign: 'center' }}>Peso</th>
                      <th style={{ padding: '8px 6px', textAlign: 'center' }}>Respondidos</th>
                      <th style={{ padding: '8px 6px', textAlign: 'center' }}>Resultado Área</th>
                      <th style={{ padding: '8px 6px', textAlign: 'center' }}>Aporte Final</th>
                      <th style={{ padding: '8px 6px', textAlign: 'center' }}>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {v3Calc.areas.map(a => {
                      const badgeColor = a.status === 'Completa' ? '#009C48' : a.status === 'Sin aplicables' ? '#dc2626' : '#b45309';
                      return (
                        <tr key={a.areaCode} style={{ borderBottom: '1px solid var(--border-color)' }}>
                          <td style={{ padding: '8px 6px', fontWeight: 700 }}>{a.areaName}</td>
                          <td style={{ padding: '8px 6px', textAlign: 'center' }}>{a.weight}%</td>
                          <td style={{ padding: '8px 6px', textAlign: 'center' }}>
                            {a.answeredCount}/{a.activeKpisCount}{a.naCount > 0 ? ` (${a.naCount} N/A)` : ''}
                          </td>
                          <td style={{ padding: '8px 6px', textAlign: 'center', fontWeight: 700 }}>
                            {a.areaResultPercent !== null ? `${a.areaResultPercent.toFixed(2)}%` : '—'}
                          </td>
                          <td style={{ padding: '8px 6px', textAlign: 'center', fontWeight: 800, color: '#009C48' }}>
                            {a.finalContributionPercent !== null ? `${a.finalContributionPercent.toFixed(2)}%` : '—'}
                          </td>
                          <td style={{ padding: '8px 6px', textAlign: 'center' }}>
                            <span style={{ padding: '2px 8px', borderRadius: '10px', fontSize: '0.74rem', fontWeight: 800, background: `${badgeColor}18`, color: badgeColor }}>
                              {a.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                    <tr style={{ fontWeight: 900, background: 'var(--surface-color)' }}>
                      <td style={{ padding: '10px 6px' }}>TOTAL GLOBAL</td>
                      <td style={{ padding: '10px 6px', textAlign: 'center' }}>100%</td>
                      <td style={{ padding: '10px 6px', textAlign: 'center' }}>{v3Calc.totalAnsweredKpis}/{v3Calc.totalActiveKpis}</td>
                      <td style={{ padding: '10px 6px', textAlign: 'center' }}>—</td>
                      <td style={{ padding: '10px 6px', textAlign: 'center', color: v3Calc.finalScorePercent !== null ? '#009C48' : '#b45309', fontSize: '0.95rem' }}>
                        {v3Calc.finalScorePercent !== null ? `${v3Calc.finalScorePercent.toFixed(2)}%` : 'Sin emitir'}
                      </td>
                      <td style={{ padding: '10px 6px', textAlign: 'center', color: v3Calc.globalStatus === 'Completa' ? '#009C48' : '#b45309' }}>
                        {v3Calc.globalStatus}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="flex justify-between items-center mt-8 flex-wrap gap-4" style={{ paddingTop: '20px', borderTop: '1px solid var(--border-color)' }}>
            <div>
              <p className="text-xl" style={{ fontWeight: 800 }}>
                {isGhost ? (
                  <>Calificación Calculada: <span style={{ color: ghostKPI ? ghostKPI.color : 'var(--primary)' }}>{calculateScore()}%</span></>
                ) : v3Calc && v3Calc.finalScorePercent !== null ? (
                  <>Nota Final Global: <span style={{ color: getInterpretation(v3Calc.finalScorePercent).color }}>{v3Calc.finalScorePercent.toFixed(2)}%</span></>
                ) : (
                  <>Nota Final Global: <span style={{ color: '#b45309' }}>Pendiente (no emitida)</span></>
                )}
              </p>
              <p className="text-muted" style={{ fontSize: '0.85rem' }}>
                {isGhost
                  ? 'Los ítems marcados NE o N/A han sido excluidos del denominador.'
                  : 'N/A redistribuye peso dentro de cada área. Se requieren las 7 áreas en estado "Completa" para emitir nota final.'}
              </p>
            </div>

            <button onClick={handleNextStep} className="btn btn-primary hover-lift" style={{ background: '#009C48', borderColor: '#009C48' }}>
              Siguiente: Finalizar y Firmas <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: FIRMAS Y FINALIZACIÓN */}
      {step === 2 && (
        <div className="card" style={{ maxWidth: '780px', margin: '0 auto' }}>
          <h2 className="text-xl mb-4" style={{ fontWeight: 800 }}>Resumen y Firma de Evaluación {!isGhost && '(Matriz Maestra v3.0)'}</h2>
          
          <div style={{ marginBottom: '20px', padding: '20px', background: 'var(--bg-color)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
            <p className="text-2xl font-bold" style={{ color: getInterpretation(calculateScore()).color, marginBottom: '8px' }}>
              {calculateScore() !== null ? `Nota Final Global: ${Number(calculateScore()).toFixed(2)}%` : 'Evaluación Pendiente (sin nota final)'}
            </p>

            <p style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              Dictamen: {getInterpretation(calculateScore()).text}
            </p>

            {isGhost && (
              <div style={{ marginTop: '10px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                <span>⏱️ Duración de Visita (Automática): {startTime} a {endTime}</span><br />
                <span>📅 Horario Seleccionado: {timeSlot}</span>
              </div>
            )}
            
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
              Acción Operativa: {getInterpretation(calculateScore()).action}
            </p>
          </div>

          {/* ALERTAS DE KPIS CRÍTICOS EN PASO 2 */}
          {!isGhost && v3Calc && v3Calc.criticalAlerts.length > 0 && (
            <div style={{
              marginBottom: '20px',
              padding: '16px',
              borderRadius: '10px',
              background: v3Calc.priorityZeroCriticalAlerts.length > 0 ? 'rgba(239, 68, 68, 0.08)' : 'rgba(245, 158, 11, 0.08)',
              border: `2px solid ${v3Calc.priorityZeroCriticalAlerts.length > 0 ? '#ef4444' : '#f59e0b'}`
            }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 900, color: v3Calc.priorityZeroCriticalAlerts.length > 0 ? '#b91c1c' : '#b45309', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <AlertTriangle size={18} />
                Alertas de KPIs Críticos ({v3Calc.criticalAlerts.length})
              </h3>
              <div className="flex flex-col gap-2">
                {v3Calc.criticalAlerts.map(al => (
                  <div key={al.kpiId} style={{ padding: '8px 10px', borderRadius: '6px', background: 'var(--surface-color)', borderLeft: `4px solid ${al.severity === 'priority' ? '#dc2626' : '#f59e0b'}`, fontSize: '0.82rem' }}>
                    <div style={{ fontWeight: 800, color: al.severity === 'priority' ? '#b91c1c' : '#b45309' }}>
                      {al.severity === 'priority' ? '🚩 ACCIÓN PRIORITARIA (0%)' : '⚠️ ALERTA CRÍTICA (40%)'} — [{al.code}] {al.text}
                    </div>
                    <div style={{ color: 'var(--text-secondary)', marginTop: '2px' }}>
                      Acción / Observación: {al.observation}
                    </div>
                  </div>
                ))}
              </div>
              <p style={{ margin: '8px 0 0 0', fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                Nota: Los KPIs críticos no aplican penalización matemática adicional sobre la ponderación; activan prioridad operativa y seguimiento obligatorio.
              </p>
            </div>
          )}

          {/* DESGLOSE POR ÁREA EN PASO 2 */}
          {!isGhost && v3Calc && (
            <div style={{ marginBottom: '24px', padding: '16px', background: 'var(--surface-color)', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 800, marginBottom: '10px', color: '#009C48' }}>
                Desglose Ponderado por Área (7 Áreas — 42 KPIs)
              </h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                      <th style={{ padding: '6px' }}>Área</th>
                      <th style={{ padding: '6px', textAlign: 'center' }}>Peso</th>
                      <th style={{ padding: '6px', textAlign: 'center' }}>Resultado Área</th>
                      <th style={{ padding: '6px', textAlign: 'center' }}>Aporte Final</th>
                      <th style={{ padding: '6px', textAlign: 'center' }}>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {v3Calc.areas.map(a => (
                      <tr key={a.areaCode} style={{ borderBottom: '1px solid var(--border-color)' }}>
                        <td style={{ padding: '6px', fontWeight: 700 }}>{a.areaName}</td>
                        <td style={{ padding: '6px', textAlign: 'center' }}>{a.weight}%</td>
                        <td style={{ padding: '6px', textAlign: 'center', fontWeight: 700 }}>
                          {a.areaResultPercent !== null ? `${a.areaResultPercent.toFixed(2)}%` : '—'}
                        </td>
                        <td style={{ padding: '6px', textAlign: 'center', fontWeight: 800, color: '#009C48' }}>
                          {a.finalContributionPercent !== null ? `${a.finalContributionPercent.toFixed(2)}%` : '—'}
                        </td>
                        <td style={{ padding: '6px', textAlign: 'center', fontWeight: 700, color: '#009C48' }}>
                          {a.status}{a.naCount > 0 ? ` (${a.naCount} N/A)` : ''}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-4">
            <div className="form-group">
              <label className="form-label">Firma del Evaluador</label>
              <div style={{ border: '1px solid var(--border-color)', borderRadius: '8px', background: '#fff' }}>
                <SignatureCanvas ref={evalSigRef} penColor="black" canvasProps={{ width: 500, height: 140, className: 'sigCanvas' }} />
              </div>
              <button type="button" onClick={() => evalSigRef.current?.clear()} className="btn btn-ghost" style={{ alignSelf: 'flex-start', marginTop: '6px', fontSize: '0.8rem' }}>
                Limpiar Firma
              </button>
            </div>

            <div className="flex gap-4" style={{ marginTop: '16px' }}>
              <button onClick={() => setStep(1)} className="btn btn-ghost" style={{ flex: 1 }}>
                Volver al Cuestionario
              </button>
              <button className="btn btn-success" style={{ flex: 2, background: '#009C48', borderColor: '#009C48', justifyContent: 'center' }} onClick={handleFinish} disabled={isSaving}>
                {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Check size={20} />}
                {isSaving ? 'Guardando...' : 'Finalizar y Guardar Evaluación'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
