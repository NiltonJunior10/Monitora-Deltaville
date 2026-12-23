const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const root=path.join(__dirname,'..');
test('community confirmation is unique per resident and protected by RLS',()=>{const sql=fs.readFileSync(path.join(root,'supabase/sql/community-confirmations-v10.8.0.sql'),'utf8');assert.match(sql,/unique \(occurrence_id,user_id\)/i);assert.match(sql,/enable row level security/i);assert.match(sql,/user_id=\(select auth.uid\(\)\)/i);assert.match(sql,/o\.status='active'/i);assert.match(sql,/o\.reporter_id<>\(select auth.uid\(\)\)/i);assert.match(sql,/is_anonymous/i);assert.match(sql,/grant select,insert on public\.occurrence_confirmations to authenticated/i);assert.doesNotMatch(sql,/security definer|create function|grant execute/i);});
test('confirmation UI inserts only the signed-in resident confirmation and only for non-authors',()=>{const app=fs.readFileSync(path.join(root,'public/app.js'),'utf8');assert.match(app,/from\("occurrence_confirmations"\)\.insert/);assert.match(app,/!own&&state\.user\?\.id&&state\.user\.is_anonymous!==true&&o\.status==="active"/);assert.match(app,/data-confirm-occurrence/);assert.match(app,/from\("occurrence_confirmations"\)\.select/);});
test('rollback disables access without deleting confirmation records',()=>{const sql=fs.readFileSync(path.join(root,'supabase/sql/community-confirmations-v10.8.0.rollback.sql'),'utf8');assert.match(sql,/drop policy if exists occurrence_confirmations_insert_own/i);assert.match(sql,/drop policy if exists occurrence_confirmations_read_own/i);assert.ok(!sql.split('\n').some(line=>line.trimStart().toLowerCase().startsWith('drop table')));});
test('demo is self-contained and makes no Supabase or network calls at runtime',()=>{
 const vm=require('node:vm');const html=fs.readFileSync(path.join(root,'demo/index.html'),'utf8');
 assert.match(html,/DADOS FICTÍCIOS/);assert.match(html,/não oficial/i);
 assert.doesNotMatch(html,/<script[^>]+src=/i);assert.doesNotMatch(html,/<link[^>]+href=["']https?:/i);
 assert.doesNotMatch(html,/<(?:img|iframe)[^>]+src=["']https?:/i);
 const scriptStart=html.indexOf('<script>');const scriptEnd=html.indexOf('</script>',scriptStart);const script=html.slice(scriptStart+8,scriptEnd);assert.ok(scriptStart>=0&&scriptEnd>scriptStart);
 let networkCalls=0;const listeners={};const count={textContent:'3'},feedback={textContent:''};
 const button={disabled:false,textContent:'',addEventListener:(name,fn)=>{listeners[name]=fn;}};
 const document={querySelector:(selector)=>selector==='[data-confirm]'?button:selector==='#count'?count:selector==='#feedback'?feedback:null};
 const forbidden=()=>{networkCalls++;throw new Error('network disabled in demo test');};
 const context={document,fetch:forbidden,XMLHttpRequest:class{constructor(){forbidden();}},WebSocket:class{constructor(){forbidden();}},EventSource:class{constructor(){forbidden();}},supabase:{createClient:forbidden},navigator:{serviceWorker:{register:forbidden}}};
 vm.runInNewContext(script,context);listeners.click();
 assert.equal(networkCalls,0);assert.equal(button.disabled,true);assert.equal(count.textContent,'4');
 assert.match(feedback.textContent,/somente nesta demonstração/);
});
