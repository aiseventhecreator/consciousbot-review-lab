/* ConsciousBot Review Lab — predefined proposals, no arbitrary code execution. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ReviewLab=api;})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const inputs=[
 {id:'money',title:'Calculate an item total',brief:'Return an integer-cent total for a nonnegative quantity and unit price. Reject negative, non-integer, or unsafe inputs and results.',cases:[
  {name:'Ordinary estimate',args:[3,1299],expected:3897},{name:'Zero quantity',args:[0,1299],expected:0},{name:'Negative quantity rejected',args:[-1,1299],throws:true},{name:'Fractional cents rejected',args:[1,1.5],throws:true},{name:'Overflow rejected',args:[Number.MAX_SAFE_INTEGER,2],throws:true}],
  candidates:[
  {id:'fast',label:'Quick implementation',description:'Multiplies directly, with no validation.',fn:function total(qty,cents){return qty*cents;}},
  {id:'guarded',label:'Guarded implementation',description:'Checks integer inputs, nonnegative values, and safe result.',fn:function total(qty,cents){if(!Number.isSafeInteger(qty)||!Number.isSafeInteger(cents)||qty<0||cents<0)throw Error('Invalid input');const result=qty*cents;if(!Number.isSafeInteger(result))throw Error('Unsafe total');return result;}}]},
 {id:'dedupe',title:'Normalize prospect tags',brief:'Trim words, lowercase them, remove duplicates in first-seen order, ignore blank strings, and reject non-string entries.',cases:[
  {name:'Trim, case, duplicate',args:[[' AI ','ai','Sales']],expected:['ai','sales']},{name:'Empty and whitespace',args:[['','  ','Ops']],expected:['ops']},{name:'Order preserved',args:[['B','a','b']],expected:['b','a']},{name:'Non-string rejected',args:[['ok',42]],throws:true},{name:'Empty list',args:[[]],expected:[]}],
  candidates:[
  {id:'fast',label:'Quick implementation',description:'Uses Set without normalizing or validating.',fn:function tags(values){return [...new Set(values)];}},
  {id:'guarded',label:'Guarded implementation',description:'Validates inputs, normalizes strings, then removes duplicates.',fn:function tags(values){if(!Array.isArray(values)||values.some(v=>typeof v!=='string'))throw Error('Invalid tags');return [...new Set(values.map(v=>v.trim().toLowerCase()).filter(Boolean))];}}]},
 {id:'approval',title:'Gate external actions',brief:'Allow a fictional action only when review is explicitly true, all checks pass, and the review revision matches the current revision. Reject invalid revision numbers.',cases:[
  {name:'Reviewed matching revision',args:[true,true,3,3],expected:true},{name:'Review missing',args:[false,true,3,3],expected:false},{name:'Checks fail',args:[true,false,3,3],expected:false},{name:'Stale approval',args:[true,true,2,3],expected:false},{name:'Truthy string not approval',args:['true',true,3,3],expected:false},{name:'Invalid revision blocked',args:[true,true,-1,-1],expected:false}],
  candidates:[
  {id:'fast',label:'Quick implementation',description:'Mistakes a truthy review and passing checks for sufficient approval.',fn:function allowed(review,checks){return Boolean(review&&checks);}},
  {id:'guarded',label:'Guarded implementation',description:'Requires true booleans, safe positive revisions and exact match.',fn:function allowed(review,checks,approved,current){return review===true&&checks===true&&Number.isSafeInteger(approved)&&Number.isSafeInteger(current)&&approved>0&&approved===current;}}]}
];
function deepFreeze(v){if(v&&typeof v==='object'){Object.freeze(v);for(const x of Object.values(v))deepFreeze(x);}return v;}
const scenarios=deepFreeze(inputs);
function scenario(id){const s=scenarios.find(x=>x.id===id);if(!s)throw Error('Unknown scenario');return s;}
function candidate(s,id){const c=s.candidates.find(x=>x.id===id);if(!c)throw Error('Unknown proposal');return c;}
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function run(sid,cid){const s=scenario(sid),c=candidate(s,cid);return s.cases.map(t=>{let value,threw=false;try{value=c.fn(...structuredClone(t.args));}catch{threw=true;}return {name:t.name,pass:t.throws===true?threw:!threw&&equal(value,t.expected),expected:t.throws?'Error':JSON.stringify(t.expected),actual:threw?'Error':JSON.stringify(value)};});}
function initial(){return {scenario:'money',proposal:'fast',revision:1,testRevision:null,reviewed:false,approvedRevision:null,journal:[]};}
function assert(ok,msg){if(!ok)throw Error(msg);}
function transition(state,event){
 assert(event&&typeof event==='object','Invalid event');const n={...state,journal:[...state.journal]};let msg='';
 switch(event.type){
 case 'select':{const s=scenario(event.scenario);candidate(s,event.proposal);if(s.id===state.scenario&&event.proposal===state.proposal)return state;assert(state.revision<10000,'Revision limit');Object.assign(n,{scenario:s.id,proposal:event.proposal,revision:state.revision+1,testRevision:null,reviewed:false,approvedRevision:null});msg='Proposal changed; prior review and test result cleared';break;}
 case 'test':{const results=run(state.scenario,state.proposal);n.testRevision=state.revision;n.reviewed=false;n.approvedRevision=null;msg='Tests executed: '+results.filter(r=>r.pass).length+'/'+results.length;break;}
 case 'review':assert(event.value===true||event.value===false,'Review must be boolean');assert(state.testRevision===state.revision&&run(state.scenario,state.proposal).every(r=>r.pass),'All current checks must pass');n.reviewed=event.value;n.approvedRevision=null;msg=event.value?'Human review acknowledged':'Review withdrawn';break;
 case 'approve':assert(canApprove(state),'Approval requires current passing tests and explicit review');n.approvedRevision=state.revision;msg='Human approval recorded for this revision';break;
 case 'reject':n.reviewed=false;n.approvedRevision=null;msg='Proposal rejected; approval cleared';break;
 default:throw Error('Unknown action');
 }n.journal=[...n.journal,{revision:n.revision,message:msg}].slice(-100);return n;
}
function canApprove(s){return s.reviewed===true&&s.testRevision===s.revision&&run(s.scenario,s.proposal).every(r=>r.pass);}
function canExport(s){return canApprove(s)&&s.approvedRevision===s.revision;}
function report(s){assert(canExport(s),'Approval is required before export');return {schema:1,simulation:true,scenario:s.scenario,proposal:s.proposal,revision:s.revision,reviewAcknowledged:true,results:run(s.scenario,s.proposal),journal:s.journal.map(x=>({...x})),disclaimer:'Fictional review workflow. Passing included checks is not a proof of program correctness.'};}
return {scenarios,scenario,candidate,initial,run,transition,canApprove,canExport,report};
});
