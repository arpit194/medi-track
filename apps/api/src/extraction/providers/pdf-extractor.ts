import { PDFParse } from 'pdf-parse'

export type PdfContent =
  | { type: 'table'; text: string }
  | { type: 'text'; text: string }
  | { type: 'image'; base64: string; mediaType: 'image/png' }

export async function extractPdfContent(buffer: Buffer): Promise<PdfContent> {
  const parser = new PDFParse({ data: buffer })

  try {
    // 1. Try plain text first — preserves section headers alongside values,
    //    which gives the LLM the context it needs to label each parameter correctly
    const textResult = await parser.getText()
    if (textResult.text.trim().length > 50) {
      await parser.destroy()
      return { type: 'text', text: textResult.text }
    }
  } catch {
    // text extraction failed — fall through
  }

  try {
    // 2. Try table extraction — useful for PDFs with no readable text layer
    //    but real table structure
    const tableResult = await parser.getTable()
    const tables = tableResult.pages.flatMap((p) => p.tables)

    if (tables.length > 0) {
      const text = tables
        .map((table, ti) =>
          `Table ${ti + 1}:\n` +
          table.map((row) => Object.values(row).join(' | ')).join('\n'),
        )
        .join('\n\n')
      await parser.destroy()
      return { type: 'table', text }
    }
  } catch {
    // table extraction failed — fall through
  }

  // 3. Last resort: scanned PDF — render as image and send visually
  const screenshotResult = await parser.getScreenshot({ scale: 1.5, first: 1 })
  await parser.destroy()
  const page = screenshotResult.pages[0]
  if (!page?.dataUrl) throw new Error('Could not extract any content from PDF')
  const base64 = page.dataUrl.replace(/^data:image\/png;base64,/, '')
  return { type: 'image', base64, mediaType: 'image/png' }
}
