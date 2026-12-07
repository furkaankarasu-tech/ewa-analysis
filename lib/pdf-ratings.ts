import type { PDFDocumentProxy } from "pdfjs-dist";
import type { ReportSection } from "./report-structure.ts";

type Rating = ReportSection["rating"];
type Item = { str: string; x: number; y: number; width?: number; height: number };
type PageText = { page: number; items: Item[] };
type Anchor = { page: number; number: string; x: number; right: number; y: number; textRating?: Rating };
const clean = (s: string) => s.replace(/\s+/g, " ").trim();
const key = (s: string) => clean(s).toLowerCase();
const weight: Record<Rating, number> = { unknown: 0, green: 1, yellow: 2, red: 3 };

function linesOf(items: Item[]) {
  const rows: Item[][] = [];
  for (const item of [...items].sort((a, b) => b.y - a.y || a.x - b.x)) {
    if (!clean(item.str) || item.y < 50 || item.y > 790) continue;
    const row = rows.find(r => Math.abs(r[0].y - item.y) < 2.3);
    if (row) row.push(item); else rows.push([item]);
  }
  return rows.map(items => ({ items: items.sort((a,b) => a.x-b.x), y: items[0].y,
    text: clean(items.map(i => i.str).join(" ")) }));
}

/** Locate rating cells, not coloured prose, titles, chart legends or neighbours.
 * Overview rows bind only to a unique exact section title; no parent inheritance. */
export function pdfRatingAnchors(pages: PageText[], sections: ReportSection[]): Anchor[] {
  const anchors: Anchor[] = [];
  let owner: ReportSection | undefined;
  for (const data of pages) {
    const lines = linesOf(data.items);
    for (let at = 0; at < lines.length; at++) {
      const line = lines[at];
      const heading = line.text.match(/^(\d{1,2}(?:\.\d{1,2})*)\s+/);
      if (heading && line.items.some(i => i.height >= 12)) {
        owner = sections.find(s => s.number === heading[1] && s.page === data.page);
        // HANA uses an unheaded, one-row traffic-light table immediately
        // below the heading. Its status text starts at x=85 in SAP's template;
        // sample only the blank icon gutter, never the following graph.
        const first = lines.slice(at+1).find(l => l.text !== "-");
        if (owner?.number && first && line.y-first.y > 0 && line.y-first.y < 60 &&
            first.items.every(i => i.height < 12) && Math.abs(first.items[0].x-(line.items[0].x+34)) < 2) {
          anchors.push({page:data.page,number:owner.number,x:line.items[0].x+2,right:first.items[0].x-3,y:first.y});
        }
      }
      const overview = line.items.some(i => clean(i.str) === "Topic Rating") && line.items.some(i => clean(i.str) === "Subtopic Rating");
      const check = /^Rating\s+Check(?: Performed)?$/i.test(line.text);
      // Tables with a distinct Rating/Status column belong to the current section.
      const column = line.items.find(i => /^(?:Rating|Status|Overall Status)$/i.test(clean(i.str)));
      if (!overview && !check && !column) continue;
      if (lines.slice(Math.max(0, at-2), at).some(l => /^(?:Rating Legend|Legend for)/i.test(l.text))) continue;
      const columns = overview
        ? ["Topic", "Subtopic"].map(title => ({ rating: line.items.find(i => clean(i.str) === `${title} Rating`)!, label: line.items.find(i => clean(i.str) === title)! })).filter(c => c.label)
        : check ? [{ rating: line.items[0], label: { x: line.items[0].x + 32 } }] : [];
      for (let rowAt = at + 1; rowAt < lines.length; rowAt++) {
        const row = lines[rowAt];
        if (row.y < 55 || lines[rowAt-1].y - row.y > 28 || row.items.some(i => i.height >= 12) ||
            /^(?:Rating Legend|Legend for|Recommendation:|Note:|The check overview|Authorization|Column Descriptions)/i.test(row.text)) break;
        if (overview || check) {
          // Prose at the left table margin marks the end of a check table.
          if (check && row.items.some(i => i.x < columns[0].label.x - 4 && !/^@\d/.test(i.str))) break;
          for (const {rating,label} of columns) {
            const nextColumn = overview ? line.items.filter(i => i.x > label.x).sort((a,b)=>a.x-b.x)[0]?.x ?? Infinity : Infinity;
            const text = clean(row.items.filter(i => i.x >= label.x-3 && i.x < nextColumn-3).map(i => i.str).join(" "));
            if (!text || text === "-") continue;
            let joined = text;
            let matched: ReportSection[] = [];
            for (let ahead = rowAt; ahead < Math.min(lines.length,rowAt+4); ahead++) {
              if (ahead > rowAt) {
                const next = lines[ahead];
                if (lines[ahead-1].y-next.y > 12 || next.items.some(i=>i.height>=12)) break;
                joined += " " + clean(next.items.filter(i=>i.x>=label.x-3 && i.x<nextColumn-3).map(i=>i.str).join(" "));
              }
              matched = sections.filter(s=>key(s.title)===key(joined));
              if (matched.length) break;
            }
            // Only the first row of a single-check table can describe the owner
            // without repeating its title. Summary checks must match by name.
            const target = matched.length === 1 ? matched[0] : check && rowAt === at+1 && owner &&
              !/Check Performed/i.test(line.text) && !sections.some(s=>s.path.startsWith(owner!.path+" > ")) ? owner : undefined;
            if (target?.number) anchors.push({page:data.page,number:target.number,x:rating.x,right:label.x-3,y:row.y});
          }
        } else if (owner?.number && column) {
          // Do not carry a column down into prose or a new table.
          if (row.items.length < 2 || row.items.some(i=>/^Rating|^Prio\./.test(i.str))) break;
          const next = line.items.filter(i=>i.x>column.x).sort((a,b)=>a.x-b.x)[0];
          const right = next ? next.x-3 : Math.min(545,column.x+80);
          const literal = row.items.find(i=>i.x>=column.x-3 && i.x<right)?.str.match(/^@\d+\\Q(Red|Yellow|Green)@$/i)?.[1];
          anchors.push({page:data.page,number:owner.number,x:column.x,right,y:row.y,textRating:literal?.toLowerCase() as Rating | undefined});
        }
      }
    }
  }
  return anchors;
}

export function pixelRating(pixels: Uint8ClampedArray): Rating {
  let red = 0, yellow = 0, green = 0;
  for (let at=0; at<pixels.length; at+=4) {
    const [r,g,b,a]=pixels.slice(at,at+4);
    if(a<100) continue;
    if(r>120 && r>g*1.4 && r>b*1.4) red++;
    else if(r>130 && g>90 && b<125 && r>b*1.6) yellow++;
    else if(g>65 && g>r*1.2 && g>b*1.15) green++;
  }
  const top=Math.max(red,yellow,green),second=[red,yellow,green].sort((a,b)=>b-a)[1];
  if(top<6 || top<=second*1.4) return "unknown";
  return top===red?"red":top===yellow?"yellow":"green";
}

export async function pdfSectionRatings(pdf: PDFDocumentProxy, pages: PageText[], sections: ReportSection[]) {
  const ratings = new Map<string, Rating>();
  const anchors = pdfRatingAnchors(pages,sections);
  const add = (number:string,rating:Rating) => {
    if(rating!=="unknown" && weight[rating]>weight[ratings.get(number)??"unknown"]) ratings.set(number,rating);
  };
  for(const a of anchors) if(a.textRating) add(a.number,a.textRating);
  if(typeof document === "undefined") return ratings;
  for(const pageNumber of new Set(anchors.filter(a=>!a.textRating).map(a=>a.page))) {
    const page=await pdf.getPage(pageNumber), scale=2, viewport=page.getViewport({scale});
    const canvas=document.createElement("canvas");
    canvas.width=Math.ceil(viewport.width); canvas.height=Math.ceil(viewport.height);
    const context=canvas.getContext("2d",{willReadFrequently:true});
    if(!context) continue;
    try {
      await page.render({canvasContext:context,canvas,viewport}).promise;
      for(const a of anchors.filter(a=>a.page===pageNumber && !a.textRating)) {
        const [left,top]=viewport.convertToViewportPoint(a.x,a.y+8);
        const [right,bottom]=viewport.convertToViewportPoint(a.right,a.y-2);
        const x=Math.max(0,Math.floor(left)), y=Math.max(0,Math.floor(top));
        const w=Math.min(canvas.width,Math.ceil(right))-x,h=Math.min(canvas.height,Math.ceil(bottom))-y;
        if(w>0 && h>0) add(a.number,pixelRating(context.getImageData(x,y,w,h).data));
      }
    } catch { /* No guessed rating when a page cannot be rendered. */ }
    finally { canvas.width=0;canvas.height=0; }
  }
  return ratings;
}
