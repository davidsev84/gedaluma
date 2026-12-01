import { jsPDF } from 'jspdf';
import { categories, categoriesV2Archived, ghostCategories } from '../data/mock';
import { calculateEvaluationV3, isLegacyEvaluation } from './evaluationCalculator';

export const generatePDF = (
  evaluation: any, 
  responses: any[], 
  evaluatorSignature?: string
) => {
  try {
    const doc = new jsPDF();
    const isGhost = evaluation.evaluator_role === 'ghost';
    const isLegacy = !isGhost && isLegacyEvaluation(evaluation, responses);
    const activeCategories = isGhost
      ? ghostCategories
      : (isLegacy ? categoriesV2Archived : categories);
    const v3Calc = (!isGhost && !isLegacy) ? calculateEvaluationV3(responses, categories) : null;
    
    // Header Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(0, 156, 72); // Coco Express Green
    const reportTitle = isGhost
      ? 'Reporte Cliente Fantasma - GEDALUMA'
      : isLegacy
        ? 'Reporte de Evaluacion Historica - GEDALUMA (v2.0 Archivada)'
        : 'Reporte de Evaluacion - Matriz Maestra GEDALUMA v3.0';
    doc.text(reportTitle, 20, 18);
    
    // Subencabezado destacado con el nombre del empleado evaluado
    const empName = evaluation.evaluated_employee || evaluation.employee_name || 'N/A';
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(2, 132, 199); // Azul destacado
    doc.text(`EMPLEADO / VENDEDORA EVALUADA: ${empName.toUpperCase()}`, 20, 27);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(50, 50, 50);
    doc.text(`Isla: ISLA ${evaluation.isla_name || 'Desconocida'}`, 20, 36);

    const hasComputedV3Score = v3Calc !== null && v3Calc.globalStatus === 'Completa' && v3Calc.finalScorePercent !== null;
    const finalScore = hasComputedV3Score
      ? (v3Calc!.finalScorePercent as number)
      : Number(evaluation.total_score || 0);

    if (!isGhost) {
      doc.text(`Evaluador / Auditor: ${evaluation.evaluator_name || 'N/A'}`, 20, 43);
      doc.text(`Fecha de Evaluacion: ${new Date(evaluation.date || evaluation.created_at || Date.now()).toLocaleDateString()}`, 20, 50);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(0, 156, 72);
      const scoreLabel = (v3Calc && v3Calc.globalStatus !== 'Completa' && !evaluation.total_score)
        ? 'Puntaje Global: PENDIENTE (sin nota final)'
        : `Nota Final Ponderada: ${finalScore.toFixed(2)}%`;
      doc.text(scoreLabel, 20, 58);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(50, 50, 50);
      doc.text(`Estado / Dictamen: ${evaluation.status || 'Completado'}`, 20, 65);
    } else {
      doc.text(`Evaluador (Cliente Fantasma): ${evaluation.evaluator_name || 'N/A'}`, 20, 43);
      doc.text(`Fecha de la visita: ${evaluation.date || new Date(evaluation.created_at).toLocaleDateString()}`, 20, 50);
      doc.text(`Horario de la visita: ${evaluation.start_time || ''} a ${evaluation.end_time || ''} (${evaluation.time_slot || 'N/A'})`, 20, 57);
      
      let bonoText = 'Califica 100% al bono de calidad';
      let accionText = 'Reconocimiento en acta mensual.';
      if (finalScore < 75) {
        bonoText = 'No califica al bono en el periodo';
        accionText = 'Capacitacion obligatoria y auditoria de seguimiento.';
      } else if (finalScore < 90) {
        bonoText = 'Califica 50% del bono';
        accionText = 'Plan de refuerzo individual por Richard.';
      }

      doc.setFontSize(12);
      doc.setTextColor(0, 156, 72);
      doc.text(`Calificacion Final: ${finalScore.toFixed(2)}%`, 20, 69);
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Formula: (Puntos Obtenidos / Puntos Maximos Evaluables Excluyendo NE/NA) x 100`, 20, 75);
      doc.text(`Bono: ${bonoText}`, 20, 81);
      doc.text(`Accion Requerida: ${accionText}`, 20, 87);
    }

    doc.setFont('helvetica', 'normal');
    let currentY = isGhost ? 97 : 74;

    // 1B. TABLA RESUMEN POR ÁREA (SOLO MATRIZ v3.0)
    if (v3Calc) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(0, 156, 72);
      doc.text('Resumen Ponderado por Area (Matriz Maestra v3.0 - 7 Areas / 42 KPIs):', 20, currentY);
      currentY += 5;

      // Encabezado de tabla
      doc.setFillColor(0, 156, 72);
      doc.rect(18, currentY, 174, 7, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(255, 255, 255);
      doc.text('Area', 20, currentY + 4.8);
      doc.text('Peso', 100, currentY + 4.8);
      doc.text('KPIs', 115, currentY + 4.8);
      doc.text('Res. Area', 132, currentY + 4.8);
      doc.text('Aporte', 153, currentY + 4.8);
      doc.text('Estado', 171, currentY + 4.8);
      currentY += 8.5;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      v3Calc.areas.forEach((a, idx) => {
        if (idx % 2 === 0) {
          doc.setFillColor(248, 250, 252);
          doc.rect(18, currentY - 3.2, 174, 5.5, 'F');
        }
        doc.setTextColor(30, 41, 59);
        const shortName = a.areaName.length > 42 ? a.areaName.slice(0, 42) + '...' : a.areaName;
        doc.text(shortName, 20, currentY);
        doc.text(`${a.weight}%`, 100, currentY);
        doc.text(`${a.answeredCount}/${a.activeKpisCount}${a.naCount > 0 ? ` (${a.naCount} NA)` : ''}`, 113, currentY);
        doc.text(a.areaResultPercent !== null ? `${a.areaResultPercent.toFixed(2)}%` : '-', 133, currentY);
        doc.text(a.finalContributionPercent !== null ? `${a.finalContributionPercent.toFixed(2)}%` : '-', 153, currentY);

        if (a.status === 'Completa') doc.setTextColor(0, 156, 72);
        else if (a.status === 'Sin aplicables') doc.setTextColor(220, 38, 38);
        else doc.setTextColor(180, 83, 9);
        doc.text(a.status, 171, currentY);
        currentY += 5.5;
      });

      // Fila total
      doc.setFillColor(241, 245, 249);
      doc.rect(18, currentY - 3.2, 174, 6.2, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 0, 0);
      doc.text('TOTAL GLOBAL', 20, currentY + 0.5);
      doc.text('100%', 100, currentY + 0.5);
      doc.text(`${v3Calc.totalAnsweredKpis}/${v3Calc.totalActiveKpis}`, 115, currentY + 0.5);
      doc.text('-', 133, currentY + 0.5);
      doc.setTextColor(0, 156, 72);
      doc.text(v3Calc.finalScorePercent !== null ? `${v3Calc.finalScorePercent.toFixed(2)}%` : 'Sin emitir', 153, currentY + 0.5);
      doc.text(v3Calc.globalStatus, 171, currentY + 0.5);
      currentY += 9;
    }

    // 2. ALERTAS CRÍTICAS (Sección resaltada si hay KPIs críticos con 0% o 40%)
    if (!isGhost) {
      const criticalFindings: any[] = [];
      activeCategories.forEach((cat: any) => {
        cat.questions.forEach((q: any) => {
          if (q.isCritical) {
            const resp = responses.find(r => r.question_id === q.id || r.id === q.id);
            const val = resp?.value;
            if (val === 40 || val === '40' || val === '40%' || val === 0 || val === '0' || val === '0%' || val === 'NO') {
              const isZero = val === 0 || val === '0' || val === '0%' || val === 'NO';
              criticalFindings.push({
                category: cat.name,
                question: q,
                value: val,
                isZero,
                observation: resp?.observation || 'Sin observacion registrada',
                photo: resp?.photo_data || resp?.photoData
              });
            }
          }
        });
      });

      if (criticalFindings.length > 0) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        const wrappedLines = criticalFindings.map((cf) => {
          const priorityTag = cf.isZero ? '[ACCION PRIORITARIA - 0%]' : '[ALERTA CRITICA - 40%]';
          const alertLine = `- ${priorityTag} [${cf.question.code || 'KPI'}] ${cf.question.text} | Accion: ${cf.observation}`;
          return doc.splitTextToSize(alertLine, 164);
        });
        const totalAlertLines = wrappedLines.reduce((acc, lines) => acc + lines.length, 0);
        const boxHeight = 14 + (totalAlertLines * 4.2);

        if (currentY + boxHeight > 270) {
          doc.addPage();
          currentY = 20;
        }

        doc.setFillColor(254, 242, 242);
        doc.setDrawColor(239, 68, 68);
        doc.rect(18, currentY, 174, boxHeight, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(185, 28, 28);
        doc.text(`[ALERTAS DE KPIS CRITICOS] (${criticalFindings.length} indicador(es) en 0% o 40% - Sin penalizacion matematica adicional):`, 22, currentY + 6.5);

        let alertItemY = currentY + 12.5;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        wrappedLines.forEach((splitAlert) => {
          doc.setTextColor(153, 27, 27);
          doc.text(splitAlert, 24, alertItemY);
          alertItemY += splitAlert.length * 4.2;
        });

        currentY = alertItemY + 6;
      }
    }

    if (currentY > 260) {
      doc.addPage();
      currentY = 20;
    }

    // 3. CUERPO DEL REPORTE: Desglose por categoría con evidencias fotográficas bajo cada pregunta
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.5);
    doc.setTextColor(0, 0, 0);
    doc.text(isGhost ? 'Detalle de Cuestionario y Evidencias:' : 'Desglose de Evaluacion por Categoria y Evidencias:', 20, currentY);
    currentY += 8;

    activeCategories.forEach((cat: any, catIdx: number) => {
      if (currentY > 250) {
        doc.addPage();
        currentY = 20;
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(0, 156, 72);
      
      const catCode = cat.id ? `CAT-${cat.id}` : `CAT-${catIdx + 1}`;
      const areaStats = v3Calc ? v3Calc.areas.find(a => a.areaCode === cat.code) : null;
      const catHeader = !isGhost
        ? areaStats && areaStats.areaResultPercent !== null && areaStats.finalContributionPercent !== null
          ? `Categoria: ${cat.name} (Peso: ${cat.weight}% | Res: ${areaStats.areaResultPercent.toFixed(2)}% | Aporte: ${areaStats.finalContributionPercent.toFixed(2)}%)`
          : `Categoria: ${cat.name} (Peso: ${cat.weight}%)`
        : `Categoria ${catIdx + 1} [${catCode}]: ${cat.name}`;
      
      const splitCatHeader = doc.splitTextToSize(catHeader, 170);
      doc.text(splitCatHeader, 20, currentY);
      currentY += (splitCatHeader.length * 4.8) + 2;
      
      cat.questions.forEach((q: any, idx: number) => {
        const resp = responses.find(r => r.question_id === q.id || r.id === q.id); 
        const answerVal = resp ? (resp.value ?? 'Sin respuesta') : 'Sin respuesta';
        const obsVal = resp?.observation;
        const photoData = resp?.photo_data || resp?.photoData;

        const isNA = answerVal === 'NA' || answerVal === 'N/A' || answerVal === null;
        const is100 = answerVal === 100 || answerVal === '100' || answerVal === '100%';
        const is70 = answerVal === 70 || answerVal === '70' || answerVal === '70%';
        const is40 = answerVal === 40 || answerVal === '40' || answerVal === '40%';
        const is0 = answerVal === 0 || answerVal === '0' || answerVal === '0%';

        const qCode = q.code ? `[${q.code}] ` : (q.id ? `[${q.id.toUpperCase()}] ` : '');
        const critTag = q.isCritical ? ' [CRITICO]' : '';
        const splitTitle = doc.splitTextToSize(`${idx + 1}. ${qCode}${q.text}${critTag}`, 168);

        // Estimar espacio antes de imprimir la pregunta para evitar saltos rotos
        const baseHeight = (splitTitle.length * 4.2) + 6 + (obsVal ? 10 : 0);
        if (currentY + baseHeight > 275) {
          doc.addPage();
          currentY = 20;
        }

        // Título de la pregunta
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(q.isCritical ? 180 : 30, q.isCritical ? 0 : 41, q.isCritical ? 0 : 59);
        doc.text(splitTitle, 20, currentY);
        currentY += splitTitle.length * 4.2;

        // Calificación visual
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        let scoreText = `${answerVal}`;
        let scoreColor = [2, 132, 199];

        if (is100) {
          scoreText = '100% - Cumple totalmente';
          scoreColor = [0, 156, 72];
        } else if (is70) {
          scoreText = '70% - Cumplimiento alto (Desviacion menor)';
          scoreColor = [2, 132, 199];
        } else if (is40) {
          scoreText = '40% - Cumplimiento bajo';
          scoreColor = [245, 158, 11];
        } else if (is0) {
          scoreText = '0% - No cumple';
          scoreColor = [239, 68, 68];
        } else if (isNA) {
          scoreText = 'N/A - No aplica (Excluido de ponderacion)';
          scoreColor = [100, 116, 139];
        }

        doc.setTextColor(scoreColor[0], scoreColor[1], scoreColor[2]);
        doc.text(`Calificacion: ${scoreText}`, 24, currentY);
        currentY += 4.2;

        // Observación o Justificación
        if (obsVal) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8);
          doc.setTextColor(71, 85, 105);
          const prefix = isNA ? 'Justificacion: ' : (is70 ? 'Desviacion breve: ' : (is100 ? 'Observacion: ' : 'Accion Correctiva: '));
          const splitObs = doc.splitTextToSize(`${prefix}${obsVal}`, 164);
          doc.text(splitObs, 24, currentY);
          currentY += splitObs.length * 3.8;
        }

        // Fotografía incrustada directamente bajo la pregunta
        if (photoData) {
          currentY += 1.5;
          if (currentY + 48 > 275) {
            doc.addPage();
            currentY = 20;
          }
          try {
            doc.setFillColor(248, 250, 252);
            doc.setDrawColor(203, 213, 225);
            doc.rect(24, currentY, 62, 44, 'FD');
            doc.addImage(photoData, 'JPEG', 25, currentY + 1, 60, 42);
            currentY += 46;
          } catch (e) {
            console.warn('Error incrustando foto en pregunta del PDF:', e);
          }
        }

        currentY += 3;
      });

      // Evidencia / Comentario general de la categoría (si se registró)
      const catResp = responses.find(r => r.question_id === cat.id || r.id === cat.id);
      const catObs = catResp?.observation;
      const catPhoto = catResp?.photo_data || catResp?.photoData;

      if (catObs || catPhoto) {
        if (currentY + 25 > 275) {
          doc.addPage();
          currentY = 20;
        }
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(71, 85, 105);
        doc.text(`[Evidencia General] ${cat.name}:`, 24, currentY);
        currentY += 4;

        if (catObs) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8);
          const splitCatObs = doc.splitTextToSize(`Comentario: ${catObs}`, 164);
          doc.text(splitCatObs, 24, currentY);
          currentY += splitCatObs.length * 3.8;
        }

        if (catPhoto) {
          if (currentY + 48 > 275) {
            doc.addPage();
            currentY = 20;
          }
          try {
            doc.setFillColor(248, 250, 252);
            doc.setDrawColor(203, 213, 225);
            doc.rect(24, currentY, 62, 44, 'FD');
            doc.addImage(catPhoto, 'JPEG', 25, currentY + 1, 60, 42);
            currentY += 46;
          } catch (e) {}
        }
        currentY += 3;
      }

      currentY += 2;
    });

    // Firmas
    if (evaluatorSignature) {
      if (currentY > 230) {
        doc.addPage();
        currentY = 25;
      } else {
        currentY += 8;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(0, 0, 0);
      doc.text('Firma de Conformidad del Evaluador:', 20, currentY);
      currentY += 6;
      doc.addImage(evaluatorSignature, 'PNG', 20, currentY, 60, 20);
    }

    const islaNameSafe = (evaluation.isla_name || 'Isla').replace(/ /g, '_');
    const docPrefix = isGhost ? 'cliente_fantasma' : 'evaluacion_v3';
    doc.save(`${docPrefix}_${islaNameSafe}_${new Date().getTime()}.pdf`);
    
    return true;
  } catch (error) {
    console.error('Error generando PDF:', error);
    alert('Hubo un problema al generar el PDF.');
    return false;
  }
};

export const generateInventoryPDF = (
  inventory: any,
  items: any[],
  evaluatorSignature?: string
) => {
  try {
    const doc = new jsPDF();

    // Header Title
    doc.setFontSize(18);
    doc.setTextColor(0, 156, 72); // Coco Express Green
    doc.text('Reporte de Inventario Fisico vs Sistema - GEDALUMA', 20, 20);

    doc.setFontSize(11);
    doc.setTextColor(50, 50, 50);
    doc.text(`Isla: ISLA ${inventory.isla_name || 'Desconocida'}`, 20, 32);
    doc.text(`Responsable / Evaluador: ${inventory.evaluator_name || 'N/A'}`, 20, 39);

    let boxY = 52;
    if (inventory.evaluated_employee) {
      doc.text(`Evaluado: ${inventory.evaluated_employee}`, 20, 46);
      doc.text(`Fecha y Hora: ${inventory.date || new Date().toLocaleDateString()} (${inventory.start_time || ''} - ${inventory.end_time || ''})`, 20, 53);
      boxY = 59;
    } else {
      doc.text(`Fecha y Hora: ${inventory.date || new Date().toLocaleDateString()} (${inventory.start_time || ''} - ${inventory.end_time || ''})`, 20, 46);
    }

    // Summary Card Box
    doc.setFillColor(244, 248, 245);
    doc.rect(20, boxY, 170, 26, 'F');
    doc.setFontSize(9.5);
    doc.setTextColor(0, 156, 72);
    doc.text(`Total Productos Evaluados: ${items.length}`, 25, boxY + 8);

    const missingUn = Number(inventory.total_missing || 0).toFixed(2);
    doc.setTextColor(239, 68, 68);
    doc.text(`Total Faltantes: ${missingUn} un.`, 25, boxY + 15);

    doc.setTextColor(2, 132, 199);
    doc.text(`Total Conformes: ${Number(inventory.total_match || 0).toFixed(2)} prod.`, 110, boxY + 8);

    const surplusUn = Number(inventory.total_surplus || 0).toFixed(2);
    doc.setTextColor(247, 181, 0);
    doc.text(`Total Sobrantes: +${surplusUn} un.`, 110, boxY + 15);

    let currentY = boxY + 34;

    // Group items dynamically by Category
    const categoryMap: Record<string, any[]> = {};
    if (items && items.length > 0) {
      items.forEach((it: any) => {
        const cat = String(it.category || 'GENERAL').toUpperCase().trim();
        if (!categoryMap[cat]) categoryMap[cat] = [];
        categoryMap[cat].push(it);
      });
    }

    const categoryKeys = Object.keys(categoryMap);

    if (categoryKeys.length === 0) {
      doc.setFontSize(11);
      doc.setTextColor(100, 100, 100);
      doc.text('No hay productos registrados en este inventario.', 20, currentY);
    } else {
      categoryKeys.forEach((catName) => {
        const catItems = categoryMap[catName];
        if (!catItems || catItems.length === 0) return;

        doc.setFontSize(11.5);
        doc.setTextColor(0, 156, 72);
        doc.text(`CATEGORIA: ${catName}`, 20, currentY);
        currentY += 8;

        // Table Header
        doc.setFontSize(8.5);
        doc.setTextColor(255, 255, 255);
        doc.setFillColor(0, 156, 72);
        doc.rect(14, currentY, 184, 7, 'F');
        doc.text('Producto', 16, currentY + 5);
        doc.text('U/M', 86, currentY + 5);
        doc.text('Sistema', 102, currentY + 5);
        doc.text('Físico', 122, currentY + 5);
        doc.text('Diferencia', 142, currentY + 5);
        doc.text('Observaciones Completa', 166, currentY + 5);
        currentY += 9;

        doc.setFontSize(8);

        catItems.forEach((it: any) => {
          const sys = Number(it.system_qty || 0);
          const phys = Number(it.physical_qty || 0);
          const diff = phys - sys;

          let diffText = 'Conforme';
          if (diff < 0) {
            diffText = `Falta (${diff.toFixed(2)})`;
          } else if (diff > 0) {
            diffText = `Sobrante (+${diff.toFixed(2)})`;
          }

          const prodLines = doc.splitTextToSize(it.name || '', 65);
          const obsLines = doc.splitTextToSize(it.observation || '-', 30);
          const maxLines = Math.max(prodLines.length, obsLines.length, 1);
          const rowHeight = Math.max(maxLines * 4.5, 6.5);

          if (currentY + rowHeight > 275) {
            doc.addPage();
            currentY = 20;
          }

          // Draw row background for Faltantes
          if (diff < 0) {
            doc.setFillColor(254, 242, 242);
            doc.rect(14, currentY - 3, 184, rowHeight, 'F');
            doc.setTextColor(185, 28, 28);
          } else if (diff > 0) {
            doc.setFillColor(240, 249, 255);
            doc.rect(14, currentY - 3, 184, rowHeight, 'F');
            doc.setTextColor(3, 105, 161);
          } else {
            doc.setTextColor(50, 50, 50);
          }

          doc.text(prodLines, 16, currentY);
          doc.text(String(it.unit || 'UN'), 86, currentY);
          doc.text(sys.toFixed(2), 102, currentY);
          doc.text(phys.toFixed(2), 122, currentY);
          doc.text(diffText, 142, currentY);
          
          // Imprimir TODAS las líneas de observación sin truncar
          doc.text(obsLines, 166, currentY);

          currentY += rowHeight + 1.5;
        });

        currentY += 6;
        if (currentY > 270) {
          doc.addPage();
          currentY = 20;
        }
      });
    }

    // Signature Block
    if (evaluatorSignature) {
      if (currentY > 220) {
        doc.addPage();
        currentY = 30;
      } else {
        currentY += 10;
      }
      doc.setFontSize(11);
      doc.setTextColor(0, 0, 0);
      doc.text('Firma de Conformidad del Responsable de Inventario:', 20, currentY);
      currentY += 8;
      doc.addImage(evaluatorSignature, 'PNG', 20, currentY, 60, 20);
    }

    const islaNameSafe = (inventory.isla_name || 'Isla').replace(/ /g, '_');
    doc.save(`inventario_${islaNameSafe}_${new Date().getTime()}.pdf`);

    return true;
  } catch (error) {
    console.error('Error generando PDF de inventario:', error);
    alert('Hubo un problema al generar el PDF del inventario.');
    return false;
  }
};
