import type { ActionItem, Audit } from '~~/shared/types/audit'
import { calculateItemPoints, getHealthStatusLabel } from '~~/shared/utils/scoring'

async function getPdfMake() {
  const pdfMakeModule = await import('pdfmake/build/pdfmake')
  const pdfFontsModule = await import('pdfmake/build/vfs_fonts')
  const pdfMake = (pdfMakeModule.default || pdfMakeModule) as any
  const fonts = (pdfFontsModule.default || pdfFontsModule) as any
  pdfMake.vfs = fonts?.pdfMake?.vfs || fonts?.vfs || fonts
  return pdfMake
}

// Convert SVG data URLs to PNG data URLs so pdfmake embeds sample and uploaded photos seamlessly
async function normalizeImageForPdf(dataUrl: string): Promise<string | null> {
  if (!dataUrl) return null
  if (dataUrl.startsWith('data:image/png') || dataUrl.startsWith('data:image/jpeg') || dataUrl.startsWith('data:image/jpg')) {
    return dataUrl
  }
  return await new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth || 640
      canvas.height = img.naturalHeight || 420
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(null)
        return
      }
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/png'))
    }
    img.onerror = () => resolve(null)
    img.src = dataUrl
  })
}

export function usePdfReports() {
  const isGenerating = ref(false)
  const store = useAuditStore()

  async function downloadCommitmentsPdf(audit: Audit, actionItems: ActionItem[]) {
    if (!import.meta.client) return
    isGenerating.value = true
    const orgName = store.organization.name.toUpperCase()
    const orgSlug = store.organization.slug || 'sonda'
    try {
      const pdfMake = await getPdfMake()
      const signatureImg = audit.managerSignature?.dataUrl
        ? await normalizeImageForPdf(audit.managerSignature.dataUrl)
        : null

      const evidenceBlocks: any[] = []
      for (const item of actionItems) {
        const beforeImg = item.photosBefore[0]?.dataUrl
          ? await normalizeImageForPdf(item.photosBefore[0].dataUrl)
          : null
        const afterImg = item.photosAfter[0]?.dataUrl
          ? await normalizeImageForPdf(item.photosAfter[0].dataUrl)
          : null

        if (beforeImg || afterImg) {
          evidenceBlocks.push({
            margin: [0, 8, 0, 8],
            unbreakable: true,
            stack: [
              { text: `${item.itemTitle} (${item.urgency})`, bold: true, fontSize: 10, color: '#0f172a', margin: [0, 0, 0, 3] },
              { text: `Acción: ${item.correctiveAction}`, fontSize: 9, color: '#475569', margin: [0, 0, 0, 6] },
              {
                columns: [
                  beforeImg
                    ? {
                        width: '48%',
                        stack: [
                          { text: 'ANTES (Hallazgo)', fontSize: 8, bold: true, color: '#b91c1c', margin: [0, 0, 0, 3] },
                          { image: beforeImg, width: 225, height: 145 }
                        ]
                      }
                    : { width: '48%', text: 'Sin foto del antes', fontSize: 8, italics: true, color: '#94a3b8' },
                  { width: '4%', text: '' },
                  afterImg
                    ? {
                        width: '48%',
                        stack: [
                          { text: 'DESPUÉS (Subsanación)', fontSize: 8, bold: true, color: '#047857', margin: [0, 0, 0, 3] },
                          { image: afterImg, width: 225, height: 145 }
                        ]
                      }
                    : { width: '48%', text: 'Evidencia del después pendiente', fontSize: 8, italics: true, color: '#94a3b8' }
                ]
              }
            ]
          })
        }
      }

      const tableBody: any[] = [
        [
          { text: 'Área / Punto', style: 'th' },
          { text: 'Acción Correctiva', style: 'th' },
          { text: 'Resp.', style: 'th' },
          { text: 'Urgencia', style: 'th' },
          { text: 'Compromiso', style: 'th' },
          { text: 'Estatus', style: 'th' }
        ],
        ...actionItems.map(item => [
          { text: `${item.category}\n${item.itemTitle}`, fontSize: 8.5 },
          { text: item.correctiveAction, fontSize: 8.5 },
          { text: item.responsibleRole, fontSize: 8, alignment: 'center' },
          {
            text: item.urgency,
            fontSize: 8,
            bold: true,
            alignment: 'center',
            color: item.urgency === 'ALTA' ? '#b91c1c' : item.urgency === 'MEDIA' ? '#b45309' : '#1d4ed8'
          },
          { text: item.dueDate, fontSize: 8, alignment: 'center' },
          {
            text: item.status === 'APPROVED' ? 'Subsanado' : item.status === 'SUBMITTED' ? 'En validación' : 'Pendiente',
            fontSize: 8,
            alignment: 'center'
          }
        ])
      ]

      const docDefinition: any = {
        pageSize: 'LETTER',
        pageMargins: [36, 40, 36, 42],
        content: [
          {
            columns: [
              {
                stack: [
                  { text: `${orgName} · AUDITORÍA OPERATIVA (SONDA)`, fontSize: 9, bold: true, color: '#fe6233' },
                  { text: 'Reporte de Compromisos y Áreas de Oportunidad', fontSize: 16, bold: true, color: '#0f172a', margin: [0, 2, 0, 0] }
                ]
              },
              {
                width: 140,
                alignment: 'right',
                stack: [
                  { text: `Folio: ${audit.folio}`, fontSize: 9, bold: true, color: '#334155' },
                  { text: `Fecha: ${audit.auditDate}`, fontSize: 8.5, color: '#64748b' },
                  { text: `Calificación: ${audit.summary.finalPercentage.toFixed(1)}%`, fontSize: 11, bold: true, color: '#2563eb', margin: [0, 2, 0, 0] }
                ]
              }
            ]
          },
          { canvas: [{ type: 'line', x1: 0, y1: 8, x2: 540, y2: 8, lineWidth: 1, lineColor: '#e2e8f0' }] },
          {
            margin: [0, 10, 0, 12],
            columns: [
              { text: `Sucursal: ${audit.branchSnapshot.name} (${audit.branchSnapshot.type === 'FOOD_COURT' ? 'Food Court' : 'Con Comedor'})`, fontSize: 9.5 },
              { text: `Gerente: ${audit.branchSnapshot.managerName}`, fontSize: 9.5 },
              { text: `Auditor: ${audit.auditorName}`, fontSize: 9.5 }
            ]
          },
          {
            margin: [0, 0, 0, 12],
            columns: [
              { text: `Franquiciatario: ${audit.branchSnapshot.franchiseeName}`, fontSize: 9 },
              { text: `Índice de Salud: ${getHealthStatusLabel(audit.summary.healthStatus)}`, fontSize: 9, bold: true },
              { text: `Subsanado: ${audit.remediation.percentage.toFixed(0)}% (${audit.remediation.resolvedItems}/${audit.remediation.totalItems})`, fontSize: 9, bold: true }
            ]
          },
          { text: 'Plan de Acción y Compromisos', fontSize: 12, bold: true, color: '#0f172a', margin: [0, 4, 0, 6] },
          actionItems.length > 0
            ? {
                table: {
                  headerRows: 1,
                  widths: ['26%', '*', 52, 48, 58, 56],
                  body: tableBody
                },
                layout: 'lightHorizontalLines'
              }
            : { text: 'Sin áreas de oportunidad pendientes. Sucursal en cumplimiento total.', italics: true, fontSize: 10, color: '#047857' },
          ...(evidenceBlocks.length > 0
            ? [
                { text: 'Evidencia Fotográfica (Antes vs. Después)', fontSize: 12, bold: true, color: '#0f172a', margin: [0, 16, 0, 4] },
                ...evidenceBlocks
              ]
            : []),
          {
            margin: [0, 22, 0, 0],
            unbreakable: true,
            columns: [
              {
                width: '50%',
                stack: [
                  { text: 'Firma de Conformidad — Gerente de Sucursal', fontSize: 9, bold: true, color: '#334155', margin: [0, 0, 0, 6] },
                  signatureImg
                    ? { image: signatureImg, width: 180, height: 60 }
                    : { text: 'Pendiente de firma', italics: true, fontSize: 9, color: '#94a3b8', margin: [0, 18, 0, 18] },
                  { text: audit.managerSignature?.name || audit.branchSnapshot.managerName, fontSize: 9, bold: true, margin: [0, 4, 0, 0] },
                  { text: audit.managerSignature?.signedAt ? `Firmado: ${audit.managerSignature.signedAt.slice(0, 16).replace('T', ' ')}` : '', fontSize: 8, color: '#64748b' }
                ]
              },
              {
                width: '50%',
                stack: [
                  { text: 'Evaluador Corporativo', fontSize: 9, bold: true, color: '#334155', margin: [0, 0, 0, 42] },
                  { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 200, y2: 0, lineWidth: 1, lineColor: '#94a3b8' }] },
                  { text: audit.auditorName, fontSize: 9, bold: true, margin: [0, 4, 0, 0] },
                  { text: `Próxima visita sugerida: ${audit.nextVisitDate || 'Por definir'}`, fontSize: 8, color: '#64748b' }
                ]
              }
            ]
          }
        ],
        styles: {
          th: { fontSize: 8.5, bold: true, fillColor: '#f1f5f9', color: '#0f172a', margin: [0, 3, 0, 3] }
        }
      }

      pdfMake.createPdf(docDefinition).download(`Compromisos_${orgSlug}_${audit.branchSnapshot.code}_${audit.period}.pdf`)
    } finally {
      isGenerating.value = false
    }
  }

  async function downloadFullChecklistPdf(audit: Audit) {
    if (!import.meta.client) return
    isGenerating.value = true
    const orgName = store.organization.name.toUpperCase()
    const orgSlug = store.organization.slug || 'sonda'
    try {
      const pdfMake = await getPdfMake()

      const areaSections: any[] = []
      for (const area of audit.templateSnapshot.areas) {
        const bd = audit.summary.areaBreakdown.find(b => b.areaId === area.id)
        const rows: any[] = [
          [
            { text: 'Subcategoría', style: 'th' },
            { text: 'Punto Evaluado', style: 'th' },
            { text: 'Calif.', style: 'th', alignment: 'center' },
            { text: 'Pts', style: 'th', alignment: 'right' },
            { text: 'Observaciones', style: 'th' }
          ]
        ]

        for (const item of area.items) {
          const resp = audit.responses[item.id]
          const scoreLabel = resp?.score === null || resp?.score === undefined ? '—' : String(resp.score)
          const pts = calculateItemPoints(resp?.score ?? null, item.maxPoints)
          rows.push([
            { text: item.subcategory, fontSize: 7.5, color: '#475569' },
            { text: item.title, fontSize: 8 },
            {
              text: scoreLabel,
              fontSize: 8,
              bold: true,
              alignment: 'center',
              color: resp?.score === 'NA' ? '#64748b' : (typeof resp?.score === 'number' && resp.score < 5 ? '#b91c1c' : '#047857')
            },
            { text: resp?.score === 'NA' ? 'N/A' : `${pts.obtained.toFixed(1)} / ${pts.maxApplicable.toFixed(1)}`, fontSize: 7.5, alignment: 'right' },
            { text: resp?.observation || '', fontSize: 7.5, color: '#334155' }
          ])
        }

        areaSections.push({
          margin: [0, 10, 0, 4],
          text: `${area.code}. ${area.name} — ${bd?.obtained.toFixed(1) ?? 0} / ${bd?.maxApplicable.toFixed(1) ?? 0} pts (${bd?.percentage.toFixed(1) ?? 0}%)`,
          fontSize: 10.5,
          bold: true,
          color: '#1e3a8a'
        })

        areaSections.push({
          table: {
            headerRows: 1,
            widths: [74, '*', 34, 48, 125],
            body: rows
          },
          layout: 'lightHorizontalLines'
        })
      }

      const penaltiesSection = audit.appliedPenalties.length > 0
        ? [
            { text: 'Penalizaciones Críticas Aplicadas', fontSize: 11, bold: true, color: '#b91c1c', margin: [0, 14, 0, 4] },
            {
              table: {
                headerRows: 1,
                widths: ['*', 48, 140],
                body: [
                  [{ text: 'Incumplimiento Crítico', style: 'th' }, { text: 'Pts', style: 'th', alignment: 'right' }, { text: 'Observación', style: 'th' }],
                  ...audit.appliedPenalties.map(p => [
                    { text: p.title, fontSize: 8.5 },
                    { text: `${p.points}`, fontSize: 8.5, bold: true, color: '#b91c1c', alignment: 'right' },
                    { text: p.observation || '—', fontSize: 8 }
                  ])
                ]
              },
              layout: 'lightHorizontalLines'
            }
          ]
        : []

      const docDefinition: any = {
        pageSize: 'LETTER',
        pageMargins: [32, 36, 32, 36],
        content: [
          {
            columns: [
              {
                stack: [
                  { text: `${orgName} · REPORTE PARA FRANQUICIATARIOS`, fontSize: 9, bold: true, color: '#111111' },
                  { text: `Listado Completo de Puntos — ${audit.branchSnapshot.name}`, fontSize: 15, bold: true, color: '#0f172a', margin: [0, 2, 0, 0] }
                ]
              },
              {
                width: 140,
                alignment: 'right',
                stack: [
                  { text: `${audit.summary.finalPercentage.toFixed(1)}%`, fontSize: 18, bold: true, color: '#0f172a' },
                  { text: getHealthStatusLabel(audit.summary.healthStatus), fontSize: 9, bold: true, color: '#2563eb' }
                ]
              }
            ]
          },
          {
            margin: [0, 8, 0, 8],
            fontSize: 8.5,
            color: '#475569',
            text: `Folio: ${audit.folio}  |  Periodo: ${audit.period}  |  Fecha: ${audit.auditDate}  |  Franquiciatario: ${audit.branchSnapshot.franchiseeName}  |  Gerente: ${audit.branchSnapshot.managerName}  |  Auditor: ${audit.auditorName}`
          },
          {
            margin: [0, 0, 0, 10],
            fontSize: 9,
            bold: true,
            text: `Puntaje Base: ${audit.summary.baseObtained.toFixed(1)} / ${audit.summary.baseMaxApplicable.toFixed(1)} pts   ·   Penalizaciones: ${audit.summary.penaltiesTotal} pts   ·   Puntaje Final: ${audit.summary.finalPoints.toFixed(1)} pts`
          },
          ...areaSections,
          ...penaltiesSection
        ],
        styles: {
          th: { fontSize: 8, bold: true, fillColor: '#f1f5f9', color: '#0f172a', margin: [0, 2, 0, 2] }
        }
      }

      pdfMake.createPdf(docDefinition).download(`Listado_Puntos_${orgSlug}_${audit.branchSnapshot.code}_${audit.period}.pdf`)
    } finally {
      isGenerating.value = false
    }
  }

  async function downloadComplianceNoticePdf(audit: Audit, actionItems: ActionItem[]) {
    if (!import.meta.client) return
    isGenerating.value = true
    const orgName = store.organization.name
    const orgSlug = store.organization.slug || 'sonda'
    try {
      const pdfMake = await getPdfMake()
      const pending = actionItems.filter(i => i.status !== 'APPROVED')

      const docDefinition: any = {
        pageSize: 'LETTER',
        pageMargins: [52, 54, 52, 54],
        content: [
          { text: orgName.toUpperCase(), fontSize: 11, bold: true, color: '#fe6233' },
          { text: 'DIRECCIÓN DE OPERACIONES Y FRANQUICIAS', fontSize: 9, color: '#64748b', margin: [0, 2, 0, 18] },
          { text: `Monterrey, N.L. a ${new Date().toISOString().slice(0, 10)}`, alignment: 'right', fontSize: 9.5, margin: [0, 0, 0, 14] },
          { text: 'ASUNTO: Falta de entrega de evidencias para subsanación de evaluación operativa', bold: true, fontSize: 11, margin: [0, 0, 0, 14] },
          {
            fontSize: 10,
            lineHeight: 1.45,
            stack: [
              { text: `Estimado(a) ${audit.branchSnapshot.franchiseeName} / Gerente ${audit.branchSnapshot.managerName}:`, bold: true, margin: [0, 0, 0, 8] },
              {
                text: `Por medio del presente oficio hacemos constar que derivada de la Auditoría Operativa con folio ${audit.folio} correspondiente al periodo ${audit.period} realizada en la sucursal ${audit.branchSnapshot.name} (${audit.branchSnapshot.city}), se determinó una calificación de ${audit.summary.finalPercentage.toFixed(1)}% (${getHealthStatusLabel(audit.summary.healthStatus)}).`,
                margin: [0, 0, 0, 8]
              },
              {
                text: `Al corte del presente documento se encuentran pendientes de subsanación ${pending.length} de ${actionItems.length} compromisos acordados (avance actual: ${audit.remediation.percentage.toFixed(0)}%), con fecha límite ${audit.remediation.latestDueDate || audit.auditDate}:`,
                margin: [0, 0, 0, 10]
              }
            ]
          },
          pending.length > 0
            ? {
                ul: pending.map(p => `${p.itemTitle} — ${p.correctiveAction} (Urgencia: ${p.urgency}, Fecha compromiso: ${p.dueDate})`),
                fontSize: 9.5,
                margin: [12, 0, 0, 14]
              }
            : { text: 'Todos los compromisos de esta auditoría han sido subsanados.', italics: true, fontSize: 9.5, margin: [0, 0, 0, 14] },
          {
            fontSize: 10,
            lineHeight: 1.45,
            text: 'Solicitamos cargar las fotografías del "Después" en la plataforma Sonda en un plazo máximo de 48 horas hábiles para evitar escalamiento administrativo conforme al contrato de franquicia.',
            margin: [0, 0, 0, 32]
          },
          { text: 'Atentamente,', fontSize: 10, margin: [0, 0, 0, 28] },
          { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 200, y2: 0, lineWidth: 1, lineColor: '#334155' }] },
          { text: audit.auditorName, bold: true, fontSize: 10, margin: [0, 4, 0, 0] },
          { text: `Evaluación Operativa · ${orgName}`, fontSize: 9, color: '#64748b' }
        ]
      }

      pdfMake.createPdf(docDefinition).download(`Oficio_Incumplimiento_${orgSlug}_${audit.branchSnapshot.code}_${audit.period}.pdf`)
    } finally {
      isGenerating.value = false
    }
  }

  function shareOpportunitiesWhatsApp(audit: Audit, actionItems: ActionItem[]) {
    if (!import.meta.client) return
    const pending = actionItems.filter(i => i.status !== 'APPROVED')
    const lines = [
      `*Auditoría Operativa · ${store.organization.name}*`,
      `Sucursal: *${audit.branchSnapshot.name}* (${audit.folio})`,
      `Calificación: *${audit.summary.finalPercentage.toFixed(1)}%* (${getHealthStatusLabel(audit.summary.healthStatus)})`,
      `Compromisos pendientes: *${pending.length}*`,
      '',
      '*Áreas de oportunidad prioritarias:*',
      ...pending.slice(0, 6).map((item, i) => `${i + 1}. [${item.urgency}] ${item.itemTitle} — ${item.correctiveAction} (Límite: ${item.dueDate})`),
      '',
      'Por favor sube las fotos del *Después* en Sonda para validar subsanación.'
    ]
    const url = `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return {
    isGenerating,
    downloadCommitmentsPdf,
    downloadFullChecklistPdf,
    downloadComplianceNoticePdf,
    shareOpportunitiesWhatsApp
  }
}
