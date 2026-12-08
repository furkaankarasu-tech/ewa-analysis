import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import {alignSourceSeverity,findingSeverityLabel} from '../lib/source-severity.ts';
import {ewaItem,sectionBySource} from '../lib/section-reference.ts';
import {collectSapRecommendations} from '../lib/report-insights.ts';
import {createActionWorkbook,unifyTrackingSources,clarifiedAction} from '../lib/excel-export.ts';
import {toMarkdown} from '../lib/ewa.ts';
const section=(path,rating,number)=>({title:path.split(' > ').at(-1),path,rating,number,level:2,observations:[],tables:[],recommendations:['Recommendation: Check the service readiness settings and apply the documented corrections.']});
const finding=(source,priority='yuksek')=>({id:source,source,priority,title:'Service readiness',evidence:'Documented service readiness issue.',action:'Review the source recommendation.',owner:'Basis',confidence:'Rapor bulgusu'});
const report=(sections,findings)=>({kind:'EWA',sid:'ABC',period:'01.01.2026 – 07.01.2026',rating:'KIRMIZI',filename:'test.doc',format:'Word XML (.doc)',product:'',database:'',example:false,sections,findings,recommendations:collectSapRecommendations(sections),alerts:{red:0,yellow:0,total:0,items:[]},decisive:[],kpis:[],caveats:[],extractedLines:10,componentUpdates:[],componentCount:null,sqlHotspots:[],sqlWindow:null,sqlLoads:[],sqlServerStatements:[],topSqlStatements:[],sqlLoadImpact:null,hanaParameters:[],lifecycle:[]});
test('unified Excel joins exact unique sections and retains both complete sources',()=>{
 const a={kind:'Analiz',reference:'Madde 3.1 · RTCCTOOL',severity:'Kritik · Kırmızı',source:'Preparation > RTCCTOOL',title:'RTCCTOOL',action:'Review tools'};
 const b={...a,kind:'SAP',reference:'Madde 3.1',action:'Full source recommendation'};
 const merged=unifyTrackingSources([a],[b]);assert.equal(merged.length,1);assert.deepEqual(merged[0].sources,[a,b]);
 assert.equal(unifyTrackingSources([a],[{...b,severity:'Normal · Yeşil'}]).length,2);
 assert.equal(unifyTrackingSources([a,{...a,title:'Other action'}],[b]).length,3);
});
test('unknown section numbers never merge unrelated paths or inherit a parent section',()=>{
 const a={kind:'Analiz',reference:'Numara doğrulanamadı',severity:'Seviye okunamadı',source:'A > Check',title:'Check'};
 const b={...a,kind:'SAP',source:'B > Check'};
 assert.equal(unifyTrackingSources([a],[b]).length,2);
 assert.equal(unifyTrackingSources([a],[{...b,source:a.source}]).length,1);
 assert.equal(unifyTrackingSources([{...a,reference:'Madde 3.1'}],[{...b,reference:'Madde 3.1.1'}]).length,2);
});
test('red source overrides old hard-coded high priority; UI, recommendation, Markdown and Excel agree',async()=>{
 const r=alignSourceSeverity(report([section('Readiness > RTCCTOOL','red','3.1')],[finding('RTCCTOOL')]));
 assert.equal(r.findings[0].priority,'kritik');assert.equal(r.findings[0].sourceRating,r.recommendations[0].rating);
 assert.equal(findingSeverityLabel(r.findings[0]),'Kritik · Kırmızı');assert.match(toMarkdown(r),/Kritik · Kırmızı/);
 const zip=await JSZip.loadAsync(await(await createActionWorkbook(r)).arrayBuffer());
 assert.match(await zip.file('xl/worksheets/sheet1.xml').async('string'),/Madde 3.1/);
 assert.equal(zip.file('xl/worksheets/sheet2.xml'),null);
});
test('yellow and green sources cannot be promoted by numeric heuristics',()=>{
 for(const [rating,priority] of [['yellow','yuksek'],['green','izle']]){
  const r=alignSourceSeverity(report([section('Tables','red','1'),section('Tables > Records',rating,'1.1')],[finding('Tables > Records','kritik')]));
  assert.equal(r.findings[0].sourceRating,rating);assert.equal(r.findings[0].priority,priority);
 }
});
test('numberless sections retain severity without inventing section numbers',()=>{
 const r=alignSourceSeverity(report([section('Database > Log Backup','yellow')],[finding('Log Backup')]));
 assert.equal(r.findings[0].sourceRating,'yellow');assert.match(ewaItem(r,r.findings[0]),/Numara doğrulanamadı/);assert.doesNotMatch(ewaItem(r,r.findings[0]),/undefined/);
});
test('unknown child does not inherit red parent or a similar sibling',()=>{
 const r=alignSourceSeverity(report([section('Security','red','4'),section('Security > Audit','unknown','4.1'),section('Security > SYSTEM','red','4.2')],[finding('Audit','kritik')]));
 assert.equal(r.findings[0].priority,'izle');assert.equal(findingSeverityLabel(r.findings[0]),'Seviye okunamadı');
});
test('ambiguous section titles are not guessed; exact path still resolves',()=>{
 const r=report([section('DB A > Backup','red','1.1'),section('DB B > Backup','yellow','2.1')],[finding('Backup')]);
 assert.equal(sectionBySource(r,'Backup'),null);assert.equal(sectionBySource(r,'DB B > Backup').rating,'yellow');
 assert.equal(alignSourceSeverity(r).findings[0].sourceRating,'unknown');
});
test('exact Alert Overview evidence supplies known severity when section is absent',()=>{
 const r=report([], [{...finding('Alert Overview'),evidence:'User SYSTEM is active.'}]);
 r.alerts.items=[{title:'User SYSTEM is active.',severity:'red'}];
 assert.equal(alignSourceSeverity(r).findings[0].priority,'kritik');
 r.findings[0].evidence='User SYSTEM might be active.';
 assert.equal(alignSourceSeverity(r).findings[0].sourceRating,'unknown');
});
test('monthly maintenance priorities are preserved',()=>{
 const r={...report([], [finding('Maintenance','orta')]),kind:'Bakım'};
 assert.equal(alignSourceSeverity(r),r);
});

// Guard reviewed summaries against changed versions or a different source topic.
test('RTCCTOOL summary cannot invent Support Package levels from a similar report',()=>{
 const src={source:'Readiness > Service Preparation Check (RTCCTOOL)',original:'SAP Note 3655353 ST-A/PI 01X_731 Support Package 2 ST-PI 758 Support Package 1'};
 assert.ok(clarifiedAction({sources:[src]}));
 for(const original of [src.original.replace('Package 2','Package 3'),src.original.replace('Package 1','Package 4'),src.original.replace('758','740')])assert.equal(clarifiedAction({sources:[{...src,original}]}),null);
 assert.equal(clarifiedAction({sources:[{...src,source:'Sending EarlyWatch Alert of XYZ to SAP Backbone'}]}),null);
});
test('direct transfer summary cannot invent the SAP Note or migration deadline',()=>{
 const src={source:'Sending EarlyWatch Alert of XYZ to SAP Backbone',original:'SAP Note 207223 enabling direct ABAP data transfer and verifying ST-PI prerequisites. Q3 2027'};
 assert.ok(clarifiedAction({sources:[src]}));
 for(const original of [src.original.replace('207223','999999'),src.original.replace('Q3 2027','Q1 2028')])assert.equal(clarifiedAction({sources:[{...src,original}]}),null);
});

import {mergeSqlHotspot} from '../lib/ewa-detail.ts';
test('SQL elapsed count and mean remain a coherent source row regardless of table order',()=>{
 const elapsed={hash:'abc',elapsedSeconds:3340497.6,executions:1813915,averageMs:1841.5955};
 const memory={hash:'abc',executions:2344729,memoryPerExecutionMb:646.1};
 for(const rows of [[elapsed,memory],[memory,elapsed]]){
  const result={hash:'abc'};rows.forEach(row=>mergeSqlHotspot(result,row));
  assert.equal(result.executions,1813915);assert.equal(result.elapsedSeconds,3340497.6);assert.equal(result.averageMs,1841.5955);assert.equal(result.memoryPerExecutionMb,646.1);
 }
});
