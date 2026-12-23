const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const html=read('public/index.html');
const css=read('public/v10-command-center.css');
const js=read('public/v10-command-center.js');
const sw=read('public/service-worker.js');
const customizer=read('public/dashboard-customizer.js');

test('v10 visual system and current PWA assets are loaded',()=>{
 assert.ok(html.indexOf('v10-command-center.css')>html.indexOf('v9-experience.css'));
 assert.match(html,/v10-command-center\.js\?v=1/);
 assert.match(html,/v10-command-center\.css\?v=6/);
 assert.match(sw,/v10-command-center\.css\?v=6/);
 assert.match(sw,/v10-command-center\.js\?v=1/);
 assert.match(sw,/monitora-deltaville-release-10-12/);
});

test('existing page destinations remain available',()=>{
 for(const page of ['home','map','events','alerts','reports','profile','admin'])assert.match(html,new RegExp('data-page="'+page+'"'));
 assert.match(js,/aria-current/);
 assert.match(js,/Pular para o conteúdo/);
});

test('visual system retains responsive layout, risk states and reduced motion',()=>{
 assert.match(css,/@media\(max-width:600px\)/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
 for(const level of ['attention','alert','critical'])assert.match(css,new RegExp('data-state="'+level+'"'));
 assert.match(css,/map-workspace/);
 assert.match(css,/v7-summary-grid/);
});

test('weather, river and agenda are pinned outside the customizable widgets',()=>{
 assert.match(customizer,/residentDashboardPinned/);
 assert.match(customizer,/m12-climate-events/);
 assert.match(customizer,/m12-river-panel/);
 assert.match(customizer,/version:3/);
 assert.doesNotMatch(customizer,/id:"river"|id:"weather"|id:"community"/);
 assert.doesNotMatch(html,/desktopRiverScale|desktop-river-scale|data-v7-river-details/);
 assert.doesNotMatch(html,/<script>\s*\(\(\) =>/);
});

test('remaining home widgets stay customizable and PWA-cached',()=>{
 assert.match(html,/dashboard-customizer\.js\?v=4/);
 assert.match(sw,/dashboard-customizer\.js\?v=4/);
 assert.match(customizer,/dashboard_preferences/);
 assert.match(customizer,/data-widget-add/);
 assert.match(customizer,/data-widget-hide/);
 assert.match(customizer,/data-widget-move/);
 assert.match(customizer,/DEFAULT_ORDER/);
 assert.match(customizer,/version!==3/);
 assert.match(customizer,/library.dataset.open=editing/);
 assert.match(css,/resident-dashboard-grid/);
});

test('mobile navigation has five actions including the central report action',()=>{
 const nav=html.match(/<nav class="bottom-nav"[\s\S]*?<\/nav>/)?.[0]||'';
 assert.equal((nav.match(/class="nav-item/g)||[]).length,4);
 assert.match(nav,/id="navReport"/);
 assert.doesNotMatch(nav,/data-nav="events"/);
});

test('accessibility controls and assets are wired into the PWA shell',()=>{
 assert.match(html,/id="simpleModeToggle"/);
 assert.match(html,/id="largeTextToggle"/);
 assert.match(html,/id="highContrastToggle"/);
 assert.match(html,/accessibility\.js\?v=1/);
 assert.match(sw,/accessibility\.css\?v=1/);
 assert.match(sw,/accessibility\.js\?v=1/);
});

test('mobile nav keeps report action centered in the third grid column',()=>{const nav=html.match(/<nav class="bottom-nav"[\\s\\S]*?<\\/nav>/)?.[0]||'';assert.match(css,/grid-template-columns:repeat\\(5,minmax\\(0,1fr\\)\\)!important/);assert.match(css,/\\.bottom-nav #navReport\\{grid-column:3!important/);assert.match(css,/\\.bottom-nav \\.report\\{[\\s\\S]*?justify-self:center!important/);assert.match(css,/v8-status\\[data-state="normal"\\][^}]*#126d4b/);assert.match(css,/v8-status\\[data-state="attention"\\]/);assert.match(css,/v8-status\\[data-state="alert"\\]/);assert.match(css,/v8-status\\[data-state="critical"\\]/);assert.match(css,/v8-status\\[data-state="unknown"\\]/);assert.match(nav,/id="navReport"/);});
