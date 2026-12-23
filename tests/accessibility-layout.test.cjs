const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
test('accessibility preferences are local, explicit and do not touch server data',()=>{
 const js=read('public/accessibility.js');
 assert.match(js,/localStorage\.setItem/);
 assert.match(js,/accessibility-simple/);
 assert.match(js,/accessibility-large-text/);
 assert.match(js,/accessibility-high-contrast/);
 assert.doesNotMatch(js,/fetch\(|\.from\(|\.rpc\(/);
});
test('single mobile navigation has five actions including report',()=>{
 const html=read('public/index.html');
 const nav=html.match(/<nav class="bottom-nav"[\s\S]*?<\/nav>/)?.[0]||'';
 assert.equal((nav.match(/class="nav-item/g)||[]).length,4);
 assert.match(nav,/id="navReport"/);
 assert.doesNotMatch(nav,/data-nav="events"/);
});
