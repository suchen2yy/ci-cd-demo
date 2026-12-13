import fs from 'node:fs';
import assert from 'node:assert/strict';

const release=JSON.parse(fs.readFileSync('release.json','utf8'));
assert.match(release.version,/^\d+\.\d+\.\d+(-[a-z0-9.]+)?$/);
const commit=process.env.RELEASE_SHA;
assert.match(commit,/^[0-9a-f]{40}$/);
const html=fs.readFileSync('dist/index.html','utf8');
assert.match(html,/<!doctype html>/i);
assert.ok(html.includes(release.session) && html.includes(release.version));
assert.ok(html.includes('href="./app/"'));
fs.mkdirSync('staging',{recursive:true});
fs.writeFileSync('staging/version.json',JSON.stringify({...release,commit})+'\n');
console.log('PASS dist/index.html |',release.version,'|',commit);
