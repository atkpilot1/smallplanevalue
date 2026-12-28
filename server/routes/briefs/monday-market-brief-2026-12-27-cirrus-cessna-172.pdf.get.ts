import { getMarketBrief } from '../../../data/marketBriefs'
import { renderBriefPdf } from '../../utils/briefPdf'

export default defineEventHandler((event) => {
  const brief = getMarketBrief('2026-12-27-cirrus-cessna-172')
  const origin = getRequestURL(event).origin
  setHeader(event, 'Content-Disposition', `attachment; filename="${brief.pdfFilename}"`)
  setHeader(event, 'Cache-Control', 'public, max-age=86400')
  return send(event, renderBriefPdf(brief, origin), 'application/pdf')
})
