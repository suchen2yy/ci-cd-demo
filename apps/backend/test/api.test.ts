import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { createApp } from '../src/app.js';

const release = {version:'1.0.0',commit:'abc1234',session:'测试场',slogan:'音量测试'};
async function get(path: string, ready=true) {
  const srv = createApp(release,ready).listen(0, '127.0.0.1');
  await once(srv,'listening');
  try {
    const addr = srv.address();
    assert(addr && typeof addr === 'object');
    const r = await fetch(`http://127.0.0.1:${addr.port}${path}`);
    return {status:r.status, body:await r.text(), headers:r.headers};
  } finally {
    srv.close();
  }
}
test('GET /api/hello publishes the current listening session',async()=>{
  const r=await get('/api/hello');
  assert.equal(r.status,200);
  assert.equal(JSON.parse(r.body).session,release.session);
  assert.equal(r.headers.get('x-release'),release.commit);
});
test('GET /api/version matches both the commit and release',async()=>{
  const r=await get('/api/version');
  assert.deepEqual(JSON.parse(r.body),{version:release.version,commit:release.commit});
  assert.equal(r.headers.get('cache-control'),'no-store');
});
test('GET /health acknowledges a ready service',async()=>{
  const r=await get('/health');
  assert.equal(r.status,200);
  assert.equal(r.body,'ok');
});
test('GET /health returns 503 when not ready',async()=>{
  const r=await get('/health',false);
  assert.equal(r.status,503);
  assert.notEqual(r.body,'ok');
});
test('Unknown endpoints return JSON 404',async()=>{
  const r=await get('/api/missing');
  assert.equal(r.status,404);
  assert.equal(JSON.parse(r.body).error,'route not found');
});
