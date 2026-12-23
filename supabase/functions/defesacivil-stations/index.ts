import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const cors={
  "Access-Control-Allow-Origin":"*",
  "Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods":"GET, OPTIONS"
};
const json=(body:unknown,status=200,cacheSeconds=0)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json","Cache-Control":cacheSeconds>0?`private, max-age=${cacheSeconds}`:"no-store"}});
const pageUrl="https://monitoramento.defesacivil.sc.gov.br/mapa";
const graphqlUrl="https://monitoramento.defesacivil.sc.gov.br/graphql";
const stationIds=new Set(["DCSC-00057","DCSC-00155"]);
const CACHE_TTL_MS=10*60*1000;
let cachedPayload:unknown=null;
let cachedAt=0;

function extractOperation(source:string,name:string){
  const start=source.indexOf("query "+name);
  if(start<0)return null;
  const open=source.indexOf("{",start);
  if(open<0)return null;
  let depth=0,inString=false,escape=false;
  for(let i=open;i<source.length;i++){
    const ch=source[i];
    if(inString){
      if(escape)escape=false;
      else if(ch==="\\\\")escape=true;
      else if(ch==='"')inString=false;
      continue;
    }
    if(ch==='"'){inString=true;continue;}
    if(ch==="{")depth++;
    else if(ch==="}"&&--depth===0)return source.slice(start,i+1);
  }
  return null;
}
async function officialQuery(){
  const page=await fetch(pageUrl,{redirect:"follow",signal:AbortSignal.timeout(15000)});
  if(page.status===403)return {status:403,query:null};
  if(!page.ok)return {status:502,query:null};
  const html=await page.text();
  const scripts=[...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)]
    .map(match=>new URL(match[1],page.url))
    .filter(url=>url.origin===new URL(pageUrl).origin)
    .slice(0,30);
  for(const url of scripts){
    const response=await fetch(url,{redirect:"follow",signal:AbortSignal.timeout(15000)});
    if(response.status===403)return {status:403,query:null};
    if(!response.ok)continue;
    const source=await response.text();
    const query=extractOperation(source,"Tags_data");
    if(query)return {status:200,query};
  }
  return {status:502,query:null};
}
function sourceTimestamp(value:string|null){
  if(!value)return null;
  return /(?:Z|[+-]\d{2}:?\d{2})$/.test(value)?value:value+"-03:00";
}
function metric(value:any){
  if(!value)return {value:null,unit:null};
  return {value:value.value??null,unit:value.unit?.value??null};
}
Deno.serve(async(req:Request)=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
  if(req.method!=="GET")return json({error:"METHOD_NOT_ALLOWED"},405);
  try{
    if(cachedPayload&&Date.now()-cachedAt<CACHE_TTL_MS)return json(cachedPayload,200,600);
    const official=await officialQuery();
    if(official.status===403)return json({error:"DEFESA_CIVIL_FORBIDDEN",source_status:403},403);
    if(!official.query)return json({error:"DEFESA_CIVIL_QUERY_UNAVAILABLE"},502);
    const response=await fetch(graphqlUrl,{
      method:"POST",
      headers:{"content-type":"application/json"},
      body:JSON.stringify({query:official.query,operationName:"Tags_data"}),
      signal:AbortSignal.timeout(15000)
    });
    if(response.status===403)return json({error:"DEFESA_CIVIL_FORBIDDEN",source_status:403},403);
    if(!response.ok)return json({error:"DEFESA_CIVIL_UPSTREAM_ERROR",source_status:response.status},502);
    const payload=await response.json();
    if(payload?.errors?.length)return json({error:"DEFESA_CIVIL_GRAPHQL_ERROR",details:payload.errors.map((e:any)=>String(e.message||"GraphQL error").slice(0,180))},502);
    const records=payload?.data?.tags_data?.qualle_meteorologia||[];
    const stations=records.filter((item:any)=>stationIds.has(item.codigo)).map((item:any)=>{
      const d=item.data||{},rain=d.chuva?.acumulado||{};
      return {
        code:item.codigo,
        name:item.codigo==="DCSC-00057"?"Biguaçu":item.name?.general||item.codigo,
        source_name:item.name?.general||null,
        visible:item.show===true,
        measured_at:sourceTimestamp(item.timestamp),
        position:item.position||null,
        river_name:d.rio?.rio_nome?.value??null,
        river_level:metric(d.rio?.rio_nivel),
        river_trend:metric(d.rio?.rio_nivel_tendencia),
        rainfall:{h1:metric(rain.h001),h3:metric(rain.h003),h6:metric(rain.h006),h24:metric(rain.h024),h48:metric(rain.h048),h168:metric(rain.h168)},
        temperature:metric(d.temperatura?.atual),
        humidity:metric(d.umidade?.atual),
        pressure:metric(d.pressaoatmos?.atual),
        wind_mean:metric(d.vento?.velocidade_media),
        wind_max:metric(d.vento?.velocidade_maxima),
        valid:d.rio?.homologacao?.relacao?.valido?.value??null
      };
    });
    const payload={source:"Defesa Civil de Santa Catarina",source_url:pageUrl,fetched_at:new Date().toISOString(),stations};
    cachedPayload=payload;cachedAt=Date.now();
    return json(payload,200,600);
  }catch(error){
    console.error("defesacivil-stations",error instanceof Error?error.message:String(error));
    return json({error:"DEFESA_CIVIL_UNAVAILABLE"},502);
  }
});
