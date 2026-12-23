const PAGE="https://monitoramento.defesacivil.sc.gov.br/mapa";
const safe=v=>String(v??"").replace(/[\r\n\t]+/g," ").slice(0,500);
const field=/(station|estacao|tag|level|nivel|rain|chuva|precip|humidity|umidade|temperature|temperatura|wind|vento|pressure|pressao|unit|unidade|timestamp|measured|updated|date|data)/i;
function inspect(v,p=""){if(!v||typeof v!=="object")return;for(const [k,x] of Object.entries(v)){const key=p?p+"."+k:k;if(field.test(k)){const unit=x&&typeof x==="object"?(x.unit??x.unidade??x.units??""):"";const time=x&&typeof x==="object"?(x.timestamp??x.measured_at??x.updated_at??x.date??""):"";console.log("FIELD",safe(key),"TYPE",Array.isArray(x)?"array":typeof x,"UNIT",safe(unit),"TIME",safe(time));}if(x&&typeof x==="object")inspect(x,key);}}
const r=await fetch(PAGE,{redirect:"follow",signal:AbortSignal.timeout(20000)}),body=await r.text();
console.log("REQUEST",PAGE,"HTTP_STATUS",r.status,"FINAL_URL",safe(r.url),"CONTENT_TYPE",safe(r.headers.get("content-type")),"DATE",safe(r.headers.get("date")),"LAST_MODIFIED",safe(r.headers.get("last-modified")));
if(r.status===403){console.log("RESULT STOP_403 — nenhuma estação será integrada.");process.exit(0);}
if(!r.ok){console.log("RESULT HTTP_ERROR — nenhuma estação será integrada.");process.exit(0);}
if((r.headers.get("content-type")||"").includes("json")){try{inspect(JSON.parse(body));}catch{console.log("JSON_PARSE_ERROR");}}
const scripts=[...body.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map(m=>new URL(m[1],r.url)).filter(u=>u.origin===new URL(PAGE).origin).slice(0,30);
console.log("SAME_ORIGIN_SCRIPTS",scripts.length);let contract=false;
for(const u of scripts){try{const x=await fetch(u,{redirect:"follow",signal:AbortSignal.timeout(20000)});console.log("SCRIPT_STATUS",x.status,safe(u.pathname));if(!x.ok)continue;const text=await x.text();for(const m of [...text.matchAll(/Tags_data|water_level|precipitation|measured_at|station_name|rainfall_mm|temperature_c|humidity_percent/gi)].slice(0,12)){console.log("BUNDLE_CONTRACT",safe(u.pathname),safe(text.slice(Math.max(0,m.index-100),m.index+220)));contract=true;}}catch(e){console.log("SCRIPT_ERROR",safe(u.pathname),safe(e.message));}}
if(/bloqueando a execu[cç][aã]o de javascript/i.test(body))console.log("PAGE_MESSAGE JavaScript necessário; resposta não contém medições.");
if(!contract&&!(r.headers.get("content-type")||"").includes("json"))console.log("DATA_FIELDS Nenhum campo/unidade/horário de medição retornado no HTML público.");
console.log("RESULT",contract?"CONTRACT_DISCOVERED_REQUIRES_VALIDATED_DATA_QUERY":"NO_MACHINE_READABLE_STATION_DATA");
console.log("NOTE Somente GET; sem cabeçalhos customizados; sem secrets; sem gravações.");
