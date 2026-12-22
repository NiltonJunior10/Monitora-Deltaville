const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'public/index.html'),'utf8');
const css=fs.readFileSync(path.join(root,'public/v9-experience.css'),'utf8');
const js=fs.readFileSync(path.join(root,'public/v9-experience.js'),'utf8');
const sw=fs.readFileSync(path.join(root,'public/service-worker.js'),'utf8');
test('v8 release loads the new experience layer and PWA cache includes both assets',()=>{
 assert.match(html,/v9-experience\.css\?v=1/);
 assert.match(html,/v9-experience\.js\?v=1/);
 assert.match(sw,/v9-experience\.css\?v=1/);
 assert.match(sw,/v9-experience\.js\?v=1/);
});
test('river source panel clearly separates integrated readings from official external source',()=>{
 assert.match(js,/A página oficial apresenta o gráfico atualizado/);
 assert.match(js,/não exibimos uma cota antiga como atual/);
 assert.match(js,/Atualizar dados/);
 assert.match(js,/serv-casan-bigua/);
 assert.match(js,/monitoramento\.defesacivil\.sc\.gov\.br/);
});
test('new interface includes responsive states and reduced-motion support',()=>{
 assert.match(css,/@media\(max-width:560px\)/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
 assert.match(css,/data-state="critical"/);
 assert.match(css,/v7-summary-grid/);
});
