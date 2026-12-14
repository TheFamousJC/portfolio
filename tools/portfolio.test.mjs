import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
function fixture(){const context=vm.createContext({window:{},URL});vm.runInContext(fs.readFileSync(new URL('../projects.js',import.meta.url),'utf8'),context);const app=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');vm.runInContext(app.slice(0,app.indexOf('let repos='))+';globalThis.selectProjects=includeFeatured;globalThis.getLaunchUrl=launchUrl;',context);return context;}
test('all three requested projects have direct launch links in offline and refreshed lists',()=>{const f=fixture();for(const list of [[],[{name:'EdgePredict'},{name:'TheDailyBaker'},{name:'window-by-3sci-labs'}]]){const result=f.selectProjects(list);for(const name of ['EdgePredict','TheDailyBaker','window-by-3sci-labs'])assert.equal(result.filter(r=>r.name===name).length,1);}
const d=f.window.PROJECT_DETAILS;assert.equal(d.EdgePredict.url,'https://thefamousjc.github.io/EdgePredict/dist/');assert.equal(d.TheDailyBaker.url,'https://thefamousjc.github.io/TheDailyBaker/docs/index.html');assert.equal(d['window-by-3sci-labs'].url,'https://window-by-3sci-labs.onrender.com/');for(const name of ['EdgePredict','TheDailyBaker','window-by-3sci-labs'])assert.ok(d[name].label.startsWith('Launch'));});
test('removed project remains excluded from snapshot and GitHub refresh results',()=>{const f=fixture();for(const name of ['amirnet-studio','AMIRNET-STUDIO'])assert.ok(!f.selectProjects([{name},{name:'keep-this-project'}]).some(r=>r.name.toLowerCase()==='amirnet-studio'));assert.ok(f.selectProjects([{name:'keep-this-project'}]).some(r=>r.name==='keep-this-project'));});

test('every listed project has an explicit audited HTTPS launch',()=>{const f=fixture();const snapshot=JSON.parse(fs.readFileSync(new URL('../github-data.json',import.meta.url),'utf8'));const listed=f.selectProjects(snapshot.repos);assert.equal(listed.length,23);for(const project of listed){const detail=f.window.PROJECT_DETAILS[project.name];assert.ok(detail,project.name);assert.ok(detail.url.startsWith('https://'),project.name);assert.ok(detail.label.startsWith('Launch'),project.name);assert.match(detail.launchVerified,/^\d{4}-\d{2}-\d{2}$/);assert.equal(f.getLaunchUrl(project),detail.url);}});
test('unconfigured projects never get fabricated launch URLs',()=>{const f=fixture();assert.equal(f.getLaunchUrl({name:'not-yet-published',homepage:null}),null);assert.equal(f.getLaunchUrl({name:'unsafe',homepage:'javascript:alert(1)'}),null);assert.equal(f.getLaunchUrl({name:'published',homepage:'https://example.com/app'}),'https://example.com/app');});

test('Vessel launches once before and after GitHub refresh',()=>{
 const f=fixture()
 for(const input of [[],[{name:'vessel-anatomy-lab'}]]){
  const matches=f.selectProjects(input).filter(r=>r.name==='vessel-anatomy-lab')
  assert.equal(matches.length,1)
  assert.equal(f.getLaunchUrl(matches[0]),'https://thefamousjc.github.io/vessel-anatomy-lab/')
 }
})

test('Stadium Tour launches once with or without a GitHub refresh',()=>{
 const f=fixture()
 for(const input of [[],[{name:'the-92'}]]){
  const matches=f.selectProjects(input).filter(r=>r.name==='the-92')
  assert.equal(matches.length,1)
  assert.equal(f.getLaunchUrl(matches[0]),'https://thefamousjc.github.io/the-92/')
 }
})

