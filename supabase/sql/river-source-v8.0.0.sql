-- Monitora Deltaville v8.0.0 — registro do endpoint oficial do Rio Biguaçu
-- A ingestão permanece desabilitada enquanto o endpoint responder HTTP 403.
update public.river_sources
set endpoint_url = 'https://ciram.epagri.sc.gov.br/graficos/getDataCasan_2284.php',
    response_format = 'json',
    ingestion_enabled = false,
    notes = 'Endpoint AJAX da estação Biguaçu–CASAN identificado no gráfico oficial. A função de sincronização usa esta configuração e reproduz cabeçalhos de navegação/AJAX. As chamadas server-side retornaram HTTP 403; ingestão permanece desabilitada até uma execução validar JSON, unidade, horário e série. A página oficial segue como fonte atual para o morador; nunca estimar leituras.',
    updated_at = now()
where slug = 'epagri-ciram-rio-biguacu';
