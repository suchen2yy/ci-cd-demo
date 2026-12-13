import test from 'node:test';
import assert from 'node:assert/strict';
import {plan,readPlan,seats,times,serviceState} from '../src/plan.mjs';

test('Six seats and three sessions have distinct ids',()=>{
  assert.equal(new Set(seats).size,6);
  assert.equal(new Set(times).size,3);
});
test('A saved plan survives a JSON round trip',()=>{
  const p=plan('16:30','B2');
  assert.deepEqual(readPlan(JSON.stringify(p)),p);
});
test('Invalid choices and damaged storage are rejected',()=>{
  assert.throws(()=>plan('13:15','A1'));
  assert.throws(()=>plan('19:00','X0'));
  assert.equal(readPlan('!'),null);
  assert.equal(readPlan('null'),null);
});
test('Service is ready only for the same frontend and API commit',()=>{
  assert.equal(serviceState('ok',{commit:'a'},'a'),'服务正常');
  assert.equal(serviceState('ok',{commit:'b'},'a'),'版本不一致');
  assert.equal(serviceState('ok',null,'a'),'版本不一致');
  assert.equal(serviceState('not ready',{commit:'a'},'a'),'服务检查未通过');
});
