const {test}=require('node:test'),assert=require('node:assert/strict'),L=require('./engine');
const tx=(s,type,extra={})=>L.transition(s,{type,...extra});
const choose=(s,scenario,proposal)=>tx(s,'select',{scenario,proposal});
function passed(s){return tx(choose(s,'money','guarded'),'test');}
test('initial proposal not tested or approved',()=>{const s=L.initial();assert.equal(s.testRevision,null);assert.equal(L.canExport(s),false);});
for(const scenario of L.scenarios){
 test(scenario.id+' flawed proposal fails at least one requirement',()=>assert.ok(L.run(scenario.id,'fast').some(r=>!r.pass)));
 test(scenario.id+' guarded proposal passes every included test',()=>assert.ok(L.run(scenario.id,'guarded').every(r=>r.pass)));
}
test('failed tests prevent review',()=>assert.throws(()=>tx(tx(L.initial(),'test'),'review',{value:true})));
test('cannot acknowledge before tests',()=>assert.throws(()=>tx(choose(L.initial(),'money','guarded'),'review',{value:true})));
test('passing tests alone not enough',()=>assert.equal(L.canApprove(passed(L.initial())),false));
test('non-boolean review rejected',()=>assert.throws(()=>tx(passed(L.initial()),'review',{value:'yes'})));
test('explicit review enables approval but not export',()=>{const s=tx(passed(L.initial()),'review',{value:true});assert.equal(L.canApprove(s),true);assert.equal(L.canExport(s),false);});
test('approved current revision enables report',()=>{const s=tx(tx(passed(L.initial()),'review',{value:true}),'approve');assert.equal(L.canExport(s),true);assert.equal(L.report(s).simulation,true);assert.equal(L.report(s).results.length,5);});
test('export before approval rejected',()=>assert.throws(()=>L.report(passed(L.initial()))));
test('switch invalidates approved revision',()=>{const s=tx(tx(passed(L.initial()),'review',{value:true}),'approve');const next=choose(s,'dedupe','guarded');assert.equal(next.revision,s.revision+1);assert.equal(next.testRevision,null);assert.equal(L.canExport(next),false);});
test('same choice is no-op',()=>{const s=L.initial();assert.equal(choose(s,'money','fast'),s);});
test('retest requires fresh review and approval',()=>{const s=tx(tx(passed(L.initial()),'review',{value:true}),'approve');assert.equal(L.canExport(tx(s,'test')),false);});
test('withdraw review invalidates approval',()=>{const s=tx(tx(passed(L.initial()),'review',{value:true}),'approve');assert.equal(L.canExport(tx(s,'review',{value:false})),false);});
test('reject invalidates approval',()=>{const s=tx(tx(passed(L.initial()),'review',{value:true}),'approve');assert.equal(L.canExport(tx(s,'reject')),false);});
test('unknown scenario or candidate rejected',()=>{assert.throws(()=>choose(L.initial(),'unknown','guarded'));assert.throws(()=>choose(L.initial(),'money','unknown'));});
test('unknown event rejected',()=>assert.throws(()=>tx(L.initial(),'launch')));
test('journal bounded to 100 actual events',()=>{let s=L.initial();for(let i=0;i<110;i++)s=tx(s,'reject');assert.equal(s.journal.length,100);});
test('input values do not get mutated by tests',()=>{const x=JSON.stringify(L.scenarios);for(const s of L.scenarios)for(const c of s.candidates)L.run(s.id,c.id);assert.equal(JSON.stringify(L.scenarios),x);});
test('approval cannot be used across all scenario/candidate switches',()=>{for(const scenario of L.scenarios){let s=tx(choose(L.initial(),scenario.id,'guarded'),'test');s=tx(tx(s,'review',{value:true}),'approve');assert.equal(L.canExport(s),true);const changed=choose(s,scenario.id,'fast');assert.equal(L.canExport(changed),false);}});
test('report includes test evidence not actual external action',()=>{const s=tx(tx(passed(L.initial()),'review',{value:true}),'approve');const r=L.report(s);assert.deepEqual(r.results,L.run(s.scenario,s.proposal));assert.match(r.disclaimer,/Fictional/);});
test('reselection does not revive old approval',()=>{const a=tx(tx(passed(L.initial()),'review',{value:true}),'approve');const b=choose(choose(a,'money','fast'),'money','guarded');assert.equal(L.canExport(b),false);});
