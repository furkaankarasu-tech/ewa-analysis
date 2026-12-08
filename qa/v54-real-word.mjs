// Node-only harness: real XML parsing and image decoding for browser parser tests.
import {DOMParser as XmlParser} from '@xmldom/xmldom';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const sharp=require(require.resolve('sharp',{paths:[require.resolve('next/package.json')]}));
globalThis.DOMParser=class {parseFromString(text,type){
 const errors=[];const doc=new XmlParser({errorHandler:{warning:()=>{},error:e=>errors.push(e),fatalError:e=>errors.push(e)}}).parseFromString(text,type);
 doc.querySelector=selector=>selector==='parsererror' && errors.length ? {} : null;
 return doc;
}};
globalThis.createImageBitmap=async blob=>{
 const {data,info}=await sharp(Buffer.from(await blob.arrayBuffer())).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 return {width:info.width,height:info.height,data,close(){}};
};
globalThis.window={document:{createElement:tag=>{
 if(tag!=='canvas')throw Error('Unexpected element');let bitmap;
 return {getContext:()=>({drawImage:image=>bitmap=image,getImageData:()=>({data:bitmap.data})})};
}}};

import fs from 'node:fs';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import {analyzeEwa} from '../lib/ewa.ts';
import {sectionCoverage,sectionCoverageBreakdown,substantiveSectionCoverage} from '../lib/dashboard-metrics.ts';
import {createActionWorkbook} from '../lib/excel-export.ts';
const path=process.argv[2];if(!path)throw Error('Pass the private S4P Word XML report path');
const r=await analyzeEwa(new File([fs.readFileSync(path)],'test.doc'));
const sql=r.sqlHotspots.find(s=>s.hash==='e5b04bc5ac28091b069ca599547f0aed');
assert.equal(sql.executions,1813915);assert.equal(sql.elapsedSeconds,3340497.6);assert.equal(sql.averageMs,1841.5955);
if(process.env.EWA_AUDIT_OUTPUT)fs.writeFileSync(process.env.EWA_AUDIT_OUTPUT,JSON.stringify(r));
const raw=sectionCoverage(r.sections),coverage=substantiveSectionCoverage(r.sections),detail=sectionCoverageBreakdown(r.sections);
assert.equal(r.period,'30.11.2026 – 06.12.2026');
assert.deepEqual(raw,{total:151,withContent:132,headingsOnly:19,percent:87});
assert.deepEqual(coverage,{total:133,withContent:132,headingsOnly:1,percent:99,allTotal:151,excludedContainers:18});
assert.deepEqual(detail,{structured:127,source:5,container:18,unread:1});
const workload=r.sections.find(s=>s.number==='6');assert.equal(workload.sourceGraphicCount,2);assert.equal(workload.verifiedEmptyContainer,false);
const zip=await JSZip.loadAsync(await(await createActionWorkbook(r)).arrayBuffer());
const xml=await zip.file('xl/worksheets/sheet1.xml').async('string');
const rows=[...xml.matchAll(/<row r="(\d+)"/g)].filter(m=>Number(m[1])>=2);
assert.equal(rows.length,35); // 25 findings + 20 recommendations - 10 exact/specific matches
console.log(JSON.stringify({raw,coverage,detail,findings:r.findings.length,excelActionRows:rows.length,passed:true}));
