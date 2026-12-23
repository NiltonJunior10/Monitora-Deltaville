# Monitora Deltaville — v7.1.0

Plataforma comunitária responsiva para segurança, monitoramento ambiental, ocorrências, alertas e agenda de eventos do bairro, com interface mobile e desktop, tema claro/escuro e arquitetura baseada em Supabase.

## Estrutura

```
README.md
package.json
wrangler.jsonc
public/
```

Cloudflare Workers: `npx wrangler deploy` com assets em `./public`.

As alterações desta versão estão descritas em [CHANGELOG.md](CHANGELOG.md). O backend usa as funções em `supabase/functions` e a migração aditiva em `supabase/sql/stabilization-v5.1.0.sql`.



## Mapa estático local

O Monitora usa **Leaflet + CRS.Simple** com os arquivos locais:

- `public/assets/mapa-deltaville-clean.webp`
- `public/assets/mapa-entorno-fade.webp`

O mapa usa o sistema original 1601×982, mantendo compatibilidade direta com `map_x/map_y`, seleção de trechos, pontos e ocorrências.

- Sem Google Maps.
- Sem API key.
- Sem cartão/faturamento.
- Sem tiles externos.
- Funciona como asset local do PWA e pode ser armazenado em cache.
- Avenidas, lagos, rio e ocorrências continuam como camadas interativas sobre a arte.


## Camada de vias — v7.0.56

`public/road-network.js` contém 97 traçados em pixels da imagem **1601 × 982** usada pelo aplicativo. As pistas das avenidas são separadas; as vias internas de Brisas, Costa do Sol, Blue, Acqua, Garden e Sunset permitem selecionar pontos. Os nomes das vias internas indicam o condomínio, sem atribuir nomes oficiais não verificados. O filtro “Vias” mostra a malha; “Alertas” mantém somente as camadas de ocorrências.

A seleção de trechos continua nas avenidas cadastradas. As ruas internas e a via perimetral usam o registro existente de ponto exato e `custom_location`, sem criar IDs de locais no banco. Coordenadas normalizadas e dados já salvos permanecem compatíveis. Os traçados antigos são mantidos exclusivamente para interpretar os `routeKey` e as proporções dos trechos legados; corrigi-los automaticamente deslocaria relatos antigos. Novas seleções usam chaves versionadas de pista.

Os vértices foram traçados sobre a arte local e revisados visualmente. **Não constituem levantamento topográfico, georreferenciamento ou garantia de cobertura/precisão de 100%.** A imagem comercial da Ábaco e a captura de satélite têm enquadramentos e proporções diferentes. Não inserir latitude/longitude no CRS.Simple nem apresentar coordenadas em pixels como GeoJSON geográfico.

Para precisão geográfica, obter a planta CAD/GIS ou ortofoto georreferenciada e vetorializar as vias, validar em campo e publicar uma camada GeoJSON WGS84. Leaflet suporta essa camada, mas migrar os relatos atuais exige pontos de controle, avaliação de erro e uma transformação explícita. OSM pode ajudar como base inicial, sujeito a cobertura e validação das ruas internas.

Validação: `node --test tests/*.test.cjs` e `npm run check`. Os testes da malha cobrem pistas separadas, exclusão de canteiros/lago/lazer, compatibilidade de trechos antigos e cache offline. O teste de release passa a comparar a interface com package.json, eliminando a expectativa obsoleta fixa em 5.1.2.


## Google Weather — fonte principal

A previsão meteorológica do app usa o **Google Weather API** como fonte principal, mantendo o **Open-Meteo como fallback automático**.

A chave do Google nunca fica no JavaScript público. O Cloudflare Worker expõe somente `/api/weather` e lê a chave pela variável secreta:

```bash
npx wrangler secret put GOOGLE_WEATHER_API_KEY
```

No Google Cloud, habilite a **Weather API** e restrinja a chave para essa API. O Worker mantém caches separados para reduzir chamadas:

- condições atuais: 15 minutos;
- previsão horária: 30 minutos;
- máxima/mínima diária: 6 horas.

Em um único cache ativo, isso corresponde a aproximadamente **4.440 chamadas Google/mês** em funcionamento contínuo, abaixo da franquia mensal de 10.000 eventos da SKU Weather Usage. Como cache de edge não é um contador global, configure também uma cota de uso conservadora no Google Cloud para impedir gastos inesperados.

Se a chave não estiver configurada ou o Google estiver temporariamente indisponível, o frontend usa Open-Meteo automaticamente, sem interromper o card de previsão.


## Agenda comunitária — v7.1.0

A agenda do bairro permite à administração publicar eventos de feiras, música, cultura, esporte e atividades comunitárias. Moradores autenticados consultam eventos publicados, filtram por categoria, compartilham a programação e recebem atualização em tempo real. O banco usa RLS: leitura restrita a moradores autenticados e publicação/moderação exclusiva de administradores. A tabela `community_events` integra a publicação `supabase_realtime`.


## Monitoramento do Rio Biguaçu

A estação Biguaçu–CASAN possui página oficial própria da EPAGRI/CIRAM. O aplicativo direciona o morador a essa página e à Rede Integrada da Defesa Civil. A ingestão automática permanece desligada até que um endpoint público estável, a frequência de atualização, a unidade e os horários das leituras sejam tecnicamente confirmados. O aplicativo não preenche lacunas com estimativas nem apresenta leituras antigas como atuais.


## Experiência v8.0.0 — dezembro de 2026

A camada `public/v9-experience.css` reorganiza visualmente o painel com hierarquia de risco, cartões de leitura rápida, superfícies consistentes, responsividade e estados de foco/redução de movimento. `public/v9-experience.js` acrescenta um painel de acesso direto à estação Biguaçu–CASAN e à Rede Integrada da Defesa Civil, botão de nova consulta ao backend e indicação explícita quando a leitura integrada está ausente ou desatualizada. A tela não trata o dado antigo do banco como leitura atual.

A função `river-biguacu-sync` foi atualizada para reproduzir cabeçalhos AJAX da página oficial, incluindo `Origin`, `Referer` e `X-Requested-With`, e implantada no Supabase. A ingestão continua desabilitada até que uma execução produza medições válidas; o endpoint vinha respondendo HTTP 403 às chamadas server-side. A visualização da EPAGRI/CIRAM permanece como fonte externa oficial.


## v10.0.0 — Central de monitoramento comunitário

A versão 10 introduz um sistema visual completo, com identidade de central cívica de monitoramento: navegação desktop em azul profundo, painel de situação com estados de risco, cartões de leitura rápida, mapa em espaço de trabalho, formulários e cartões padronizados, acessibilidade e responsividade. A camada visual preserva os IDs e fluxos existentes para manter compatibilidade com autenticação, Supabase, Leaflet, ocorrências, clima, notificações e agenda. Os arquivos principais são `public/v10-command-center.css` e `public/v10-command-center.js`.


### v10.1.0 — foco em prevenção
A tela inicial prioriza os três sinais úteis para o morador: previsão de chuva, situação do Rio Biguaçu e relatos ativos. Inclui atalhos diretos para mapa, novo relato e alertas; elimina painéis duplicados e identifica explicitamente quando não há medição hidrológica oficial válida.


### v10.2.0 — prioridade climática e leitura hidrológica segura
A tela inicial passa a exibir ocorrências climáticas e o painel do Rio Biguaçu antes dos demais indicadores. O registro de ocorrência fica centralizado no botão principal da navegação. Leituras hidrológicas antigas ou sem conexão validada deixam de aparecer como nível atual; o histórico permanece disponível com indicação de que não representa uma leitura em tempo real.


## Release 10.7 — melhorias consolidadas em revisão

Esta revisão está na branch `security-stage-1-hardening` e no PR #22. Não foi feito merge nem deploy. As migrações SQL estão versionadas para análise e **não foram executadas no Supabase de produção**.

- Clima e Rio Biguaçu ficam em uma área fixa do painel; a agenda aparece logo abaixo. Os outros widgets continuam personalizáveis. A reorganização inline antiga foi removida.
- Barra mobile com cinco ações: Início, Mapa, Registrar, Alertas e Perfil. A agenda continua acessível pela Home.
- Acessibilidade: modo simples, texto maior e alto contraste, com preferências locais no aparelho.
- Ocorrências próprias podem ser confirmadas como “Ainda acontecendo” ou “Já resolveu”. Moradores podem denunciar um relato; a administração tem uma fila de moderação.
- Solicitações de exclusão de conta entram em fila administrativa. A solicitação **não apaga a conta nem os dados automaticamente**; a remoção exige verificação e procedimento separado.
- O modo offline mantém a última cópia local identificada como salva/desatualizada. Envio de relatos, denúncias e pedidos de exclusão exige conexão; nada é apresentado como enviado sem resposta do servidor.
- Fotos anexadas a ocorrências continuam visíveis a moradores autenticados. O perfil informa esse compartilhamento; restrição adicional exige decisão de produto e mudança de RLS.
- A consolidação de CSS/JS é incremental: os novos controles foram separados em `accessibility.css` e `accessibility.js`; arquivos legados ainda precisam ser migrados por partes. O script inline que movia os painéis foi removido.

### Estações da Defesa Civil de SC — bloqueio de validação

A consulta GraphQL `Tags_data` do mapa oficial não pôde ser validada pelo servidor durante esta revisão: o ambiente não resolveu o DNS de `monitoramento.defesacivil.sc.gov.br`, então não houve status HTTP, esquema, campos, unidades ou horários para inspecionar. A integração não foi implementada com campos presumidos e nenhum cabeçalho de navegador foi falsificado. Até nova validação, o app deve direcionar o morador ao [mapa oficial da Defesa Civil de SC](https://monitoramento.defesacivil.sc.gov.br/mapa). A integração antiga da EPAGRI/CIRAM que simulava cabeçalhos de navegador não deve ser reutilizada para este endpoint.

### Contato de recuperação

Substituir `[CONTATO DA ADMINISTRAÇÃO A INFORMAR]` pelo canal oficial (telefone/WhatsApp/e-mail) antes de publicar.

### Migrações e reversão

- `supabase/sql/security-hardening-v10.4.1.sql` restringe grants diretos excessivos, sem revogar `service_role`.
- `supabase/sql/security-hardening-v10.4.1.rollback.sql` restaura os grants anteriores de `anon` e `authenticated` sem apagar dados; use somente se a revisão decidir reverter essa restrição.
- `supabase/sql/privacy-and-reporting-v10.5.0.sql` cria as filas de denúncias e solicitações de exclusão com RLS.
- `supabase/sql/privacy-and-reporting-v10.5.0.rollback.sql` revoga os grants e remove as policies novas, mas preserva tabelas e registros. Não use `DROP TABLE` como rollback.

A aplicação das migrações requer revisão manual do schema. Nenhuma migração foi aplicada nesta revisão.

### Testes automatizados

O CI da branch executa `pnpm run check` e `pnpm test` em cada atualização do PR. Registre o resultado do commit mais recente no PR antes da publicação.

### Teste manual no celular

1. Abra o endereço publicado e atualize/feche/reabra o PWA para receber a nova versão do cache.
2. Entre e confira a barra com cinco ações; a Home deve mostrar clima e rio fixos, com agenda logo abaixo.
3. Em Perfil, alterne Modo simples, Texto maior e Alto contraste; feche e reabra o app e confirme que as preferências permanecem neste aparelho.
4. Abra um relato seu e teste “Ainda acontecendo” e “Já resolveu”. Em um relato de outro morador, teste “Denunciar”.
5. Em Perfil, envie uma solicitação de exclusão de teste somente em homologação; confirme que aparece na fila administrativa e que a conta continua ativa.
6. Com o app carregado, ative modo avião. A cópia salva deve ser identificada como offline/desatualizada; tentar enviar relato/denúncia/pedido deve informar que é necessário reconectar.
7. Confirme que o mapa mostra aviso quando Leaflet não carrega e que 199/193 abrem os discadores.
8. A versão desta branch ainda não está publicada; execute os testes apenas em homologação até o merge/deploy autorizado.


## v10.8 — confirmações comunitárias e prévia isolada

- Outros moradores autenticados podem confirmar que uma ocorrência ativa continua acontecendo; a confirmação é única por morador/ocorrência e não permite encerrar o relato.
- O encerramento permanece exclusivo do autor ou da administração.
- A migração `supabase/sql/community-confirmations-v10.8.0.sql` cria tabela, RLS e RPCs; a reversão desativa o recurso e preserva a tabela e as confirmações registradas.
- A prévia `demo/index.html` usa exclusivamente dados fictícios, interações em memória e nenhum SDK, chamada de rede ou conexão com Supabase.
- O workflow `Defesa Civil read-only probe` consulta o mapa público por GET, sem cabeçalhos customizados, secrets ou permissões de escrita. A consulta de dados das estações só será implementada após validar contrato, unidades e timestamps.
- Ajustes de layout desktop aplicáveis do PR #5 foram reaplicados seletivamente em `public/v8.css`; o PR #5 continua independente e aberto.


## v10.9 — estações da Defesa Civil

- A função `defesacivil-stations` consulta a operação oficial `Tags_data` e filtra as estações `DCSC-00057` (Biguaçu) e `DCSC-00155` (Antônio Carlos).
- A interface preserva valores, unidades e horários da fonte. Quando a API não informa a unidade, a tela declara isso explicitamente; não converte nem presume metros ou milímetros.
- A função exige JWT (`verify_jwt = true`) e ainda não foi publicada no Supabase.
- O workflow de consulta é somente leitura, sem secrets, sem cabeçalhos de navegador personalizados e sem deploy.
- A prévia `demo/index.html` é independente, com dados fictícios e sem conexão externa.
