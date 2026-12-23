/* Resident accessibility preferences; stored locally on this device. */
(function(){
 "use strict";
 const KEY="monitora_accessibility_v1";
 const OPTIONS={simple:{id:"simpleModeToggle",className:"accessibility-simple"},largeText:{id:"largeTextToggle",className:"accessibility-large-text"},highContrast:{id:"highContrastToggle",className:"accessibility-high-contrast"}};
 function read(){try{return JSON.parse(localStorage.getItem(KEY)||"{}");}catch(_){return {};}}
 function apply(settings){
  for(const [key,option] of Object.entries(OPTIONS)){
   const active=settings[key]===true;
   document.documentElement.classList.toggle(option.className,active);
   const button=document.getElementById(option.id);
   if(button)button.setAttribute("aria-checked",String(active));
  }
 }
 function init(){
  let settings=read();apply(settings);
  for(const [key,option] of Object.entries(OPTIONS)){
   const button=document.getElementById(option.id);if(!button)continue;
   button.addEventListener("click",()=>{
    settings={...settings,[key]:settings[key]!==true};
    apply(settings);
    try{localStorage.setItem(KEY,JSON.stringify(settings));}catch(_){}
   });
  }
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
