const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.join(__dirname,'..');
const app=fs.readFileSync(path.join(root,'public/app.js'),'utf8');
const html=fs.readFileSync(path.join(root,'public/index.html'),'utf8');
function helpers(){
  const start=app.indexOf('const COMMUNITY_EVENT_META=');
  const end=app.indexOf('async function loadAdminData(){',start);
  assert.ok(start>=0&&end>start,'community event module must exist');
  const state={communityEvents:[],eventFilter:'all'};
  const nodes={
    '#eventsList':{innerHTML:''},
    '#homeEventsList':{innerHTML:''},
    '#eventsCount':{textContent:''}
  };
  const filters=['all','market','music','culture','sports','community','other'].map(value=>({
    dataset:{eventFilter:value},classList:{toggle(name,on){this[name]=on;}},setAttribute(name,val){this[name]=val;}
  }));
  const context={state,Date,Intl,console,esc:value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[ch])),$:selector=>selector==='#eventCategoryFilters [data-event-filter]'?filters:(nodes[selector]||null)};
  context[String.fromCharCode(36,36)]=()=>filters;
  vm.runInNewContext(app.slice(start,end)+'\nthis.api={eventCardMarkup,renderCommunityEvents,COMMUNITY_EVENT_META};',context);
  return {api:context.api,state,nodes,filters};
}
test('agenda exposes all requested community categories',()=>{
  const {api}=helpers();
  assert.deepEqual(Object.keys(api.COMMUNITY_EVENT_META).sort(),['community','culture','market','music','other','sports']);
});
test('event cards escape untrusted text and accept only HTTPS information links',()=>{
  const {api}=helpers();
  const item={title:'<script>alert(1)</script>',description:'Descrição comunitária',category:'music',venue:'Praça',starts_at:'2027-01-10T18:00:00-03:00',contact_url:'javascript:alert(1)',id:'event-1'};
  const markup=api.eventCardMarkup(item);
  assert.ok(!markup.includes('<script>'));
  assert.ok(markup.includes('&lt;script&gt;'));
  assert.ok(!markup.includes('href="javascript:'));
  assert.ok(markup.includes('data-share-event="event-1"'));
});
test('agenda filters categories and omits expired events from home preview',()=>{
  const {api,state,nodes,filters}=helpers();
  const now=Date.now();
  state.communityEvents=[
    {id:'future-market',title:'Feira',description:'Produtos locais e artesanato',category:'market',venue:'Praça',starts_at:new Date(now+86400000).toISOString()},
    {id:'future-sport',title:'Corrida',description:'Atividade esportiva comunitária',category:'sports',venue:'Parque',starts_at:new Date(now+172800000).toISOString()},
    {id:'past',title:'Evento passado',description:'Não deve aparecer',category:'music',venue:'Praça',starts_at:new Date(now-86400000).toISOString()}
  ];
  api.renderCommunityEvents();
  assert.ok(nodes['#eventsList'].innerHTML.includes('Feira'));
  assert.ok(!nodes['#eventsList'].innerHTML.includes('Evento passado'));
  assert.ok(nodes['#homeEventsList'].innerHTML.includes('Corrida'));
  state.eventFilter='sports';
  api.renderCommunityEvents();
  assert.ok(nodes['#eventsList'].innerHTML.includes('Corrida'));
  assert.ok(!nodes['#eventsList'].innerHTML.includes('Feira'));
  assert.equal(nodes['#eventsCount'].textContent,'1');
});
test('navigation includes events in mobile and desktop and the home agenda is inside the home page',()=>{
  assert.match(html,/data-nav="events" class="nav-item"/);
  assert.match(html,/data-nav="events" class="desktop-nav-item"/);
  assert.ok(html.indexOf('community-events-preview')<html.indexOf('data-page="reports"'));
  assert.match(html,/id="adminEventForm"/);
});
