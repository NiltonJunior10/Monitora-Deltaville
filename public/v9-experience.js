/* Monitora Deltaville — v9 interaction layer */
(function(){
 "use strict";
 const OFFICIAL="https://ciram.epagri.sc.gov.br/index.php/serv-casan-bigua/";
 const DEFESA="https://monitoramento.defesacivil.sc.gov.br/mapa";
 const $=s=>document.querySelector(s);
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 function ensureRiverSource(){
  if($("#v9RiverSource"))return $("#v9RiverSource");
  const status=$("#v8Status"); if(!status)return null;
  const node=document.createElement("section");
  node.id="v9RiverSource";node.className="v9-river-source";node.setAttribute("aria-label","Fonte oficial do nível do rio");
  node.innerHTML='<div class="v9-river-source-main"><span class="v9-river-source-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 8c2.2 0 2.2-2 4.4-2s2.2 2 4.4 2 2.2-2 4.4-2 2.2 2 4.4 2M3 14c2.2 0 2.2-2 4.4-2s2.2 2 4.4 2 2.2-2 4.4-2 2.2 2 4.4 2M3 20c2.2 0 2.2-2 4.4-2s2.2 2 4.4 2 2.2-2 4.4-2 2.2 2 4.4 2"/></svg></span><span class="v9-river-source-copy"><b>Rio Biguaçu · Estação Biguaçu–CASAN</b><span id="v9RiverSourceStatus">Consultando a última medição integrada ao aplicativo…</span></span></div><div class="v9-river-source-actions"><button type="button" id="v9RiverRefresh">↻ Atualizar dados</button><a href="'+OFFICIAL+'" target="_blank" rel="noopener noreferrer">Abrir EPAGRI/CIRAM ↗</a><a href="'+DEFESA+'" target="_blank" rel="noopener noreferrer">Defesa Civil ↗</a></div>';
  status.insertAdjacentElement("afterend",node);
  $("#v9RiverRefresh")?.addEventListener("click",async()=>{
   const btn=$("#v9RiverRefresh"); if(!btn)return;
   btn.disabled=true;btn.innerHTML='<span class="v9-refreshing">↻</span> Consultando';
   try{if(typeof window.loadRiverStatus==="function")await window.loadRiverStatus();else throw new Error("Consulta indisponível");}
   finally{setTimeout(()=>{btn.disabled=false;btn.textContent="↻ Atualizar dados";},450);}
  });
  return node;
 }
 function updateRiverSource(){
  const node=ensureRiverSource();if(!node)return;
  const out=$("#v9RiverSourceStatus");if(!out)return;
  const d=(typeof state!=="undefined"?state.riverStatus:null)||null,latest=d?.latest||null;
  const connection=d?.connection_state||"unknown";
  if(latest&&!latest.stale&&!["source_not_configured","degraded","unavailable","no_data"].includes(connection)){
   const date=new Date(latest.measured_at);
   out.textContent="No aplicativo: "+Number(latest.level_m).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2})+" m · medido às "+date.toLocaleString("pt-BR",{hour:"2-digit",minute:"2-digit",day:"2-digit",month:"2-digit"})+".";
   node.dataset.fresh="true";
  }else if(latest){
   const date=new Date(latest.measured_at);
   out.textContent="A leitura armazenada é antiga ("+date.toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})+"). Consulte a estação oficial para o dado mais recente.";
   node.dataset.fresh="false";
  }else{
   out.textContent="A página oficial apresenta o gráfico atualizado. A sincronização automática do aplicativo ainda não está validada; não exibimos uma cota antiga como atual.";
   node.dataset.fresh="false";
  }
 }
 function connectionStatus(){
  const online=navigator.onLine;
  const pill=$("#v7SystemStatus");
  if(!pill)return;
  pill.classList.toggle("online",online);pill.classList.toggle("offline",!online);
  pill.innerHTML=online?"<i></i>Conectado":"<i></i>Sem conexão";
 }
 function enhance(){
  ensureRiverSource();updateRiverSource();connectionStatus();
  document.querySelectorAll(".page-title h1").forEach(h=>{if(!h.id)h.setAttribute("tabindex","-1");});
  const map=$("#fullMap");
  if(map){map.setAttribute("aria-label","Mapa interativo do loteamento Deltaville. Use os filtros para visualizar vias, lagos, rio e ocorrências.");}
 }
 window.addEventListener("online",connectionStatus);
 window.addEventListener("offline",connectionStatus);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)updateRiverSource();});
 const observer=new MutationObserver(()=>updateRiverSource());
 document.addEventListener("DOMContentLoaded",()=>{
  enhance();
  const target=$("#v8Status");if(target)observer.observe(target,{childList:true,subtree:true,characterData:true});
  const home=$("#v7RiverLevel");if(home)observer.observe(home,{childList:true,characterData:true,subtree:true});
 });
 if(document.readyState!=="loading")enhance();
 window.addEventListener("load",()=>{setTimeout(updateRiverSource,700);});
})();
