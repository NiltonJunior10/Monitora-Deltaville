-- Fonte oficial específica do Rio Biguaçu — automação suspensa até validação do endpoint
update public.river_sources
set source_name = 'EPAGRI/CIRAM — Estação Biguaçu CASAN',
    page_url = 'https://ciram.epagri.sc.gov.br/index.php/serv-casan-bigua/',
    endpoint_url = null,
    response_format = null,
    ingestion_enabled = false,
    notes = 'Página oficial específica da estação Biguaçu–CASAN. A página apresenta o Rio Biguaçu, mas não foi possível validar um endpoint público estável para ingestão automática. Manter ingestão suspensa até confirmar formato, frequência, unidade, horário e disponibilidade da série. Não substituir leituras ausentes por estimativas. Consultar também a Rede Integrada de Monitoramento da Defesa Civil de SC.',
    updated_at = now()
where slug = 'epagri-ciram-rio-biguacu';
