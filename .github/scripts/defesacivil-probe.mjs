const PAGE="https://monitoramento.defesacivil.sc.gov.br/mapa";
const safe=v=>String(v??"").replace(/[\r\n\t]+/g," ").slice(0,1200);
function inspect(v,p="",depth=0){
 if(v===null||depth>7)return;
 if(typeof v!=="object"){if(/timestamp|measured|updated|date|unit|unidade|level|rain|precip|humidity|temperature|wind|pressure|value|valor/i.test(p))console.log("DATA_FIELD",safe(p),"VALUE",safe(v));return;}
 for(const [k,x] of Object.entries(v)){const path=p?p+"."+k:k;if(/station|estacao|tag|level|nivel|rain|chuva|precip|humidity|umidade|temperature|temperatura|wind|vento|pressure|pressao|unit|unidade|timestamp|measured|updated|date|data|value|valor/i.test(k)){const obj=x&&typeof x==="object"?x:{};console.log("DATA_FIELD",safe(path),"TYPE",Array.isArray(x)?"array":typeof x,"UNIT",safe(obj.unit??obj.unidade??obj.units??""),"TIME",safe(obj.timestamp??obj.measured_at??obj.updated_at??obj.date??(/timestamp|measured|updated|date/i.test(k)?x:"")));}if(x&&typeof x==="object")inspect(x,path,depth+1);}
}
function extractOperation(source,name){
 const start=source.indexOf("query "+name);if(start<0)return null;
 const open=source.indexOf("{",start);if(open<0)return null;
 let depth=0,inString=false,escape=false;
 for(let i=open;i<source.length;i++){const ch=source[i];if(inString){if(escape)escape=false;else if(ch==="\\")escape=true;else if(ch==='"')inString=false;continue;}if(ch==='"'){inString=true;continue;}if(ch==="{")depth++;else if(ch==="}"&&--depth===0)return source.slice(start,i+1);}
 return null;
}
let r,body;try{r=await fetch(PAGE,{redirect:"follow",signal:AbortSignal.timeout(20000)});body=await r.text();}catch(error){console.log("NETWORK_ERROR",safe(error?.cause?.code||error?.message||error));console.log("RESULT NETWORK_UNAVAILABLE_NO_DATA");process.exit(0);}
console.log("PAGE_REQUEST",PAGE,"HTTP_STATUS",r.status,"FINAL_URL",safe(r.url),"CONTENT_TYPE",safe(r.headers.get("content-type")),"DATE",safe(r.headers.get("date")),"LAST_MODIFIED",safe(r.headers.get("last-modified")));
if(r.status===403){console.log("RESULT STOP_403 — nenhuma estação será integrada.");process.exit(0);}
if(!r.ok){console.log("RESULT HTTP_ERROR — nenhuma estação será integrada.");process.exit(0);}
if((r.headers.get("content-type")||"").includes("json")){try{inspect(JSON.parse(body));}catch{console.log("PAGE_JSON_PARSE_ERROR");}}
const scripts=[...body.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map(m=>new URL(m[1],r.url)).filter(u=>u.origin===new URL(PAGE).origin).slice(0,30);
console.log("SAME_ORIGIN_SCRIPTS",scripts.length);
let query=null,endpoint=null;
for(const u of scripts){
 try{
  const x=await fetch(u,{redirect:"follow",signal:AbortSignal.timeout(20000)});
  console.log("SCRIPT_STATUS",x.status,safe(u.pathname));
  if(x.status===403){console.log("RESULT STOP_403 — nenhuma estação será integrada.");process.exit(0);}
  if(!x.ok)continue;
  const source=await x.text();
  const found=extractOperation(source,"Tags_data");
  if(found&&!query){query=found;console.log("GRAPHQL_QUERY",safe(found));}
  const candidates=[...source.matchAll(/["'`](https?:\/\/[^"'` ]+|\/[^"'` ]*graphql[^"'` ]*)["'`]/gi)].map(m=>m[1]);
  for(const candidate of candidates){try{const url=new URL(candidate,r.url);if(url.protocol==="https:"&&url.origin===new URL(PAGE).origin){endpoint=url;console.log("GRAPHQL_ENDPOINT",safe(url.href));break;}}catch{}}
 }catch(e){console.log("SCRIPT_ERROR",safe(u.pathname),safe(e.message));}
}
const stationQuery=[
"query DeltavilleStations {",
' tags_data(clients: ["secretaria-de-defesa-civil"]) {',
"  qualle_meteorologia { codigo name { general local } show timestamp position { bacia latitude longitude regiao altitude }",
"   data {",
"    rio { rio_nome { value } rio_nivel { value unit { value } } rio_nivel_tendencia { value show { value } } homologacao { relacao { valido { value } } } }",
"    chuva { acumulado { h001 { value unit { value } } h003 { value unit { value } } h006 { value unit { value } } h024 { value unit { value } } h168 { value unit { value } } } }",
"    temperatura { atual { value unit { value } } } umidade { atual { value unit { value } } } pressaoatmos { atual { value unit { value } } }",
"    vento { velocidade_media { value unit { value } } velocidade_maxima { value unit { value } } }",
"   }",
"  }",
" }",
"}"
].join("\n");

if(query&&endpoint){
 let dataResponse,raw;
 try{
  dataResponse=await fetch(endpoint,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({query:stationQuery,operationName:"DeltavilleStations"}),redirect:"follow",signal:AbortSignal.timeout(20000)});
  raw=await dataResponse.text();
 }catch(error){console.log("DATA_NETWORK_ERROR",safe(error?.cause?.code||error?.message||error));console.log("RESULT NETWORK_UNAVAILABLE_NO_DATA");process.exit(0);}
 console.log("DATA_HTTP_STATUS",dataResponse.status,"DATA_CONTENT_TYPE",safe(dataResponse.headers.get("content-type")),"DATA_DATE",safe(dataResponse.headers.get("date")));
 if(dataResponse.status===403){console.log("RESULT STOP_403 — consulta GraphQL recusada; nenhuma estação será integrada.");process.exit(0);}
 if(dataResponse.ok){try{
  const payload=JSON.parse(raw);if(payload.errors)console.log("GRAPHQL_ERRORS",safe(JSON.stringify(payload.errors)));
  const stations=payload.data?.tags_data?.qualle_meteorologia||[];
  const normalize=s=>String(s||"").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase();
  const targets=stations.filter(st=>["DCSC-00057","DCSC-00155"].includes(st.codigo));
  console.log("STATION_COUNT",stations.length,"TARGET_STATION_MATCHES",targets.length);
  const output=targets.length?targets:stations;
  for(const st of output){
    if(!targets.length){console.log("STATION_INDEX",JSON.stringify({code:st.codigo,name:st.name,region:st.position?.regiao,basin:st.position?.bacia,lat:st.position?.latitude,lon:st.position?.longitude,timestamp:st.timestamp}));continue;}
    const d=st.data||{},rain=d.chuva?.acumulado||{};
    const metric=(obj)=>({value:obj?.value??null,unit:obj?.unit?.value??obj?.unit??null,show:obj?.show?.value??obj?.show??null,format:obj?.format?.value??obj?.format??null});
    console.log("STATION",JSON.stringify({code:st.codigo,name:st.name,show:st.show,timestamp:st.timestamp,position:st.position,riverName:d.rio?.rio_nome?.value,riverLevel:metric(d.rio?.rio_nivel),riverTrend:metric(d.rio?.rio_nivel_tendencia),rain:{h001:metric(rain.h001),h003:metric(rain.h003),h006:metric(rain.h006),h024:metric(rain.h024),h168:metric(rain.h168)},temperature:metric(d.temperatura?.atual),humidity:metric(d.umidade?.atual),pressure:metric(d.pressaoatmos?.atual),windMean:metric(d.vento?.velocidade_media),windMax:metric(d.vento?.velocidade_maxima),valid:d.rio?.homologacao?.relacao?.valido?.value??null}));
  }
 }catch{console.log("DATA_RESPONSE_NOT_JSON",safe(raw.slice(0,1500)));}}
 else console.log("DATA_RESPONSE_ERROR",safe(raw.slice(0,1000)));
}else{
 console.log("QUERY_NOT_SENT",query?"GraphQL endpoint not identified from public bundle":"Tags_data operation not found in public bundle");
}
if(/bloqueando a execu[cç][aã]o de javascript/i.test(body))console.log("PAGE_MESSAGE JavaScript necessário no HTML; a consulta só prossegue se o bundle revelar endpoint e query.");
console.log("RESULT",query&&endpoint?"QUERY_ATTEMPTED_READ_ONLY":"NO_VALIDATED_DATA_ENDPOINT");
console.log("NOTE Apenas GET para página/assets e POST GraphQL query read-only; sem Origin/Referer/User-Agent customizados; sem secrets; sem operações de escrita.");
