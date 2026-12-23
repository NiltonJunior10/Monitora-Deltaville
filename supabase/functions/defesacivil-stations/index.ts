import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const cors={
  "Access-Control-Allow-Origin":"*",
  "Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods":"GET, OPTIONS"
};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});
const endpoint="https://monitoramento.defesacivil.sc.gov.br/graphql";
const query=[
"query DeltavilleStations {",
" tags_data(clients: [\\"secretaria-de-defesa-civil\\"]) {",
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
].join("\\n");
const stationIds=new Set(["DCSC-00057","DCSC-00155"]);
function sourceTimestamp(value:string|null){
  if(!value)return null;
  return /(?:Z|[+-]\\d{2}:?\\d{2})$/.test(value)?value:value+"-03:00";
}
function metric(value:any){
  if(!value)return {value:null,unit:null};
  return {value:value.value??null,unit:value.unit?.value??null};
}
Deno.serve(async(req:Request)=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
  if(req.method!=="GET")return json({error:"METHOD_NOT_ALLOWED"},405);
  try{
    const response=await fetch(endpoint,{
      method:"POST",
      headers:{"content-type":"application/json"},
      body:JSON.stringify({query,operationName:"DeltavilleStations"}),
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
        code:item.codigo,name:item.name?.general||item.codigo,visible:item.show===true,
        measured_at:sourceTimestamp(item.timestamp),position:item.position||null,
        river_name:d.rio?.rio_nome?.value??null,
        river_level:metric(d.rio?.rio_nivel),river_trend:metric(d.rio?.rio_nivel_tendencia),
        rainfall:{h1:metric(rain.h001),h3:metric(rain.h003),h6:metric(rain.h006),h24:metric(rain.h024),h168:metric(rain.h168)},
        temperature:metric(d.temperatura?.atual),humidity:metric(d.umidade?.atual),pressure:metric(d.pressaoatmos?.atual),
        wind_mean:metric(d.vento?.velocidade_media),wind_max:metric(d.vento?.velocidade_maxima),
        valid:d.rio?.homologacao?.relacao?.valido?.value??null
      };
    });
    return json({source:"Defesa Civil de Santa Catarina",source_url:"https://monitoramento.defesacivil.sc.gov.br/mapa",fetched_at:new Date().toISOString(),stations});
  }catch(error){
    console.error("defesacivil-stations",error instanceof Error?error.message:String(error));
    return json({error:"DEFESA_CIVIL_UNAVAILABLE"},502);
  }
});
