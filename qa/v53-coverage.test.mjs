import test from 'node:test';
import assert from 'node:assert/strict';
import {DOMParser} from '@xmldom/xmldom';
import {parsePdfLayout} from '../lib/pdf-layout.ts';
import {parseReportSections} from '../lib/report-structure.ts';
import {sectionCoverage,sectionCoverageBreakdown} from '../lib/dashboard-metrics.ts';
import {sourceParagraphs} from '../lib/section-content.ts';
const section=(path,source=[])=>({title:path.split(' > ').at(-1),path,level:1,rating:'unknown',observations:[],recommendations:[],tables:[],sourceParagraphs:source});
test('source text is visible coverage without being labelled interpreted or assigned severity',()=>{
 const sections=[section('A',['The service is configured as recommended.']),section('B')];
 assert.deepEqual(sectionCoverage(sections),{total:2,withContent:1,headingsOnly:1,percent:50});
 assert.deepEqual(sectionCoverageBreakdown(sections),{structured:0,source:1,container:0,unread:1});
 assert.equal(sections[0].observations.length,0);assert.equal(sections[0].rating,'unknown');
});
test('empty parent is never counted because a child has readable text',()=>{
 const sections=[section('A'),section('A > B',['This is actual content from the report.'])];
 assert.equal(sectionCoverage(sections).percent,50);
 assert.deepEqual(sectionCoverageBreakdown(sections),{structured:0,source:1,container:1,unread:0});
});
test('page counters, separators and isolated chart labels cannot inflate coverage',()=>{
 const sections=[section('A',sourceParagraphs(['-','Confidential','2/100','EarlyWatch Alert','CPU','10','20']))];
 assert.equal(sectionCoverage(sections).percent,0);
});
test('PDF retains previously unselected source text and joins wrapped headings',()=>{
 const i=(str,y,height=9)=>({str,x:51,y,height,width:str.length*4});
 const r=parsePdfLayout([{page:1,items:[i('3 Software Configuration for',740,13),i('ABC',724,13),i('-',708,13),i('The monitoring service runs as expected.',690),i('See the attached illustration for details.',678)]}]);
 assert.equal(r.sections[0].title,'Software Configuration for ABC');
 assert.ok(r.sections[0].sourceParagraphs.includes('The monitoring service runs as expected.'));
 assert.equal(r.sections[0].recommendations.length,0);
 assert.equal(sectionCoverageBreakdown(r.sections).source,1);
});
test('DOCX retains informational paragraphs that observation filtering excludes',()=>{
 const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
 const doc=new DOMParser().parseFromString(`<w:document xmlns:w="${ns}"><w:body><w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>1 Monitoring</w:t></w:r></w:p><w:p><w:r><w:t>For more information see the monitoring guide.</w:t></w:r></w:p></w:body></w:document>`,'application/xml');
 const sections=parseReportSections(doc,'DOCX',()=> 'unknown');
 assert.equal(sections[0].observations.length,0);assert.equal(sections[0].sourceParagraphs[0],'For more information see the monitoring guide.');
 assert.equal(sectionCoverageBreakdown(sections).source,1);
});

const {substantiveSectionCoverage}=await import('../lib/dashboard-metrics.ts');
test('verified empty headings are disclosed and excluded, graphics remain incomplete',()=>{
 const sections=[{...section('A'),verifiedEmptyContainer:true},section('A > B',['The collected source text is readable.']),{...section('C'),sourceGraphicCount:2},section('C > D',['The source text in this section is readable.'])];
 assert.deepEqual(substantiveSectionCoverage(sections),{total:3,withContent:2,headingsOnly:1,percent:67,allTotal:4,excludedContainers:1});
 assert.equal(sectionCoverageBreakdown(sections).unread,1);
});
test('inferred containers cannot be silently excluded',()=>{
 const sections=[section('A'),section('A > B',['The collected source text is readable.'])];
 assert.equal(substantiveSectionCoverage(sections).excludedContainers,0);
});
test('contradictory container metadata cannot hide a graphic or actual source text',()=>{
 const sections=[{...section('A',['CPU']),verifiedEmptyContainer:true},{...section('B'),verifiedEmptyContainer:true,sourceGraphicCount:1}];
 assert.equal(substantiveSectionCoverage(sections).excludedContainers,0);
});
test('Word parser verifies empty grouping headings without discarding graphical parents',()=>{
 const ns='http://schemas.microsoft.com/office/word/2003/wordml',aux='http://schemas.microsoft.com/office/word/2003/auxHint';
 const h=t=>`<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>${t}</w:t></w:r></w:p>`;
 const xml=`<w:wordDocument xmlns:w="${ns}" xmlns:a="${aux}"><a:sub-section>${h('Empty')}<a:sub-section>${h('Child')}</a:sub-section></a:sub-section><a:sub-section>${h('Chart')}<w:p><w:r><w:pict/></w:r></w:p><a:sub-section>${h('Child')}</a:sub-section></a:sub-section></w:wordDocument>`;
 const sections=parseReportSections(new DOMParser().parseFromString(xml,'application/xml'),'Word XML (.doc)',()=> 'unknown');
 assert.equal(sections.find(s=>s.title==='Empty').verifiedEmptyContainer,true);
 assert.equal(sections.find(s=>s.title==='Chart').verifiedEmptyContainer,false);
 assert.equal(sections.find(s=>s.title==='Chart').sourceGraphicCount,1);
});
