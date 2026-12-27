import assert from 'node:assert/strict';
import {offer,pick,settle,retry,consent} from './metrics.js';
import {summarize} from './stats.js';
globalThis.localStorage=Object.create({getItem(k){return this[k]||null},setItem(k,v){this[k]=v},removeItem(k){delete this[k]}});
let calls=[],offline=false;
globalThis.fetch=async (_,req)=>{if(offline)throw Error('offline');calls.push(JSON.parse(req.body));return {ok:true}};
const tick=()=>new Promise(r=>setTimeout(r,0));
const g={level:{id:1},practice:false},t={offers:['kids1','kids2','kids4']};
offer(g,t);offer(g,t);await tick();assert.equal(calls.length,1);
t.skill='kids2';pick(g,t);await tick();t.triggers=2;offline=true;settle(g,'won');await tick();
offline=false;retry();await tick();assert.equal(calls.length,3);assert.equal(new Set(calls.map(r=>r.d)).size,1);assert.equal(calls[2].s,'won');assert.equal(calls[2].n,2);
const u={offers:['care','renew','grace']};
offer(g,u);settle(g,'left');await tick();assert.equal(calls.at(-1).s,'left');assert.equal(calls.at(-1).k,null);
const before=calls.length;consent(false);offer(g,u);await tick();assert.equal(calls.length,before);
const row={skill:'care',shown:40,chosen:10,completed:8,activated:5,wins:6,decisions:35,activewins:4,times:7,others:20,otherwins:10};
const x=summarize([row],'care');assert.equal(x.effect,.25);assert.equal(x.share,.25);assert.equal(x.rate,.625);
assert.equal(summarize([{...row,chosen:0}],'care').flag,'零人次選用');
assert.equal(summarize([],'care').effect,null);
console.log('Offer, reopen, pick, triggers, retry, abandonment, opt out, rates and lift passed')
