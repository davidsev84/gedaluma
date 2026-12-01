import type { CategoryV3 } from '../types';

export const SURVEY_VERSION_V2_ARCHIVED = 'v2.0-archived';

const emptyRubrics = { '100': '', '70': '', '40': '', '0': '', NA: '' };

/**
 * Versión archivada (inactiva) de la encuesta anterior para proteger
 * la integridad referencial y visualización/PDF de evaluaciones históricas.
 * Toda nueva evaluación utiliza exclusivamente `categoriesV3` (v3.0).
 */
export const categoriesV2Archived: CategoryV3[] = [
  {
    id: 'A', code: 'A', name: 'A. ORDEN, LIMPIEZA Y PRESENTACIÓN', weight: 20,
    questions: [
      { id: 'a1', code: 'A1', text: 'A1. Exteriores de isla inferiores limpios.', isCritical: false, rubrics: emptyRubrics },
      { id: 'a2', code: 'A2', text: 'A2. Exteriores de isla superiores limpios.', isCritical: false, rubrics: emptyRubrics },
      { id: 'a3', code: 'A3', text: 'A3. Paneles de vidrio sin manchas.', isCritical: false, rubrics: emptyRubrics },
      { id: 'a4', code: 'A4', text: 'A4. Rejillas de equipos y luminarias limpias.', isCritical: false, rubrics: emptyRubrics },
      { id: 'a5', code: 'A5', text: 'A5. Mesones limpios y ordenados.', isCritical: false, rubrics: emptyRubrics },
      { id: 'a6', code: 'A6', text: 'A6. Cajoneras limpias y ordenadas.', isCritical: false, rubrics: emptyRubrics },
      { id: 'a7', code: 'A7', text: 'A7. Paños (2) / trapeador limpios.', isCritical: false, rubrics: emptyRubrics },
      { id: 'a8', code: 'A8', text: 'A8. Piso limpio.', isCritical: false, rubrics: emptyRubrics },
      { id: 'a9', code: 'A9', text: 'A9. Área de lavabo limpia y seca.', isCritical: false, rubrics: emptyRubrics },
      { id: 'a10', code: 'A10', text: 'A10. Neveras limpias.', isCritical: false, rubrics: emptyRubrics },
      { id: 'a11', code: 'A11', text: 'A11. Congelador con filos limpios.', isCritical: false, rubrics: emptyRubrics },
      { id: 'a12', code: 'A12', text: 'A12. Sobre de documentos legales completos.', isCritical: false, rubrics: emptyRubrics },
      { id: 'a13', code: 'A13', text: 'A13. Bitácoras al día (limpieza y equipos).', isCritical: false, rubrics: emptyRubrics },
    ]
  },
  {
    id: 'B', code: 'B', name: 'B. BPM – MANEJO DE ALIMENTOS', weight: 20,
    questions: [
      { id: 'b1', code: 'B1', text: 'B1. Conos protegidos con capucha.', isCritical: true, rubrics: emptyRubrics },
      { id: 'b2', code: 'B2', text: 'B2. Productos sin caducar.', isCritical: true, rubrics: emptyRubrics },
      { id: 'b3', code: 'B3', text: 'B3. Uso correcto de guantes (jugo – base – conos).', isCritical: true, rubrics: emptyRubrics },
      { id: 'b4', code: 'B4', text: 'B4. Manos limpias - uñas cortas - sin esmalte.', isCritical: true, rubrics: emptyRubrics },
      { id: 'b5', code: 'B5', text: 'B5. Bandeja y/o gaveta de conos limpios y en buen estado.', isCritical: false, rubrics: emptyRubrics },
      { id: 'b6', code: 'B6', text: 'B6. Tachos limpios y completos (jugo – base).', isCritical: true, rubrics: emptyRubrics },
      { id: 'b7', code: 'B7', text: 'B7. Productos reportados como devolución identificados.', isCritical: true, rubrics: emptyRubrics },
      { id: 'b8', code: 'B8', text: 'B8. Tacho en buen estado (tapas).', isCritical: true, rubrics: emptyRubrics },
      { id: 'b9', code: 'B9', text: 'B9. Cajoneras organizadas por insumo.', isCritical: true, rubrics: emptyRubrics },
    ]
  },
  {
    id: 'C', code: 'C', name: 'C. EQUIPOS DE FRÍO', weight: 10,
    questions: [
      { id: 'c1', code: 'C1', text: 'C1. Neveras con nivel de temperatura correcta (verificado por supervisor).', isCritical: true, rubrics: emptyRubrics },
      { id: 'c2', code: 'C2', text: 'C2. Neveras con botellas correctamente perchadas y flujo de aire libre.', isCritical: true, rubrics: emptyRubrics },
      { id: 'c3', code: 'C3', text: 'C3. Congeladoras sin acumulación de hielo.', isCritical: true, rubrics: emptyRubrics },
      { id: 'c4', code: 'C4', text: 'C4. Cauchos de neveras en buen estado.', isCritical: true, rubrics: emptyRubrics },
      { id: 'c5', code: 'C5', text: 'C5. Extractores de aire funcionando.', isCritical: true, rubrics: emptyRubrics },
      { id: 'c6', code: 'C6', text: 'C6. Perillas de control equipos de frío en buen estado.', isCritical: true, rubrics: emptyRubrics },
      { id: 'c7', code: 'C7', text: 'C7. Perillas de equipos de frío en el nivel correcto de temperatura.', isCritical: true, rubrics: emptyRubrics },
      { id: 'c8', code: 'C8', text: 'C8. Neveras identificadas (bodega y venta).', isCritical: false, rubrics: emptyRubrics },
      { id: 'c9', code: 'C9', text: 'C9. Congeladores perchados según nivel de altura indicado de cada equipo.', isCritical: true, rubrics: emptyRubrics },
    ]
  },
  {
    id: 'D', code: 'D', name: 'D. INVENTARIOS', weight: 15,
    questions: [
      { id: 'd1', code: 'D1', text: 'D1. Caja chica completa y variada por denominación de moneda.', isCritical: false, rubrics: emptyRubrics },
      { id: 'd2', code: 'D2', text: 'D2. Control de inventario según cuaderno de novedades.', isCritical: false, rubrics: emptyRubrics },
      { id: 'd3', code: 'D3', text: 'D3. Stock de productos suficiente.', isCritical: false, rubrics: emptyRubrics },
    ]
  },
  {
    id: 'E', code: 'E', name: 'E. IMAGEN DE MARCA', weight: 5,
    questions: [
      { id: 'e1', code: 'E1', text: 'E1. Material gráfico actualizado y en buen estado.', isCritical: false, rubrics: emptyRubrics },
      { id: 'e2', code: 'E2', text: 'E2. Acrílicos en buen estado.', isCritical: false, rubrics: emptyRubrics },
      { id: 'e3', code: 'E3', text: 'E3. Uniforme completo y en buen estado.', isCritical: false, rubrics: emptyRubrics },
      { id: 'e4', code: 'E4', text: 'E4. Stickers de equipos actualizados y en buen estado.', isCritical: false, rubrics: emptyRubrics },
      { id: 'e5', code: 'E5', text: 'E5. Menú de productos actualizado.', isCritical: false, rubrics: emptyRubrics },
    ]
  },
  {
    id: 'F', code: 'F', name: 'F. SEGURIDAD – TECNOLOGÍA Y CONTROL', weight: 10,
    questions: [
      { id: 'f1', code: 'F1', text: 'F1. Tomacorrientes en buen estado.', isCritical: true, rubrics: emptyRubrics },
      { id: 'f2', code: 'F2', text: 'F2. Cables en buen estado.', isCritical: true, rubrics: emptyRubrics },
      { id: 'f3', code: 'F3', text: 'F3. Ubicación adecuada de extintor (si aplica).', isCritical: true, rubrics: emptyRubrics },
      { id: 'f4', code: 'F4', text: 'F4. Equipos tecnológicos protegidos (con UPS).', isCritical: false, rubrics: emptyRubrics },
      { id: 'f5', code: 'F5', text: 'F5. Cobertores en buen estado.', isCritical: false, rubrics: emptyRubrics },
      { id: 'f6', code: 'F6', text: 'F6. Candados y llaves en buen estado.', isCritical: true, rubrics: emptyRubrics },
      { id: 'f7', code: 'F7', text: 'F7. Conexiones eléctricas en buen estado.', isCritical: true, rubrics: emptyRubrics },
    ]
  },
  {
    id: 'G', code: 'G', name: 'G. CICLO DE VENTA Y GENERACIÓN DE INGRESOS', weight: 20,
    questions: [
      { id: 'g1', code: 'G1', text: 'G1. La vendedora se comunica de forma respetuosa durante toda la interacción.', isCritical: false, rubrics: emptyRubrics },
      { id: 'g2', code: 'G2', text: 'G2. La vendedora saluda y reconoce la presencia del cliente al llegar.', isCritical: false, rubrics: emptyRubrics },
      { id: 'g3', code: 'G3', text: 'G3. La vendedora mantiene enfocada la atención, sin distracciones personales o actividades irrelevantes.', isCritical: false, rubrics: emptyRubrics },
      { id: 'g4', code: 'G4', text: 'G4. Explica las opciones o características del producto de manera clara.', isCritical: false, rubrics: emptyRubrics },
      { id: 'g5', code: 'G5', text: 'G5. Ofrece espontáneamente un producto complementario específico y relacionado con la compra.', isCritical: false, rubrics: emptyRubrics },
      { id: 'g6', code: 'G6', text: 'G6. Luego de al menos 10 observaciones en venta, se evalúa la atención que brinda al cliente.', isCritical: false, rubrics: emptyRubrics },
      { id: 'g7', code: 'G7', text: 'G7. Pregunta si el cliente desea factura con datos o consumidor final y entrega el ticket o comprobante impreso adecuadamente.', isCritical: true, rubrics: emptyRubrics },
      { id: 'g8', code: 'G8', text: 'G8. La vendedora confirma y facilita adecuadamente la forma de pago (tarjeta de crédito/débito, efectivo).', isCritical: false, rubrics: emptyRubrics },
      { id: 'g9', code: 'G9', text: 'G9. La vendedora ofrece una alternativa adecuada de manera proactiva cuando el producto solicitado no está disponible.', isCritical: false, rubrics: emptyRubrics },
      { id: 'g10', code: 'G10', text: 'G10. Observación cualitativa (no puntúa): Describir una conducta concreta que podría mejorar.', isCritical: false, rubrics: emptyRubrics, type: 'text' },
    ]
  }
];
