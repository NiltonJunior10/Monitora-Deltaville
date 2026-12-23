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
 assert.match(sw,/v10-command-center\.css\?v=5/);
 assert.match(sw,/v10-command-center\.js\?v=1/);
 assert.match(sw,/monitora-deltaville-v10-4-personal-dashboard/);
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

test('home prioritizes climate incidents, river monitoring, and one report action',()=>{
 assert.match(html,/m12-climate-events/);
 assert.match(html,/Eventos climáticos/);
 assert.match(html,/m12-river-panel/);
 assert.doesNotMatch(html,/m11-quick-actions/);
 assert.match(html,/id="navReport"/);
 assert.doesNotMatch(html,/class="v8-status-cta"/);
 assert.match(html,/Defesa Civil/);
 assert.match(css,/\.m12-climate-events/);
 const river=fs.readFileSync(path.join(root,'public/river.js'),'utf8');
 assert.match(river,/currentReading=latest && !latest\.stale && connection==="ok"/);
 assert.match(river,/A leitura não é considerada atual/);
 const app=fs.readFileSync(path.join(root,'public/app.js'),'utf8');
 assert.match(app,/const climateTypes=new Set/);
 assert.match(app,/Nenhum evento climático ativo/);
});

test('resident dashboard customization is loaded and cached',()=>{
 const customizer=fs.readFileSync(path.join(root,'public/dashboard-customizer.js'),'utf8');
 assert.match(html,/dashboard-customizer\.js\?v=2/);
 assert.match(sw,/dashboard-customizer\.js\?v=2/);
 assert.match(customizer,/dashboard_preferences/);
 assert.match(customizer,/data-widget-add/);
 assert.match(customizer,/data-widget-hide/);
 assert.match(customizer,/data-widget-move/);
 assert.match(customizer,/DEFAULT_ORDER/);
 assert.match(customizer,/value?.version!==2/);
 assert.match(customizer,/library.dataset.open=editing/);
 assert.match(css,/resident-dashboard-grid/);
 assert.match(css,/bottom-nav \.report b\{display:none/);
});
