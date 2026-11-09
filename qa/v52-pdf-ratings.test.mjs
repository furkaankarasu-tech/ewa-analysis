import test from 'node:test';
import assert from 'node:assert/strict';
import {pdfRatingAnchors,pixelRating} from '../lib/pdf-ratings.ts';
import {knownSapTranslation,passesTechnicalReview,translateText} from '../lib/local-translation.ts';
import {findingCopy,recommendationCopy} from '../lib/finding-copy.ts';
const item=(str,x,y,height=9)=>({str,x,y,height,width:str.length*4});
const section=(number,title,page=1)=>({number,title,path:title,page,level:number.split('.').length,rating:'unknown',observations:[],recommendations:[],tables:[]});
test('overview matches wrapped exact titles and excludes ambiguous titles',()=>{
 const sections=[section('3.2','Sending EarlyWatch Alert to SAP Backbone'),section('4.1','Duplicate'),section('5.1','Duplicate')];
 const pages=[{page:1,items:[item('Topic Rating',53,700),item('Topic',114,700),item('Subtopic Rating',328,700),item('Subtopic',404,700),item('Sending EarlyWatch Alert',404,680),item('to SAP Backbone',404,669),item('Duplicate',404,650)]}];
 const a=pdfRatingAnchors(pages,sections);assert.deepEqual(a.map(a=>a.number),['3.2']);assert.equal(a[0].x,328);assert.equal(a[0].y,680);
});
test('multi-row Check Performed maps each icon to its own section',()=>{
 const sections=[section('3','Service Data'),section('3.2','Send data'),section('3.4','Service Preparation')];
 const a=pdfRatingAnchors([{page:1,items:[item('3 Service Data',51,750,22),item('Rating Check Performed',53,700),item('Send data',85,684),item('Service Preparation',85,671)]}],sections);
 assert.deepEqual(a.map(a=>a.number),['3.2','3.4']);
});
test('HANA unheaded indicator only samples the first-row icon gutter',()=>{
 const sections=[section('17.1','Memory'),section('17.2','Child')];
 const a=pdfRatingAnchors([{page:1,items:[item('17.1 Memory',51,700,13),item('-',51,684,13),item('Memory was critical.',85,670),item('17.2 Child',51,640,13),item('No separate icon here.',51,610),item('Green chart legend',85,570)]}],sections);
 assert.deepEqual(a.map(a=>a.number),['17.1']);assert.equal(a[0].right,82);
});
test('rating legends cannot supply source severity',()=>{
 const a=pdfRatingAnchors([{page:1,items:[item('4.1 Maintenance',51,750,13),item('Rating Legend',51,700),item('-',51,689),item('Rating',53,675),item('Description',85,675),item('Expired',85,660)]}],[section('4.1','Maintenance')]);assert.equal(a.length,0);
});
test('explicit SAP green token is recognized in the rating cell only',()=>{
 const a=pdfRatingAnchors([{page:1,items:[item('3.2 Sending',51,700,13),item('Rating',53,650),item('EWA sent?',180,650),item('ST-PI',300,650),item('@01\\QGreen@',53,634),item('no',180,634),item('740 33',300,634)]}],[section('3.2','Sending')]);assert.equal(a[0].textRating,'green');
});
test('pixel classification rejects grey and ambiguous mixed colours',()=>{
 const pixels=(...colors)=>new Uint8ClampedArray(colors.flatMap(c=>Array.from({length:10},()=>[...c,255]).flat()));
 assert.equal(pixelRating(pixels([190,20,20])),'red');assert.equal(pixelRating(pixels([230,180,20])),'yellow');assert.equal(pixelRating(pixels([20,140,30])),'green');assert.equal(pixelRating(pixels([170,170,170])),'unknown');assert.equal(pixelRating(pixels([190,20,20],[230,180,20])),'unknown');
});
test('reviewed transport translation overrides old incorrect machine output',async()=>{
 const source='Execution errors occurred during the import of transport requests into your production system.';
 const wrong='Üretim sistemine nakliye isteklerinin ithalatı sırasında hatalar oluştu.';
 const expected='Transport istekleri üretim sistemine import edilirken yürütme hataları oluştu.';
 assert.equal(knownSapTranslation(source),expected);assert.equal(passesTechnicalReview(source,wrong),false);
 assert.equal(findingCopy(source,wrong,'x','evidence').primary,expected);
 assert.equal(recommendationCopy(source,wrong).primary,expected);
 assert.equal(await translateText({translate(){throw Error('Must not call model for reviewed sentence');}},source),expected);
});
