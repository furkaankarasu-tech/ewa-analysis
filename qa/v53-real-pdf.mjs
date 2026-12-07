// Local-only integration check; the private PDF is supplied by the user, never bundled.
// node --experimental-strip-types qa/v53-real-pdf.mjs /path/to/report.pdf
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
const require=createRequire(import.meta.url);
// Use PDF.js's own canvas version so native Path2D types agree.
const {createCanvas}=createRequire(require.resolve('pdfjs-dist/package.json'))('@napi-rs/canvas');
globalThis.document={createElement(name){assert.equal(name,'canvas');return createCanvas(1,1);}};
const {analyzeEwa}=await import('../lib/ewa.ts');
const {createActionWorkbook}=await import('../lib/excel-export.ts');
const file=process.argv[2];if(!file)throw Error('Pass the private MSP PDF path');
const report=await analyzeEwa(new File([readFileSync(file)],'test-report.pdf'));
assert.equal(report.kind,'EWA');
const {sectionCoverage,sectionCoverageBreakdown}=await import('../lib/dashboard-metrics.ts');
const coverage=sectionCoverage(report.sections),breakdown=sectionCoverageBreakdown(report.sections);
assert.equal(coverage.withContent,414);
assert.equal(coverage.total,432);
assert.equal(coverage.percent,96);
assert.deepEqual(breakdown,{structured:357,source:57,container:18,unread:0});
console.log(JSON.stringify({coverage,breakdown}));
const expectations={'3.2':'green','3.4.1':'yellow','4.1':'red','10.1.2':'red','17.3.1':'yellow','17.5.2.4':'yellow','17.5.2.5':'red','17.7.3':'red','1.1':'unknown','3.3':'unknown','10.1.1.1':'unknown'};
for(const [number,rating] of Object.entries(expectations))assert.equal(report.recommendations.find(r=>r.number===number)?.rating,rating,number);
assert.equal(report.recommendations.length,30);
const counts=Object.fromEntries(['red','yellow','green','unknown'].map(c=>[c,report.recommendations.filter(r=>r.rating===c).length]));
const zip=await JSZip.loadAsync(await(await createActionWorkbook(report)).arrayBuffer());
const xml=await zip.file('xl/worksheets/sheet2.xml').async('string');
const dataRows=[...xml.matchAll(/<row r="(\d+)"[^>]*>([\s\S]*?)<\/row>/g)].filter(m=>Number(m[1])>=6);
assert.equal(dataRows.length,30);
for (const [number,rating] of Object.entries(expectations)) {
 const row=dataRows.find(m=>m[2].includes(`<t xml:space="preserve">Madde ${number}</t>`));
 assert.ok(row,`Excel source section ${number}`);
 const label={red:'Kritik · Kırmızı',yellow:'Uyarı · Sarı',green:'Normal · Yeşil',unknown:'Seviye okunamadı'}[rating];
 assert.ok(row[2].includes(label),`Excel rating ${number}`);
}
assert.ok(xml.includes('Kritik · Kırmızı'));assert.ok(xml.includes('Normal · Yeşil'));assert.ok(xml.includes('Uyarı · Sarı'));
console.log(JSON.stringify({recommendations:report.recommendations.length,counts,findings:report.findings.length,excelRecommendationRows:30,passed:true}));
