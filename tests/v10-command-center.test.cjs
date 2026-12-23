const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'public/index.html'),'utf8');
const css=fs.readFileSync(path.join(root,'public/v10-command-center.css'),'utf8');
const js=fs.readFileSync(path.join(root,'public/v10-command-center.js'),'utf8');
const sw=fs.readFileSync(path.join(root,'public/service-worker.js'),'utf8');
test('v10 visual system is loaded after legacy styles and included in PWA shell',()=>{
 assert.ok(html.indexOf('v10-command-center.css')>html.indexOf('v9-experience.css'));
 assert.match(html,/v10-command-center\.js\?v=1/);
 assert.match(sw,/v10-command-center\.css\?v=2/);
 assert.match(sw,/v10-command-center\.js\?v=1/);
 assert.match(sw,/monitora-deltaville-v10-command-center/);
});
test('v10 retains existing page destinations and introduces accessibility navigation',()=>{
 for(const page of ['home','map','events','alerts','reports','profile','admin'])assert.match(html,new RegExp('data-page="'+page+'"'));
 assert.match(js,/aria-current/);
 assert.match(js,/Pular para o conteúdo/);
});
test('v10 includes responsive layout, risk states, and reduced-motion support',()=>{
 assert.match(css,/@media\(max-width:600px\)/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
 for(const level of ['attention','alert','critical'])assert.match(css,new RegExp('data-state="'+level+'"'));
 assert.match(css,/map-workspace/);
 assert.match(css,/v7-summary-grid/);
});

test('home prioritizes neighborhood response and explains river data limitations',()=>{
 assert.match(html,/m11-quick-actions/);
 assert.match(html,/Informar situação/);
 assert.match(html,/Ver mapa/);
 assert.match(html,/A leitura só é exibida quando há medição oficial válida/);
 assert.match(html,/Situação dos relatos da comunidade/);
 assert.match(fs.readFileSync(path.join(root,'public/app.js'),'utf8'),/Sem relatos ativos/);
 assert.match(fs.readFileSync(path.join(root,'public/v10-command-center.css'),'utf8'),/\.m11-quick-actions/);
});
