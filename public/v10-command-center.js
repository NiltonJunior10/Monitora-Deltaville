/* Monitora Deltaville v10 — navigation and accessibility polish */
(function(){
 "use strict";
 const navTargets=["home","map","events","alerts","reports","profile","admin"];
 function syncNav(){
  const active=document.querySelector(".page.active")?.dataset.page||"home";
  document.querySelectorAll("[data-nav]").forEach(el=>{
   const current=el.dataset.nav===active;
   if(el.classList.contains("nav-item")||el.classList.contains("desktop-nav-item")){
    el.classList.toggle("active",current);
    if(current)el.setAttribute("aria-current","page");else el.removeAttribute("aria-current");
   }
  });
  const page=document.querySelector('.page[data-page="'+active+'"]');
  if(page){page.setAttribute("aria-label",page.querySelector("h1")?.textContent?.trim()||"Monitora Deltaville");}
 }
 function enhance(){
  syncNav();
  document.querySelectorAll("[data-nav]").forEach(el=>el.addEventListener("click",()=>requestAnimationFrame(syncNav)));
  const main=document.querySelector("main");
  if(main&&!document.querySelector(".m10-skip-link")){
   const a=document.createElement("a");a.className="m10-skip-link";a.href="#mainContent";a.textContent="Pular para o conteúdo";
   main.id="mainContent";document.body.insertBefore(a,document.body.firstChild);
  }
  document.querySelectorAll("button:not([aria-label]):not([aria-labelledby])").forEach(btn=>{
   const text=btn.textContent.trim().replace(/\s+/g," ");
   if(text)btn.setAttribute("aria-label",text.slice(0,100));
  });
  const observer=new MutationObserver(syncNav);
  const mainNode=document.querySelector("main");
  if(mainNode)observer.observe(mainNode,{subtree:true,attributes:true,attributeFilter:["class"]});
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",enhance,{once:true});else enhance();
})();
