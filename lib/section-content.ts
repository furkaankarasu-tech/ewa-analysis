import type { ReportSection } from './report-structure.ts';

/** Preserve report-authored content separately from interpreted observations.
 * It must never become a generated finding or an inferred severity. */
export function sourceParagraphs(lines: string[]): string[] {
  return lines.map(text=>text.replace(/\s+/g,' ').trim()).filter(text=>
    text && !/^[-–—]+$/.test(text) && !/^(?:Confidential|EarlyWatch Alert|\d+\s*\/\s*\d+)$/.test(text));
}
export function hasSourceText(section: ReportSection): boolean {
  return (section.sourceParagraphs ?? []).some(text=>
    text.length >= 16 && (text.match(/[\p{L}]{2,}/gu)??[]).length >= 3);
}
export function hasStructuredContent(section: ReportSection): boolean {
  return section.observations.some(Boolean) || section.recommendations.some(Boolean) ||
    section.tables.some(table=>table.rows.some(row=>row.some(cell=>cell.trim())));
}
export function sectionContentState(section: ReportSection, sections: ReportSection[]) {
  if(hasStructuredContent(section)) return 'structured' as const;
  if(hasSourceText(section)) return 'source' as const;
  if ((section.sourceGraphicCount ?? 0) > 0) return 'unread' as const;
  // A container remains excluded from content coverage, even if children were read.
  if(sections.some(child=>child.path.startsWith(section.path+' > '))) return 'container' as const;
  return 'unread' as const;
}
export const sectionContentLabels = {
  structured:'Gözlem / öneri / tablo çıkarıldı',
  source:'Kaynak metin okundu · teknik yorum yapılmadı',
  container:'Alt bölümleri olan üst başlık',
  unread:'Yeterli metin veya tablo çıkarılamadı',
};
