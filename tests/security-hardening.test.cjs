const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('home exposes official emergency call shortcuts', () => {
  const html = read('public/index.html');
  assert.match(html, /href="tel:199"/);
  assert.match(html, /href="tel:193"/);
  assert.match(html, /Defesa Civil/);
  assert.match(html, /Bombeiros/);
  assert.match(html, /id="v8StatusTitle">Sem dados/);
  assert.match(html, /id="overallStatus">Sem dados/);
  assert.doesNotMatch(html, /Carregando agenda|Carregando moradores|Carregando ocorrências|Carregando alertas|Carregando eventos|Aguardando dados/);
});

test('PWA cache version is invalidated for the security release', () => {
  const sw = read('public/service-worker.js');
  assert.match(sw, /monitora-deltaville-release-10-10/);
  assert.match(sw, /styles\.css\?v=758/);
});

test('prepared SQL least-privilege script does not revoke service_role', () => {
  const sql = read('supabase/sql/security-hardening-v10.4.1.sql');
  assert.match(sql, /app_runtime_config[\s\S]*from public, anon, authenticated/i);
  assert.match(sql, /auth_login_rate_limits[\s\S]*from public, anon, authenticated/i);
  assert.match(sql, /occurrence_photos[\s\S]*from anon/i);
  assert.doesNotMatch(sql, /from [^;]*service_role/i);
  const rollback=read('supabase/sql/security-hardening-v10.4.1.rollback.sql');
  assert.match(rollback,/grant all on table public\.app_runtime_config, public\.auth_login_rate_limits, public\.occurrence_photos to anon, authenticated/i);
  assert.doesNotMatch(rollback,/delete from|drop table/i);
});


test('privacy migration creates request workflows without deleting user data',()=>{
 const sql=read('supabase/sql/privacy-and-reporting-v10.5.0.sql');
 assert.match(sql,/create table if not exists public\.account_deletion_requests/);
 assert.match(sql,/create table if not exists public\.occurrence_reports/);
 assert.match(sql,/enable row level security/);
 assert.match(sql,/is_app_admin\(\)/);
 assert.doesNotMatch(sql,/delete from |drop table/i);
 const rollback=read('supabase/sql/privacy-and-reporting-v10.5.0.rollback.sql');
 assert.doesNotMatch(rollback,/drop table|delete from/i);
});

test('client exposes owner status actions, report workflow and deletion request only',()=>{
 const html=read('public/index.html');const app=read('public/app.js');
 assert.match(app,/Ainda acontecendo/);assert.match(app,/Já resolveu/);
 assert.match(app,/occurrence_reports/);assert.match(app,/account_deletion_requests/);
 assert.match(html,/id="requestAccountDeletionBtn"/);
 assert.match(html,/id="occurrenceReportForm"/);
});


test('login PIN stays masked without an extra visibility indicator',()=>{
 const html=read('public/index.html');
 const start=html.indexOf('<form id="loginForm"');
 const end=html.indexOf('</form>',start);
 const login=html.slice(start,end);
 assert.match(login,/id="loginPin"/);
 assert.doesNotMatch(login,/password-eye|data-toggle-secret/);
});

test('river status requires official thresholds and expires readings after one hour',()=>{
 const fn=read('supabase/functions/river-biguacu-status/index.ts');
 const client=read('public/river.js');
 assert.ok(fn.includes('threshold?.is_official===true'));
 assert.ok(fn.includes('Math.min(Number(source.stale_after_minutes||60),60)'));
 assert.ok(client.includes('d?.thresholds?.official===true'));
 assert.doesNotMatch(client,/renderDesktopRiverSummary|river-pct/);
});
