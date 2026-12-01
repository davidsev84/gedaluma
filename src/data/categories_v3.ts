import type { CategoryV3 } from '../types';

export const SURVEY_VERSION_V3 = 'v3.0';
export const SURVEY_MATRIX_TITLE = 'Matriz Maestra de Evaluación GEDALUMA v3.0';
export const SURVEY_TOTAL_ACTIVE_KPIS = 42;

export const categoriesV3: CategoryV3[] = [
  {
    "id": "A",
    "code": "A",
    "name": "A. ORDEN, LIMPIEZA Y PRESENTACIÓN",
    "weight": 20,
    "weightDecimal": 0.2,
    "questions": [
      {
        "id": "a1",
        "code": "A1",
        "text": "A1. Exteriores de isla inferiores y superiores limpios.",
        "isCritical": false,
        "baseWeight": 1.8182,
        "baseWeightDecimal": 0.018181818181818184,
        "rubrics": {
          "0": "Existe suciedad evidente, acumulada o generalizada en las superficies inferiores, incompatible con el estándar de presentación GEDALUMA.",
          "40": "Se observan varias zonas con polvo, manchas o residuos visibles que deterioran la presentación y requieren limpieza específica.",
          "70": "Se identifica una mancha o suciedad menor, localizada y de corrección inmediata, sin afectar de forma relevante la imagen general.",
          "100": "Todas las superficies exteriores inferiores están limpias, sin polvo, residuos, derrames, grasa ni suciedad visible.",
          "NA": "Solo si la configuración física de la isla no posee superficies inferiores evaluables."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      },
      {
        "id": "a2",
        "code": "A2",
        "text": "A2. Paneles de vidrio sin manchas.",
        "isCritical": false,
        "baseWeight": 1.8182,
        "baseWeightDecimal": 0.018181818181818184,
        "rubrics": {
          "0": "Los vidrios presentan suciedad notoria, generalizada o acumulada que afecta claramente la imagen de la isla.",
          "40": "Existen varias huellas, manchas o marcas claramente visibles en uno o varios paneles y requieren limpieza.",
          "70": "Se observa una huella, marca o mancha menor y localizada, poco perceptible en la presentación general.",
          "100": "Todos los paneles visibles están transparentes y limpios, sin huellas, grasa, polvo, salpicaduras, residuos ni marcas visibles.",
          "NA": "Solo si la isla evaluada no dispone de paneles de vidrio."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      },
      {
        "id": "a3",
        "code": "A3",
        "text": "A3. Rejillas de equipos y luminarias limpias.",
        "isCritical": false,
        "baseWeight": 1.8182,
        "baseWeightDecimal": 0.018181818181818184,
        "rubrics": {
          "0": "Existe suciedad abundante, grasa o acumulación generalizada, o la condición puede afectar ventilación, iluminación o higiene.",
          "40": "Hay suciedad visible en varios elementos o acumulación que requiere limpieza programada prioritaria.",
          "70": "Existe acumulación leve y localizada en un elemento, sin obstrucción ni impacto relevante.",
          "100": "Todas las rejillas y luminarias observables están libres de polvo, grasa, residuos y acumulaciones.",
          "NA": "Solo si la isla no dispone del elemento evaluado."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      },
      {
        "id": "a4",
        "code": "A4",
        "text": "A4. Mesones limpios y ordenados.",
        "isCritical": false,
        "baseWeight": 1.8182,
        "baseWeightDecimal": 0.018181818181818184,
        "rubrics": {
          "0": "El mesón presenta suciedad, residuos, derrames o desorden generalizado que compromete la operación o la imagen.",
          "40": "Hay desorden o suciedad visible en parte del mesón que reduce el espacio útil o deteriora la presentación.",
          "70": "Existe un elemento fuera de lugar o una marca menor, corregible de inmediato sin afectar la atención.",
          "100": "Todos los mesones están limpios, secos, despejados y con únicamente los elementos necesarios para la operación.",
          "NA": "Solo si la isla no cuenta con mesón evaluable."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      },
      {
        "id": "a5",
        "code": "A5",
        "text": "A5. Paños (2) / trapeador limpios.",
        "isCritical": false,
        "baseWeight": 1.8182,
        "baseWeightDecimal": 0.018181818181818184,
        "rubrics": {
          "0": "Los implementos están sucios, contaminados, con mal olor o no aptos para limpieza; o faltan los implementos requeridos.",
          "40": "Uno o más elementos presentan suciedad evidente o condición deficiente que limita su uso higiénico.",
          "70": "Uno de los elementos presenta desgaste o suciedad leve, pero sigue apto y puede corregirse/cambiarse inmediatamente.",
          "100": "Los dos paños y el trapeador están limpios, en condición higiénica y disponibles para su uso correspondiente.",
          "NA": "Solo si GEDALUMA determina formalmente que alguno de estos implementos no corresponde a esa isla."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      },
      {
        "id": "a6",
        "code": "A6",
        "text": "A6. Piso limpio.",
        "isCritical": false,
        "baseWeight": 1.8182,
        "baseWeightDecimal": 0.018181818181818184,
        "rubrics": {
          "0": "Existe suciedad o derrame generalizado, acumulación de residuos o una condición que además genera riesgo de caída.",
          "40": "Se observan varias áreas sucias, húmedas o con residuos que requieren intervención y afectan la presentación.",
          "70": "Existe una mancha o residuo menor y localizado, sin riesgo y corregible inmediatamente.",
          "100": "Todo el piso del área de la isla está limpio, seco, sin residuos, manchas, derrames ni obstáculos.",
          "NA": "Solo si el piso del área no está bajo responsabilidad operativa de la isla y esto está previamente definido."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      },
      {
        "id": "a7",
        "code": "A7",
        "text": "A7. Área de lavabo limpia y seca.",
        "isCritical": false,
        "baseWeight": 1.8182,
        "baseWeightDecimal": 0.018181818181818184,
        "rubrics": {
          "0": "Existe suciedad, residuos, acumulación, mal olor o condición antihigiénica evidente en el área.",
          "40": "Hay humedad persistente, manchas, residuos o desorden visible que requiere limpieza específica.",
          "70": "Existe humedad o una marca menor y localizada, sin residuos ni condición antihigiénica.",
          "100": "Lavabo, grifería y superficie inmediata están limpios, secos, sin residuos, manchas, acumulación ni objetos impropios.",
          "NA": "Solo si la isla no dispone de lavabo propio."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      },
      {
        "id": "a8",
        "code": "A8",
        "text": "A8. Neveras limpias.",
        "isCritical": false,
        "baseWeight": 1.8182,
        "baseWeightDecimal": 0.018181818181818184,
        "rubrics": {
          "0": "Existe suciedad generalizada, residuos acumulados, derrames antiguos, olores o condición que compromete higiene del equipo.",
          "40": "Existe suciedad visible en varias zonas o un derrame/residuo que requiere limpieza prioritaria.",
          "70": "Se detecta una marca o suciedad menor localizada que no entra en contacto con producto y es corregible de inmediato.",
          "100": "Interior y exterior observable de las neveras están limpios, sin derrames, residuos, manchas, olores ni acumulación.",
          "NA": "Solo si la isla no dispone de neveras."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      },
      {
        "id": "a9",
        "code": "A9",
        "text": "A9. Congelador: filos y bordes limpios; neveras sin agua acumulada en la base.",
        "isCritical": false,
        "baseWeight": 1.8182,
        "baseWeightDecimal": 0.018181818181818184,
        "rubrics": {
          "0": "Suciedad generalizada, agua estancada recurrente o goteo que compromete higiene o seguridad.",
          "40": "Suciedad en varios bordes o agua acumulada en una base, sin riesgo inmediato; requiere limpieza y revisión de causa.",
          "70": "Una marca localizada o gotas aisladas, corregibles de inmediato, sin charcos ni riesgo.",
          "100": "Filos y bordes limpios, sin residuos; bases de neveras sin agua acumulada ni goteo persistente.",
          "NA": "Solo si no existen ninguno de los equipos evaluables."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      },
      {
        "id": "a10",
        "code": "A10",
        "text": "A10. Documentación habilitante vigente, verificable y disponible.",
        "isCritical": false,
        "baseWeight": 1.8182,
        "baseWeightDecimal": 0.018181818181818184,
        "rubrics": {
          "0": "Documento obligatorio confirmado vencido, suspendido, inexistente o ajeno al establecimiento.",
          "40": "No se logra verificar uno o más documentos exigibles durante la visita; requiere comprobación prioritaria, sin evidencia confirmada de vencimiento.",
          "70": "Todos vigentes y verificables; una copia o archivo presenta un defecto de organización corregible.",
          "100": "Todos los documentos exigibles según matriz aprobada están vigentes y verificables, en físico o digital.",
          "NA": "Solo si se acredita que ningún documento del alcance resulta exigible."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      },
      {
        "id": "a11",
        "code": "A11",
        "text": "A11. Bitácoras al día (limpieza y equipos).",
        "isCritical": false,
        "baseWeight": 1.8182,
        "baseWeightDecimal": 0.018181818181818184,
        "rubrics": {
          "0": "Las bitácoras no existen, no se usan o presentan vacíos generalizados que impiden demostrar el control.",
          "40": "Hay varios vacíos, retrasos o inconsistencias que impiden un seguimiento confiable de parte del período.",
          "70": "Existe uno o pocos registros pendientes o incompletos recientes, sin pérdida del seguimiento general.",
          "100": "Las bitácoras requeridas están completas hasta la fecha/turno correspondiente, legibles, coherentes y con registros verificables.",
          "NA": "Solo si una bitácora específica no corresponde al equipo/proceso existente en esa isla."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      }
    ]
  },
  {
    "id": "B",
    "code": "B",
    "name": "B. BPM – MANEJO DE ALIMENTOS",
    "weight": 20,
    "weightDecimal": 0.2,
    "questions": [
      {
        "id": "b1",
        "code": "B1",
        "text": "B1. Bandeja y/o gaveta de conos limpia y en buen estado; conos protegidos con capucha.",
        "isCritical": true,
        "baseWeight": 2.8571,
        "baseWeightDecimal": 0.028571428571428574,
        "rubrics": {
          "0": "Conos contaminados o expuestos a fuente de contaminación, o recipiente no apto para contacto alimentario.",
          "40": "Suciedad visible o deterioro que dificulta limpieza, o protección incompleta sin evidencia de contaminación; retirar elementos afectados hasta corregir.",
          "70": "Una desviación localizada de limpieza exterior o ajuste de capucha, corregible sin exposición contaminante.",
          "100": "Bandejas y gavetas limpias, secas e íntegras; conos protegidos con capucha fuera del servicio inmediato.",
          "NA": "Solo si la isla no utiliza conos ni sus recipientes."
        },
        "evidenceRule": "70%: registrar hallazgo. 40%: observación y acción correctiva obligatorias. 0%: observación, evidencia cuando sea viable y alerta/acción prioritaria. N/A: justificación obligatoria."
      },
      {
        "id": "b2",
        "code": "B2",
        "text": "B2. Productos sin caducar.",
        "isCritical": true,
        "baseWeight": 2.8571,
        "baseWeightDecimal": 0.028571428571428574,
        "rubrics": {
          "0": "Se encuentra al menos un producto caducado disponible para uso/venta o sin posibilidad razonable de verificar su vigencia.",
          "40": "Se detectan fallas relevantes de rotación o identificación que dificultan asegurar el control de vigencia, aunque no se confirma producto caducado.",
          "70": "Todos están vigentes, pero se detecta una desviación menor de rotación/identificación o un producto próximo a vencer que requiere gestión.",
          "100": "Todos los productos revisados están dentro de su fecha de vigencia y correctamente identificados para control.",
          "NA": "Solo si no existe producto sujeto a fecha de caducidad en el momento de la evaluación."
        },
        "evidenceRule": "70%: registrar hallazgo. 40%: observación y acción correctiva obligatorias. 0%: observación, evidencia cuando sea viable y alerta/acción prioritaria. N/A: justificación obligatoria."
      },
      {
        "id": "b3",
        "code": "B3",
        "text": "B3. Uso correcto de guantes (jugo – base – conos).",
        "isCritical": true,
        "baseWeight": 2.8571,
        "baseWeightDecimal": 0.028571428571428574,
        "rubrics": {
          "0": "No se usan cuando corresponde, se reutilizan de forma inadecuada o existe una práctica que compromete directamente la inocuidad.",
          "40": "El uso es inconsistente en varias oportunidades o existe una práctica que aumenta el riesgo y requiere reentrenamiento inmediato.",
          "70": "Se observa una desviación menor y aislada en técnica/cambio, corregida inmediatamente y sin contaminación del producto.",
          "100": "En todas las manipulaciones observadas que requieren guantes, se usan correctamente, se cambian cuando corresponde y no hay contaminación cruzada observable.",
          "NA": "Solo si durante la evaluación no ocurre ninguna manipulación que requiera guantes."
        },
        "evidenceRule": "70%: registrar hallazgo. 40%: observación y acción correctiva obligatorias. 0%: observación, evidencia cuando sea viable y alerta/acción prioritaria. N/A: justificación obligatoria."
      },
      {
        "id": "b4",
        "code": "B4",
        "text": "B4. Manos limpias - uñas cortas - sin esmalte.",
        "isCritical": true,
        "baseWeight": 2.8571,
        "baseWeightDecimal": 0.028571428571428574,
        "rubrics": {
          "0": "Se manipulan alimentos con manos visiblemente sucias, uñas incompatibles con el estándar o esmalte, sin corrección.",
          "40": "Existe una desviación evidente en una o más personas que requiere corrección antes de continuar la manipulación.",
          "70": "Se detecta una desviación menor de presentación en una persona que puede corregirse antes de manipular alimentos.",
          "100": "Todo el personal manipulador observado presenta manos limpias, uñas cortas y sin esmalte, conforme al estándar.",
          "NA": "Solo si no hay personal manipulador presente durante la evaluación."
        },
        "evidenceRule": "70%: registrar hallazgo. 40%: observación y acción correctiva obligatorias. 0%: observación, evidencia cuando sea viable y alerta/acción prioritaria. N/A: justificación obligatoria."
      },
      {
        "id": "b5",
        "code": "B5",
        "text": "B5. Tachos limpios, completos y en buen estado (base y tapa).",
        "isCritical": true,
        "baseWeight": 2.8571,
        "baseWeightDecimal": 0.028571428571428574,
        "rubrics": {
          "0": "Tacho contaminado, roto o incompleto de modo que compromete la inocuidad; retirar de uso.",
          "40": "Suciedad visible, componente faltante o tapa defectuosa que requiere corrección, sin riesgo inmediato de contaminación.",
          "70": "Una marca exterior o desgaste superficial, sin afectar higiene, cierre ni uso.",
          "100": "Todos los tachos requeridos están limpios, íntegros, completos, armados y con tapas funcionales.",
          "NA": "Solo si el procedimiento aprobado no requiere tachos."
        },
        "evidenceRule": "70%: registrar hallazgo. 40%: observación y acción correctiva obligatorias. 0%: observación, evidencia cuando sea viable y alerta/acción prioritaria. N/A: justificación obligatoria."
      },
      {
        "id": "b6",
        "code": "B6",
        "text": "B6. Productos reportados como devolución identificados.",
        "isCritical": true,
        "baseWeight": 2.8571,
        "baseWeightDecimal": 0.028571428571428574,
        "rubrics": {
          "0": "Los productos de devolución no están identificados/separados o existe riesgo real de reincorporarlos a venta/uso.",
          "40": "Hay productos de devolución con identificación incompleta o separación deficiente que puede generar confusión.",
          "70": "Existe una desviación menor de rotulado/ubicación, pero el producto permanece separado y reconocible.",
          "100": "Todo producto destinado a devolución está claramente separado, identificado y controlado para evitar uso o venta accidental.",
          "NA": "Si no existen productos reportados como devolución al momento de la evaluación."
        },
        "evidenceRule": "70%: registrar hallazgo. 40%: observación y acción correctiva obligatorias. 0%: observación, evidencia cuando sea viable y alerta/acción prioritaria. N/A: justificación obligatoria."
      },
      {
        "id": "b7",
        "code": "B7",
        "text": "B7. Cajoneras ordenadas, organizadas y limpias",
        "isCritical": true,
        "baseWeight": 2.8571,
        "baseWeightDecimal": 0.028571428571428574,
        "rubrics": {
          "0": "Existe suciedad acumulada, humedad persistente, residuos contaminantes, presencia de plagas o mezcla de insumos con productos químicos u objetos incompatibles, generando riesgo de contaminación o pérdida grave del control de almacenamiento",
          "40": "Una o varias cajoneras presentan suciedad visible, residuos menores o varios insumos desordenados, mezclados o fuera de sus espacios asignados. La condición dificulta la identificación, el acceso o la reposición y requiere limpieza y reorganización, sin evidencia de contaminación directa.",
          "70": "Se observa una única desviación menor y localizada de orden, organización o limpieza, como un insumo fuera de lugar o una marca superficial, corregible inmediatamente, sin afectar el control ni la higiene de los productos.",
          "100": "Todas las cajoneras están ordenadas, limpias, secas y libres de polvo, residuos, derrames y objetos ajenos a la operación. Los insumos están clasificados, separados, identificados cuando corresponde y ubicados en sus espacios asignados, facilitando su acceso y reposición sin riesgo de contaminación.",
          "NA": "Solo cuando la isla no dispone de cajoneras ni utiliza este sistema de almacenamiento, conforme a una configuración autorizada por GEDALUMA."
        },
        "evidenceRule": "70%: registrar hallazgo. 40%: observación y acción correctiva obligatorias. 0%: observación, evidencia cuando sea viable y alerta/acción prioritaria. N/A: justificación obligatoria."
      }
    ]
  },
  {
    "id": "C",
    "code": "C",
    "name": "C. EQUIPOS DE FRÍO",
    "weight": 10,
    "weightDecimal": 0.1,
    "questions": [
      {
        "id": "c1",
        "code": "C1",
        "text": "C1. Neveras con nivel de temperatura correcta (verificado por supervisor).",
        "isCritical": true,
        "baseWeight": 1.4286,
        "baseWeightDecimal": 0.014285714285714287,
        "rubrics": {
          "0": "Una nevera está claramente fuera del rango permitido o la condición compromete la conservación/cadena de frío.",
          "40": "Una lectura está fuera del rango por desviación moderada o hay inestabilidad que requiere intervención y seguimiento inmediato.",
          "70": "Se detecta una lectura cercana al límite del rango, sin producto comprometido, y se corrige/monitorea de inmediato.",
          "100": "Todas las neveras verificadas se encuentran dentro del rango de temperatura oficialmente definido por GEDALUMA para el producto almacenado.",
          "NA": "Solo si no existe nevera operativa o producto que requiera ese control durante la evaluación."
        },
        "evidenceRule": "70%: registrar hallazgo. 40%: observación y acción correctiva obligatorias. 0%: observación, evidencia cuando sea viable y alerta/acción prioritaria. N/A: justificación obligatoria."
      },
      {
        "id": "c2",
        "code": "C2",
        "text": "C2. Neveras con botellas correctamente perchadas y flujo de aire libre.",
        "isCritical": true,
        "baseWeight": 1.4286,
        "baseWeightDecimal": 0.014285714285714287,
        "rubrics": {
          "0": "El perchado bloquea claramente la circulación de aire o impide una conservación adecuada.",
          "40": "Varias botellas están mal ubicadas o reducen parcialmente el flujo de aire y requieren reorganización.",
          "70": "Existe una botella/sector ligeramente fuera de orden, sin bloquear de forma relevante el flujo de aire.",
          "100": "Las botellas están ordenadas según estándar y ninguna obstruye rejillas/salidas, permitiendo circulación de aire adecuada.",
          "NA": "Solo si la nevera no almacena botellas."
        },
        "evidenceRule": "70%: registrar hallazgo. 40%: observación y acción correctiva obligatorias. 0%: observación, evidencia cuando sea viable y alerta/acción prioritaria. N/A: justificación obligatoria."
      },
      {
        "id": "c3",
        "code": "C3",
        "text": "C3. Congeladores cargados hasta el nivel autorizado y sin acumulación anormal de hielo.",
        "isCritical": true,
        "baseWeight": 1.4286,
        "baseWeightDecimal": 0.014285714285714287,
        "rubrics": {
          "0": "Carga o hielo que impide cierre, compromete circulación o conservación; activar alerta y verificar temperatura.",
          "40": "Carga superior al límite o hielo que dificulta organización, sin evidencia de afectación de conservación; corregir y verificar.",
          "70": "Escarcha localizada sin afectar operación, con carga dentro del límite.",
          "100": "Carga dentro del límite documentado del equipo; hielo sin acumulación anormal; cierre y circulación libres.",
          "NA": "Solo si no existe congelador. Si falta referencia de carga, dejar evaluación pendiente, no aprobar por defecto."
        },
        "evidenceRule": "70%: registrar hallazgo. 40%: observación y acción correctiva obligatorias. 0%: observación, evidencia cuando sea viable y alerta/acción prioritaria. N/A: justificación obligatoria."
      },
      {
        "id": "c4",
        "code": "C4",
        "text": "C4. Cauchos de neveras en buen estado.",
        "isCritical": true,
        "baseWeight": 1.4286,
        "baseWeightDecimal": 0.014285714285714287,
        "rubrics": {
          "0": "El caucho está roto, desprendido o no sella, comprometiendo la conservación/eficiencia del equipo.",
          "40": "Hay deterioro visible o sello parcial que requiere mantenimiento/reemplazo próximo.",
          "70": "Existe desgaste menor sin pérdida apreciable de sello.",
          "100": "Todos los cauchos están íntegros, limpios, correctamente fijados y sellan completamente.",
          "NA": "Solo si el equipo no utiliza este tipo de sello."
        },
        "evidenceRule": "70%: registrar hallazgo. 40%: observación y acción correctiva obligatorias. 0%: observación, evidencia cuando sea viable y alerta/acción prioritaria. N/A: justificación obligatoria."
      },
      {
        "id": "c5",
        "code": "C5",
        "text": "C5. Extractores de aire funcionando.",
        "isCritical": true,
        "baseWeight": 1.4286,
        "baseWeightDecimal": 0.014285714285714287,
        "rubrics": {
          "0": "Uno o más extractores requeridos no funcionan o la ventilación queda comprometida.",
          "40": "Funcionan parcialmente, con rendimiento reducido o falla intermitente que requiere mantenimiento.",
          "70": "Funcionan, pero presentan una anomalía menor que no reduce significativamente su función.",
          "100": "Todos los extractores requeridos en la isla encienden y funcionan de manera normal, sin ruido/falla evidente.",
          "NA": "Solo si la isla no dispone ni requiere extractor."
        },
        "evidenceRule": "70%: registrar hallazgo. 40%: observación y acción correctiva obligatorias. 0%: observación, evidencia cuando sea viable y alerta/acción prioritaria. N/A: justificación obligatoria."
      },
      {
        "id": "c6",
        "code": "C6",
        "text": "C6. Perillas de control equipos de frío en buen estado y en el nivel correcto de temperatura",
        "isCritical": true,
        "baseWeight": 1.4286,
        "baseWeightDecimal": 0.014285714285714287,
        "rubrics": {
          "0": "Falta una perilla, está rota, no permite regular el equipo o presenta una configuración incorrecta que coincide con una temperatura fuera del rango autorizado y compromete la conservación de los productos.",
          "40": "Una o más perillas están flojas, deterioradas, poco legibles o configuradas incorrectamente. Requieren ajuste o mantenimiento prioritario, aunque la temperatura verificada permanece dentro del rango permitido.",
          "70": "Una perilla presenta desgaste superficial o ligera desviación de ajuste, corregible inmediatamente, sin afectar su funcionamiento ni la temperatura de conservación.",
          "100": "Todas las perillas están completas, firmes, legibles, funcionales y ajustadas al nivel establecido por GEDALUMA. La temperatura real del equipo se encuentra dentro del rango autorizado para los productos almacenados.",
          "NA": "Solo cuando el equipo no utiliza perillas ni controles manuales equivalentes, conforme a su diseño."
        },
        "evidenceRule": "70%: registrar hallazgo. 40%: observación y acción correctiva obligatorias. 0%: observación, evidencia cuando sea viable y alerta/acción prioritaria. N/A: justificación obligatoria."
      },
      {
        "id": "c7",
        "code": "C7",
        "text": "C7. Neveras identificadas (bodega y venta).",
        "isCritical": false,
        "baseWeight": 1.4286,
        "baseWeightDecimal": 0.014285714285714287,
        "rubrics": {
          "0": "No existe identificación o la existente induce a error operativo.",
          "40": "Falta o es confusa la identificación de una parte de los equipos y requiere corrección.",
          "70": "Una identificación presenta desgaste menor pero sigue siendo legible e inequívoca.",
          "100": "Todas las neveras están identificadas claramente según su función (bodega/venta) conforme al estándar.",
          "NA": "Solo si existe un único equipo y GEDALUMA ha definido que no requiere diferenciación."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      }
    ]
  },
  {
    "id": "D",
    "code": "D",
    "name": "D. INVENTARIOS",
    "weight": 15,
    "weightDecimal": 0.15,
    "questions": [
      {
        "id": "d1",
        "code": "D1",
        "text": "D1. Caja chica completa y variada por denominación de moneda.",
        "isCritical": false,
        "baseWeight": 5,
        "baseWeightDecimal": 0.05,
        "rubrics": {
          "0": "La caja chica está incompleta de forma relevante o no permite operar adecuadamente.",
          "40": "Existe insuficiente variedad o una diferencia que dificulta entregar cambio y requiere reposición/regularización.",
          "70": "El monto está completo, pero existe una carencia menor de alguna denominación que no impide operar normalmente.",
          "100": "La caja chica contiene el monto definido y una combinación suficiente de denominaciones para operar y entregar cambio.",
          "NA": "Solo si la isla no maneja caja chica por disposición formal."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      },
      {
        "id": "d2",
        "code": "D2",
        "text": "D2. Conciliación de inventario físico vs. sistema y registro de novedades",
        "isCritical": true,
        "baseWeight": 5,
        "baseWeightDecimal": 0.05,
        "rubrics": {
          "0": "Diferencia material sin sustento según umbral aprobado, ausencia de control o alteración comprobada de registros.",
          "40": "Diferencias no registradas o registros incompletos que requieren recuento e investigación, sin evidencia de condición grave.",
          "70": "Una omisión formal de registro, corregible con evidencia disponible; ninguna diferencia material sin justificar.",
          "100": "Conteo y sistema al mismo corte coinciden tras movimientos sustentados; diferencias previas registradas con producto, cantidades, fecha, causa o investigación y seguimiento.",
          "NA": "Solo por imposibilidad excepcional documentada y autorizada; ausencia de diferencias no es N/A."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      },
      {
        "id": "d3",
        "code": "D3",
        "text": "D3. Stock de productos suficiente.",
        "isCritical": false,
        "baseWeight": 5,
        "baseWeightDecimal": 0.05,
        "rubrics": {
          "0": "La dependiente omitió realizar el pedido, lo efectuó fuera del plazo establecido o solicitó cantidades claramente insuficientes, ocasionando faltantes de productos principales o pérdida de oportunidades de venta por una causa atribuible a su gestión.",
          "40": "El sistema evidencia que la dependiente solicitó cantidades insuficientes de uno o varios productos, pese a contar con información de inventario y ventas que permitía anticipar la necesidad. Esto genera existencias bajas o riesgo de desabastecimiento.",
          "70": "Se identifica una desviación menor en la cantidad solicitada de un producto secundario, sin afectar significativamente las ventas. La revisión del sistema confirma que el pedido fue realizado oportunamente y permite una corrección sencilla.",
          "100": "La dependiente realizó oportunamente pedidos suficientes, considerando inventario disponible, ventas habituales y necesidades de reposición. El sistema confirma una planificación adecuada para mantener el abastecimiento hasta el siguiente despacho.",
          "NA": "Solo cuando no sea posible evaluar la responsabilidad de la dependiente por una causa objetiva y documentada, autorizada por GEDALUMA."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      }
    ]
  },
  {
    "id": "E",
    "code": "E",
    "name": "E. IMAGEN DE MARCA",
    "weight": 5,
    "weightDecimal": 0.05,
    "questions": [
      {
        "id": "e1",
        "code": "E1",
        "text": "E1. Acrílicos en buen estado.",
        "isCritical": false,
        "baseWeight": 2.5,
        "baseWeightDecimal": 0.025,
        "rubrics": {
          "0": "Hay acrílicos rotos, faltantes o en condición que afecta claramente imagen o seguridad.",
          "40": "Uno o más acrílicos presentan deterioro visible, opacidad, fisura menor o fijación deficiente.",
          "70": "Existe rayón/desgaste menor que no afecta presentación ni función.",
          "100": "Todos los acrílicos están limpios, transparentes, completos, firmes y sin roturas o daños visibles.",
          "NA": "Solo si la isla no dispone de acrílicos."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      },
      {
        "id": "e2",
        "code": "E2",
        "text": "E2. Uniforme completo y en buen estado.",
        "isCritical": false,
        "baseWeight": 2.5,
        "baseWeightDecimal": 0.025,
        "rubrics": {
          "0": "Existe incumplimiento evidente/generalizado del uniforme o una condición incompatible con la imagen de marca.",
          "40": "Una o más personas presentan uniforme incompleto, deteriorado o presentación inconsistente que requiere corrección.",
          "70": "Se observa una desviación menor y aislada en una persona, corregible y sin deterioro significativo de imagen.",
          "100": "Todo el personal presente usa el uniforme completo definido, limpio, en buen estado y con presentación consistente.",
          "NA": "Solo si no hay personal operativo presente, situación que debe justificarse."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      }
    ]
  },
  {
    "id": "F",
    "code": "F",
    "name": "F. SEGURIDAD – TECNOLOGÍA Y CONTROL",
    "weight": 10,
    "weightDecimal": 0.1,
    "questions": [
      {
        "id": "f1",
        "code": "F1",
        "text": "F1. Tomacorrientes y cables eléctricos en buen estado y condiciones seguras",
        "isCritical": true,
        "baseWeight": 2,
        "baseWeightDecimal": 0.02,
        "rubrics": {
          "0": "Existe al menos un tomacorriente roto, quemado, con partes eléctricas expuestas o señales de sobrecalentamiento; o un cable con conductor expuesto, aislamiento comprometido, empalme inseguro o condición que represente riesgo de descarga eléctrica o incendio.",
          "40": "Se observan cables mal organizados, sometidos a tensión mecánica o con protección externa deteriorada, o tomacorrientes con desgaste o fijación deficiente que requieren revisión técnica prioritaria, sin evidencia de peligro eléctrico inmediato.",
          "70": "Se identifica una desviación menor y localizada de presentación u orden en cables o tomacorrientes, sin deterioro del aislamiento, pérdida de fijación, calentamiento ni riesgo eléctrico observable. Es corregible inmediatamente.",
          "100": "Todos los tomacorrientes están completos, firmes y sin daños visibles. Los cables están íntegros, correctamente aislados, ordenados y protegidos, sin conductores expuestos, empalmes inseguros, sobrecargas ni señales de calentamiento.",
          "NA": "Solo cuando no existan tomacorrientes ni cables eléctricos evaluables bajo responsabilidad de la isla, con justificación documentada."
        },
        "evidenceRule": "70%: registrar hallazgo. 40%: observación y acción correctiva obligatorias. 0%: observación, evidencia cuando sea viable y alerta/acción prioritaria. N/A: justificación obligatoria."
      },
      {
        "id": "f2",
        "code": "F2",
        "text": "F2. Ubicación adecuada de extintor (si aplica).",
        "isCritical": true,
        "baseWeight": 2,
        "baseWeightDecimal": 0.02,
        "rubrics": {
          "0": "No está disponible cuando corresponde, está inaccesible/obstruido o su ubicación impide respuesta adecuada.",
          "40": "Está disponible pero parcialmente obstruido, mal señalizado o en ubicación que dificulta acceso rápido.",
          "70": "Existe una desviación menor de señalización/posición, manteniéndose accesible y utilizable.",
          "100": "El extintor requerido está visible, señalizado, accesible, sin obstrucciones y ubicado en el punto definido.",
          "NA": "Cuando el extintor no corresponde a la isla según la responsabilidad formal del establecimiento/centro comercial."
        },
        "evidenceRule": "70%: registrar hallazgo. 40%: observación y acción correctiva obligatorias. 0%: observación, evidencia cuando sea viable y alerta/acción prioritaria. N/A: justificación obligatoria."
      },
      {
        "id": "f3",
        "code": "F3",
        "text": "F3. Equipos tecnológicos protegidos (con UPS).",
        "isCritical": false,
        "baseWeight": 2,
        "baseWeightDecimal": 0.02,
        "rubrics": {
          "0": "Los equipos críticos que requieren UPS están sin protección o la UPS no funciona.",
          "40": "Parte de los equipos requeridos carece de protección o la UPS presenta funcionamiento dudoso y requiere revisión.",
          "70": "Existe una desviación menor en un equipo secundario o en orden de conexión, sin pérdida relevante de protección.",
          "100": "Todos los equipos definidos por GEDALUMA que requieren UPS están conectados y protegidos mediante UPS funcional.",
          "NA": "Solo si no existen equipos que requieran UPS según estándar GEDALUMA."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      },
      {
        "id": "f4",
        "code": "F4",
        "text": "F4. Kit de protección y cierre de isla: cobertores, candados y llaves",
        "isCritical": true,
        "baseWeight": 2,
        "baseWeightDecimal": 0.02,
        "rubrics": {
          "0": "Falta un elemento indispensable del kit, existen cobertores inutilizables o los candados o llaves están ausentes, rotos o no permiten asegurar correctamente la isla, comprometiendo su protección o seguridad.",
          "40": "Uno o más cobertores presentan desgaste o roturas que reducen parcialmente su protección, o un candado o llave presenta dificultad de funcionamiento o control incompleto. Se requiere corrección o reposición prioritaria, aunque todavía es posible asegurar la isla.",
          "70": "Se observa una desviación menor y localizada, como desgaste superficial de un cobertor o detalle de identificación de una llave, sin afectar la protección, disponibilidad ni seguridad del cierre.",
          "100": "El kit está completo. Todos los cobertores están limpios, íntegros, sin roturas y protegen correctamente la isla. Los candados y llaves están disponibles, identificados, en buen estado y funcionan correctamente, garantizando un cierre seguro.",
          "NA": "Solo cuando GEDALUMA haya autorizado formalmente un sistema de protección y cierre diferente que no requiera este kit. Debe existir justificación documentada."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      },
      {
        "id": "f5",
        "code": "F5",
        "text": "F5. Conexiones eléctricas en buen estado.",
        "isCritical": true,
        "baseWeight": 2,
        "baseWeightDecimal": 0.02,
        "rubrics": {
          "0": "Existe condición insegura evidente: sobrecarga, calentamiento, chispa, partes expuestas o conexión improvisada peligrosa.",
          "40": "Hay conexiones improvisadas, sobrecarga potencial o deterioro que requiere revisión técnica prioritaria.",
          "70": "Existe un detalle menor de orden/fijación sin riesgo eléctrico apreciable.",
          "100": "Las conexiones visibles están firmes, protegidas, ordenadas y sin sobrecarga, improvisaciones ni señales de calentamiento.",
          "NA": "Solo si no existen conexiones evaluables bajo responsabilidad de la isla."
        },
        "evidenceRule": "70%: registrar hallazgo. 40%: observación y acción correctiva obligatorias. 0%: observación, evidencia cuando sea viable y alerta/acción prioritaria. N/A: justificación obligatoria."
      }
    ]
  },
  {
    "id": "G",
    "code": "G",
    "name": "G. CICLO DE VENTA Y GENERACIÓN DE INGRESOS",
    "weight": 20,
    "weightDecimal": 0.2,
    "questions": [
      {
        "id": "g1",
        "code": "G1",
        "text": "G1. El/La vendedor(a) se comunica de forma respetuosa durante toda la interacción.",
        "isCritical": false,
        "baseWeight": 2.8571,
        "baseWeightDecimal": 0.028571428571428574,
        "rubrics": {
          "0": "Se observa trato irrespetuoso, confrontativo, despectivo o claramente incompatible con el estándar de servicio.",
          "40": "En varias interacciones el trato es frío, poco cordial o inconsistente y requiere coaching.",
          "70": "Presenta una desviación menor y aislada de tono/forma, sin generar trato inadecuado al cliente.",
          "100": "En todas las interacciones observadas mantiene tono cordial, lenguaje respetuoso, disposición y trato profesional.",
          "NA": "Solo si no se observa ninguna interacción con clientes durante el período definido."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      },
      {
        "id": "g2",
        "code": "G2",
        "text": "G2. El/La vendedor(a) saluda y reconoce la presencia del cliente al llegar.",
        "isCritical": false,
        "baseWeight": 2.8571,
        "baseWeightDecimal": 0.028571428571428574,
        "rubrics": {
          "0": "No saluda ni reconoce sistemáticamente la llegada de clientes durante las observaciones.",
          "40": "Omite el saludo/reconocimiento en varias oportunidades o lo realiza de manera tardía/inconsistente.",
          "70": "Omite o retrasa el saludo en una oportunidad aislada, manteniendo buen reconocimiento general.",
          "100": "Reconoce y saluda oportunamente a todos o prácticamente todos los clientes observados, aun cuando esté atendiendo a otra persona.",
          "NA": "Solo si no ingresa ningún cliente durante el período de observación."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      },
      {
        "id": "g3",
        "code": "G3",
        "text": "G3. El/La vendedor(a) mantiene enfocada la atención, sin distracciones personales o actividades irrelevantes.",
        "isCritical": false,
        "baseWeight": 2.8571,
        "baseWeightDecimal": 0.028571428571428574,
        "rubrics": {
          "0": "Las distracciones son frecuentes o provocan abandono, demora significativa o mala experiencia del cliente.",
          "40": "Se observan varias distracciones que interrumpen o reducen la calidad/rapidez de atención.",
          "70": "Existe una distracción breve y aislada que no afecta de manera relevante el servicio.",
          "100": "Durante las interacciones observadas mantiene atención en el cliente y evita celular, conversaciones personales u otras distracciones irrelevantes.",
          "NA": "Solo si no existe oportunidad real de observar atención al cliente."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      },
      {
        "id": "g4",
        "code": "G4",
        "text": "G4. Explica las opciones o características del producto de manera clara.",
        "isCritical": false,
        "baseWeight": 2.8571,
        "baseWeightDecimal": 0.028571428571428574,
        "rubrics": {
          "0": "No puede/no intenta explicar opciones relevantes o entrega información incorrecta que afecta la decisión.",
          "40": "Las explicaciones son repetidamente incompletas, confusas o requieren que el cliente insista para obtener información.",
          "70": "Brinda información correcta pero incompleta o poco proactiva en una oportunidad aislada.",
          "100": "Cuando el cliente requiere orientación, explica con claridad las opciones/características relevantes y facilita la decisión de compra.",
          "NA": "Si ningún cliente solicita orientación y no existe una oportunidad razonable de explicar opciones durante la observación."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      },
      {
        "id": "g5",
        "code": "G5",
        "text": "G5. Ofrece proactivamente productos complementarios o alternativas de compra",
        "isCritical": false,
        "baseWeight": 2.8571,
        "baseWeightDecimal": 0.028571428571428574,
        "rubrics": {
          "0": "No ofrece productos complementarios en oportunidades claras de venta ni propone alternativas cuando el producto solicitado está agotado. La atención es pasiva y se pierden oportunidades comerciales por falta de iniciativa.",
          "40": "Ofrece productos complementarios o alternativas solo ocasionalmente, de manera poco proactiva, genérica o poco relacionada con las necesidades del cliente. Se evidencian oportunidades de venta desaprovechadas.",
          "70": "Realiza recomendaciones complementarias o propone alternativas en la mayoría de las oportunidades, pero omite una ocasión clara o presenta una recomendación poco específica, sin afectar significativamente la experiencia del cliente.",
          "100": "En todas las oportunidades pertinentes observadas, la vendedora recomienda espontáneamente un producto complementario específico y relacionado con la compra. Cuando el producto solicitado no está disponible, ofrece inmediatamente una alternativa adecuada, explica sus beneficios y procura conservar la intención de compra, sin presionar al cliente.",
          "NA": "Solo cuando durante la observación no existan oportunidades razonables de recomendar productos complementarios ni situaciones de falta de disponibilidad que permitan evaluar estas conductas."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      },
      {
        "id": "g6",
        "code": "G6",
        "text": "G6. Pregunta si el cliente desea factura con datos o consumidor final y entrega el ticket o comprobante impreso adecuadamente.",
        "isCritical": true,
        "baseWeight": 2.8571,
        "baseWeightDecimal": 0.028571428571428574,
        "rubrics": {
          "0": "No aplica el procedimiento de facturación/comprobante de forma sistemática o se detecta una práctica contraria al control establecido.",
          "40": "Se repiten varias omisiones en preguntar/entregar comprobante, evidenciando aplicación inconsistente del procedimiento.",
          "70": "Existe una omisión aislada en la pregunta o entrega, sin patrón recurrente y corregible mediante recordatorio.",
          "100": "En todas las ventas observadas aplicables, consulta correctamente el tipo de factura y entrega el comprobante según procedimiento.",
          "NA": "Solo en transacciones donde legal/operativamente el procedimiento no sea aplicable; justificar."
        },
        "evidenceRule": "70%: registrar hallazgo. 40%: observación y acción correctiva obligatorias. 0%: observación, evidencia cuando sea viable y alerta/acción prioritaria. N/A: justificación obligatoria."
      },
      {
        "id": "g7",
        "code": "G7",
        "text": "G7. El/La vendedor(a) confirma y facilita adecuadamente la forma de pago (tarjeta de crédito/débito, efectivo).",
        "isCritical": false,
        "baseWeight": 2.8571,
        "baseWeightDecimal": 0.028571428571428574,
        "rubrics": {
          "0": "No informa/procesa correctamente un medio disponible o genera una falla atribuible al procedimiento que impide/deteriora el cierre.",
          "40": "Se observan dificultades repetidas, información incompleta o manejo poco ágil de los medios de pago.",
          "70": "Existe una demora o explicación menor aislada, sin afectar significativamente el cierre.",
          "100": "Comunica y procesa correctamente las formas de pago disponibles, confirma el medio elegido y facilita el cierre sin fricción evitable.",
          "NA": "Solo si no se concreta ninguna transacción durante el período de observación."
        },
        "evidenceRule": "70%: registrar desviación breve. 40% y 0%: observación y acción correctiva obligatorias; fotografía cuando aporte evidencia. N/A: justificación obligatoria."
      }
    ]
  }
];
