import test from 'node:test';import assert from 'node:assert/strict';import {rankOptions} from '../lib/rank.js';import {validateTrip,validateBallot} from '../lib/validation.js';
const options=[{id:'1',cost:300},{id:'2',cost:500}];
test('budget is a hard constraint, not just a preference',()=>{const r=rankOptions(options,[{budget:400,choices:{1:'yes',2:'yes'}},{budget:700,choices:{1:'maybe',2:'yes'}}]);assert.equal(r[0].id,'1');assert.equal(r[1].overBudget,1);assert.equal(r[0].feasible,2)});
test('firm yes breaks feasible tie',()=>{assert.equal(rankOptions(options,[{budget:700,choices:{1:'maybe',2:'yes'}}])[0].id,'2')});
test('cost breaks remaining tie',()=>{assert.equal(rankOptions(options,[{budget:700,choices:{1:'yes',2:'yes'}}])[0].id,'1')});
test('no votes do not imply consensus',()=>{assert.equal(rankOptions(options,[])[0].total,0)});
test('bad options and incomplete ballots rejected',()=>{assert.throws(()=>validateTrip({title:'x',options:[]}));assert.throws(()=>validateBallot({token:'a'.repeat(32),budget:400,choices:{1:'yes'}},{options}))});
