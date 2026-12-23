/* v10.4 — resident-owned, persistent home dashboard */
(() => {
  "use strict";
  const DEFAULT_ORDER=["climate","status","recent","map"];
  const DEFINITIONS=[
    {id:"climate",title:"Eventos climáticos",description:"Alertas e relatos de clima",selector:".home-events-section",wide:true},
    {id:"status",title:"Situação da comunidade",description:"Resumo dos relatos ativos",selector:"#v8Status",wide:true},
    {id:"recent",title:"Ocorrências recentes",description:"Últimos registros do bairro",selector:".v7-recent-panel",wide:false},
    {id:"map",title:"Mapa do Deltaville",description:"Visualização dos pontos monitorados",selector:".home-map-section",wide:true}
  ];
  const known=new Set(DEFINITIONS.map(x=>x.id));
  let order=[...DEFAULT_ORDER],hidden=[],editing=false,dragged=null,root=null,library=null;
  const $=(s,r=document)=>r.querySelector(s);
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function normalize(value){
    if(value?.version!==3)return {order:[...DEFAULT_ORDER],hidden:[]};
    const incoming=Array.isArray(value?.order)?value.order:[];
    const clean=incoming.filter((id,i)=>known.has(id)&&incoming.indexOf(id)===i);
    return {
      order:[...clean,...DEFAULT_ORDER.filter(id=>!clean.includes(id)&&!value?.hidden?.includes(id))],
      hidden:Array.isArray(value?.hidden)?[...new Set(value.hidden.filter(id=>known.has(id)))]:[]
    };
  }
  function getNodes(){
    const home=$('.page[data-page="home"]');
    const dashboard=$(".v7-mobile-dashboard",home);
    if(!home||!dashboard)return null;
    const context=$(".v7-context-row",dashboard);
    let pinned=$("#residentDashboardPinned",dashboard);
    if(!pinned){
      pinned=document.createElement("section");
      pinned.id="residentDashboardPinned";
      pinned.className="resident-dashboard-pinned";
      context?.after(pinned);
    }
    const weatherSummary=$(".v7-summary-grid",dashboard);
    const weatherDetails=$("#v7WeatherDetails",dashboard);
    const riverPanel=$("#riverLevelCard",home);
    const communityAgenda=$(".community-events-preview",home);
    $(".home-events-section",home)?.classList.add("m12-priority-panel","m12-climate-events");
    riverPanel?.classList.add("m12-priority-panel","m12-river-panel");
    [weatherSummary,weatherDetails,riverPanel,communityAgenda].filter(Boolean).forEach(node=>pinned.append(node));
    let toolbar=$("#residentDashboardToolbar",home);
    if(!toolbar){
      toolbar=document.createElement("section");
      toolbar.id="residentDashboardToolbar";
      toolbar.className="resident-dashboard-toolbar";
      toolbar.innerHTML='<div class="resident-dashboard-toolbar-copy"><b>Seu painel</b><span>Organize as informações do seu jeito.</span></div><button type="button" class="resident-dashboard-edit" id="residentDashboardEdit">Personalizar</button><div class="resident-dashboard-library" id="residentDashboardLibrary" hidden></div>';
      const hello=$(".hello",home);
      hello?.after(toolbar);
    }
    let grid=$("#residentDashboardGrid",dashboard);
    if(!grid){
      grid=document.createElement("div");
      grid.id="residentDashboardGrid";
      grid.className="resident-dashboard-grid";
      pinned.after(grid);
    }
    const map=new Map();
    for(const def of DEFINITIONS){
      let content;
      if(def.id==="weather"){
        content=$(".v7-summary-grid",dashboard);
        const details=$("#v7WeatherDetails",dashboard);
        if(content&&details&&!content.parentElement?.classList.contains("resident-dashboard-widget-content")){
          const fragment=document.createDocumentFragment();fragment.append(content,details);content=fragment;
        }
      }else content=$(def.selector,home);
      if(!content)continue;
      let card=grid.querySelector('[data-widget-card="'+def.id+'"]');
      if(!card){
        card=document.createElement("section");
        card.className="resident-dashboard-widget";
        card.dataset.widgetCard=def.id;
        card.innerHTML='<div class="resident-dashboard-widget-tools" hidden><button type="button" class="resident-widget-drag" aria-label="Arrastar '+esc(def.title)+'" title="Arrastar">⠿</button><span>'+esc(def.title)+'</span><button type="button" data-widget-move="-1" aria-label="Mover para cima" title="Mover para cima">↑</button><button type="button" data-widget-move="1" aria-label="Mover para baixo" title="Mover para baixo">↓</button><button type="button" data-widget-hide aria-label="Remover widget" title="Remover">×</button></div><div class="resident-dashboard-widget-content"></div>';
        $(".resident-dashboard-widget-content",card).append(content);
      }else if(content instanceof DocumentFragment){
        $(".resident-dashboard-widget-content",card).append(content);
      }else if(!card.contains(content)){
        $(".resident-dashboard-widget-content",card).append(content);
      }
      card.classList.toggle("is-wide",def.wide);
      map.set(def.id,card);
    }
    return {home,dashboard,grid,toolbar,map};
  }
  function renderLibrary(){
    if(!library)return;
    const available=DEFINITIONS.filter(d=>hidden.includes(d.id));
    library.innerHTML='<div class="resident-dashboard-library-head"><b>Adicionar widgets</b><button type="button" id="residentDashboardLibraryClose" aria-label="Fechar">×</button></div>'+
      (available.length?available.map(d=>'<button type="button" data-widget-add="'+d.id+'"><span>＋</span><span><b>'+esc(d.title)+'</b><small>'+esc(d.description)+'</small></span></button>').join(""):'<p>Todos os widgets já estão no seu painel.</p>');
  }
  function applyLayout(){
    const parts=getNodes();if(!parts)return;
    root=parts.grid;library=$("#residentDashboardLibrary",parts.home);
    const all=[...parts.map.entries()];
    for(const [id,card] of all){card.hidden=hidden.includes(id);}
    for(const id of order){const card=parts.map.get(id);if(card&&!hidden.includes(id))root.append(card);}
    for(const [id,card] of all){if(hidden.includes(id))root.append(card);}
    root.classList.toggle("is-editing",editing);
    parts.toolbar.classList.toggle("is-editing",editing);
    const edit=$("#residentDashboardEdit",parts.toolbar);
    if(edit)edit.textContent=editing?"Concluir":"Personalizar";
    root.querySelectorAll(".resident-dashboard-widget-tools").forEach(el=>el.hidden=!editing);
    if(library){library.hidden=!editing||library.dataset.open!=="true";renderLibrary();}
  }
  async function save(){
    if(!state.user?.id||state.user.is_anonymous===true)return;
    const {error}=await db.from("dashboard_preferences").upsert({
      user_id:state.user.id,
      layout:{version:3,order,hidden},
      updated_at:new Date().toISOString()
    },{onConflict:"user_id"});
    if(error){console.error("Dashboard preferences:",error);toast("Não foi possível salvar a organização do painel.");return;}
    toast("Seu painel foi salvo.");
  }
  function move(id,delta){
    const from=order.indexOf(id),to=Math.max(0,Math.min(order.length-1,from+delta));
    if(from<0||to===from)return;
    const [item]=order.splice(from,1);order.splice(to,0,item);applyLayout();save();
  }
  function setEditing(value){
    editing=value;
    if(library)library.dataset.open=editing?"true":"false";
    applyLayout();
    if(!editing)save();
  }
  function bind(parts){
    const toolbar=parts.toolbar;
    if(toolbar.dataset.bound==="1")return;
    toolbar.dataset.bound="1";
    library=$("#residentDashboardLibrary",parts.home);
    toolbar.addEventListener("click",e=>{
      const target=e.target.closest("button");if(!target)return;
      if(target.id==="residentDashboardEdit"){setEditing(!editing);return;}
      if(target.id==="residentDashboardLibraryClose"){library.dataset.open="false";applyLayout();return;}
      if(target.id==="residentDashboardAdd"){library.dataset.open=library.dataset.open==="true"?"false":"true";applyLayout();return;}
      if(target.dataset.widgetMove){const id=target.closest("[data-widget-card]")?.dataset.widgetCard;move(id,Number(target.dataset.widgetMove));return;}
      if(target.hasAttribute("data-widget-hide")){
        const id=target.closest("[data-widget-card]")?.dataset.widgetCard;
        if(id){hidden=[...hidden,id];order=order.filter(x=>x!==id);applyLayout();save();}
        return;
      }
      if(target.dataset.widgetAdd){
        const id=target.dataset.widgetAdd;hidden=hidden.filter(x=>x!==id);order.push(id);library.dataset.open="false";applyLayout();save();
      }
      if(target.id==="residentDashboardReset"){order=[...DEFAULT_ORDER];hidden=[];applyLayout();save();}
    });
    const add=document.createElement("button");
    add.type="button";add.id="residentDashboardAdd";add.className="resident-dashboard-add";add.textContent="＋ Adicionar widget";
    const reset=document.createElement("button");
    reset.type="button";reset.id="residentDashboardReset";reset.className="resident-dashboard-reset";reset.textContent="Restaurar padrão";
    toolbar.append(add,reset);
    parts.grid.addEventListener("dragstart",e=>{
      const handle=e.target.closest(".resident-widget-drag");
      const card=handle?.closest("[data-widget-card]");
      if(!editing||!card){e.preventDefault();return;}
      dragged=card;card.classList.add("is-dragging");
      e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",card.dataset.widgetCard);
    });
    parts.grid.addEventListener("dragover",e=>{
      if(!editing||!dragged)return;e.preventDefault();
      const target=e.target.closest("[data-widget-card]");
      if(!target||target===dragged)return;
      const rect=target.getBoundingClientRect();
      const after=e.clientY>rect.top+rect.height/2;
      parts.grid.insertBefore(dragged,after?target.nextSibling:target);
    });
    parts.grid.addEventListener("drop",e=>{
      if(!dragged)return;e.preventDefault();
      order=[...parts.grid.querySelectorAll("[data-widget-card]")].filter(c=>!hidden.includes(c.dataset.widgetCard)).map(c=>c.dataset.widgetCard);
      applyLayout();save();
    });
    parts.grid.addEventListener("dragend",()=>{
      dragged?.classList.remove("is-dragging");dragged=null;
    });
    parts.grid.querySelectorAll(".resident-widget-drag").forEach(btn=>{
      btn.setAttribute("draggable","true");
      btn.addEventListener("keydown",e=>{
        if(e.key==="ArrowUp"||e.key==="ArrowDown"){e.preventDefault();const id=btn.closest("[data-widget-card]")?.dataset.widgetCard;move(id,e.key==="ArrowUp"?-1:1);}
      });
    });
  }
  window.initResidentDashboard=async()=>{
    if(!state.user?.id||state.user.is_anonymous===true)return;
    const parts=getNodes();if(!parts)return;
    const {data,error}=await db.from("dashboard_preferences").select("layout").eq("user_id",state.user.id).maybeSingle();
    if(error)console.warn("Personalização do painel indisponível:",error.message);
    const saved=normalize(data?.layout);
    order=saved.order;hidden=saved.hidden;
    bind(parts);applyLayout();
  };
})();
