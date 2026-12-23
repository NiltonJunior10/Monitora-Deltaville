## v10.9.0 — estações da Defesa Civil e cache PWA

- Integração preparada para as estações oficiais de Biguaçu e Antônio Carlos por meio da operação `Tags_data` validada no workflow read-only.
- Valores sem unidade explícita são exibidos como unidade não informada; horários são normalizados para o fuso de Santa Catarina.
- Nova Edge Function autenticada `defesacivil-stations`, ainda não publicada.
- Cache PWA atualizado para `monitora-deltaville-release-10-10`.
- PR #5 permanece aberto; ajustes desktop aplicáveis foram reaplicados seletivamente.

## v10.8.0 — confirmações comunitárias e prévia isolada

- Confirmações de ocorrências ativas por outros moradores, uma vez por pessoa, com RLS, RPC e rollback que preserva registros.
- Prévia estática em modo demonstração, com dados fictícios e sem conexão externa.
- Workflow read-only para inspecionar a resposta pública do mapa da Defesa Civil sem secrets ou cabeçalhos customizados.
- Ajustes desktop reaplicados seletivamente a partir do PR #5.

## v10.7.0 — 2026-12-23 (em revisão; não publicado)

- Clima e Rio Biguaçu fixos no topo; agenda logo abaixo; widgets restantes personalizáveis.
- Removido o script inline que reorganizava o DOM; dashboard-customizer mantém apenas os widgets opcionais.
- Navegação mobile simplificada para cinco ações.
- Preferências locais de acessibilidade: modo simples, texto maior e alto contraste.
- Moradores podem confirmar se ocorrência própria continua ativa ou já foi resolvida.
- Denúncias e solicitações de exclusão com filas administrativas protegidas por RLS; solicitação de exclusão não remove dados automaticamente.
- Modo offline mantém cópias locais identificadas como não atuais; envios continuam bloqueados sem conexão.
- Fonte e horário de atualização dos relatos aparecem no painel de fontes.
- Cache PWA atualizado; chamadas `/api/` não são servidas por cache stale do Service Worker.
- PIN de login permanece mascarado, sem botão de exibição extra; atalhos 199 e 193 permanecem visíveis.
- Migrações de segurança, denúncias e privacidade preparadas com reversão sem apagar registros.
- Integração GraphQL das estações da Defesa Civil ficou pendente: o servidor não conseguiu resolver DNS do domínio para validar status, campos, unidades e horários. Nenhum dado de estação foi inventado.
- Contato de recuperação permanece como `[CONTATO DA ADMINISTRAÇÃO A INFORMAR]`.

## v10.2.0 — 2026-12-23

- Eventos climáticos e ocorrências ativas movidos para o topo da tela inicial.
- Painel do Rio Biguaçu promovido para a área prioritária da tela inicial.
- Ação de registrar ocorrência centralizada no botão principal da navegação; removidos atalhos duplicados.
- Leituras antigas ou sem conexão validada não são mais apresentadas como nível atual; histórico continua disponível.
- Links diretos para a estação EPAGRI/CIRAM e para a Rede Integrada da Defesa Civil.

## v7.1.0 — 2026-12-22

- Reformulação visual transversal com nova camada de design responsiva, hierarquia tipográfica, superfícies consistentes, estados de foco e tema claro/escuro.
- Nova agenda comunitária com categorias para feiras, música, cultura, esporte, comunidade e outros eventos.
- Administração de eventos com publicação, rascunho, cancelamento e reativação.
- Segurança de eventos por RLS, leitura apenas por moradores autenticados e escrita exclusiva de administradores.
- Eventos sincronizados em tempo real, destacados na página inicial e compartilháveis pelo menu nativo do aparelho.
- Correção do perfil para impedir alteração isolada de condomínio/unidade sem atualizar a credencial de acesso.
- Validação de identificadores de unidade no servidor, com suporte a códigos alfanuméricos e limite de 40 caracteres.
- Link direto à página oficial da estação Biguaçu–CASAN e à rede estadual da Defesa Civil; ingestão automática segue suspensa até validação técnica do endpoint.
- Invalidação do cache do PWA para disponibilizar os novos recursos.

# v7.0.57 — Limpeza do CSS do rodapé (bottom-nav)

- Remove regras duplicadas/mortas de `.bottom-nav`, `.nav-icon` e `.report-icon` que existiam simultaneamente em `styles.css`, `stability.css`, `apple-ui.css`, `v6.css` e `v8.css`, cada uma competindo com `!important`.
- `v6.css` e `v8.css` continuam sendo a fonte real do visual do rodapé (tamanho, cor, blur e ícones); os outros arquivos só mantêm o que ainda não era sobrescrito por eles.
- Nenhuma mudança visual: a limpeza foi validada renderizando o rodapé antes/depois num navegador headless e comparando todos os estilos computados (claro/escuro, mobile/desktop) — resultado idêntico.
- Reduz o peso de CSS carregado e elimina a principal fonte de conflito que causava o desalinhamento de ícones relatado.
- Note: o changelog estava parado na v6.9.0 mesmo com o projeto já na v7.0.56 (com `v8.css`/`v8-ux.js` em produção); as mudanças entre essas versões não foram documentadas aqui e não foram reconstruídas nesta entrada.

# v6.9.0 — Home web no padrão iOS 27

- Reorganiza a home desktop em uma hierarquia mais clara: hero, indicadores, ação principal, mapa, ocorrências, rio e painéis de apoio.
- Adiciona um hero ilustrado inspirado nos arcos de entrada do Deltaville, transformando os arcos em elemento visual da identidade do Monitora.
- Substitui a lateral escura por navegação flutuante em glassmorphism, coerente com a linguagem visual do app mobile.
- Aplica superfícies translúcidas, blur, bordas suaves, cantos amplos e sombras leves nos cards da versão web.
- Redesenha cabeçalho, clima, KPIs, botão de ocorrência, mapa, feed e monitoramento do rio para manter o mesmo sistema visual.
- Mantém as mudanças restritas ao desktop, sem alterar a distribuição aprovada do mobile.
- Atualiza o cache do PWA para os novos estilos.

# v6.8.0 — Ícones unificados e previsão ampliada

- Redesenha todos os ícones de ocorrências em um único sistema visual vetorial, com traços finos, cantos arredondados e leitura consistente.
- Alagamento de rua passa a usar carro visto de frente com linhas discretas de água, evitando o efeito de “onda/tsunami”.
- Rio subindo, lago cheio e transbordamento usam linhas horizontais como linguagem padrão de água.
- Transbordamento de rio usa régua de nível + linhas de água + seta ascendente, seguindo a referência enviada.
- O card “Condições atuais” passa a mostrar ícone dinâmico da condição do tempo, temperatura e chuva prevista em milímetros para as próximas 6 horas.
- A previsão expandida passa a consultar também códigos meteorológicos, vento e rajadas para sinalizar possibilidade de granizo e vendaval nas próximas 6 horas.
- Mantém chuva atual, probabilidade de chuva, sensação térmica, umidade, vento atual e máxima/mínima do dia.
- Atualiza o cache do PWA para a nova interface.

# v6.7.0 — Retorno do mapa estável e clima detalhado

- Restaura o mapa estático local que funcionava antes da migração para mapas externos/mestre: `mapa-deltaville-clean.webp` + `mapa-entorno-fade.webp`.
- Volta ao sistema de coordenadas original 1601×982, preservando seleção de pontos, trechos, avenidas, lagos, rio e ocorrências.
- O card “Condições atuais” volta a destacar a quantidade prevista de chuva, em milímetros, para as próximas 6 horas.
- O card do clima agora é clicável e abre temperatura atual, sensação térmica, chuva atual, probabilidade de chuva, umidade, vento e mínima/máxima do dia.
- Troca o ícone de alagamento por 🌊 e diferencia transbordamento de rio com 🌊↑.
- Atualiza o cache do PWA para carregar imediatamente os novos arquivos e o mapa restaurado.

# v6.6.0 — Mapa mestre estático local

- Remove Google Maps, OpenFreeMap, MapLibre e a dependência de tiles externos.
- Volta o Leaflet para `L.CRS.Simple`.
- Adiciona `public/assets/mapa-deltaville-master.svg`, construído a partir dos masterplans fornecidos do Deltaville atual e Deltaville Marine.
- Usa a foto aérea como referência complementar de orientação e relação entre as áreas.
- Mantém o mapa-base como um asset local e determinístico, adequado para cache/offline do PWA.
- Preserva ocorrências antigas através de transformação entre o sistema legado 1601×982 e a área correspondente do novo mapa mestre.
- Mantém long press, marcação de pontos, seleção de trechos, filtros e ocorrências em camadas independentes sobre a arte.
- Remove o proxy de tiles do Cloudflare Worker.
- A união visual Deltaville/Marine é uma composição vetorial baseada nos documentos fornecidos e pode ser refinada sem trocar a arquitetura do mapa.

# v6.5.0 — Mapa real gratuito

- Remove a dependência do Google Maps e qualquer necessidade de API key/faturamento.
- Usa MapLibre GL JS com OpenFreeMap, baseado em dados OpenStreetMap.
- Estilo base Positron para manter o visual claro e compatível com o padrão iOS 27.
- Mantém Leaflet como camada de interação e monitoramento sobre o mapa vetorial.
- Preserva filtros, ocorrências, lagos, rio e seleção de trechos.
- Mantém a área inicial cobrindo Deltaville e expansão para o Deltaville Marine.
- Remove configuração e documentação da chave Google Maps.
- Adiciona MapLibre aos recursos estáticos do PWA.

# v6.4.0 — Google Maps

- Troca a camada-base do mapa para Google Maps JavaScript API.
- Mantém Leaflet apenas como camada de monitoramento para ocorrências, lagos, rio e seleção de trechos.
- Carrega a chave do Google Maps em runtime pelo Cloudflare Worker, sem gravar a chave no repositório.
- Adiciona suporte opcional a Google Map ID.
- Mantém o long press + arraste e as geometrias existentes sobre a base Google.
- Reserva espaço no mobile para o logo e a atribuição do Google não ficarem escondidos pela barra inferior.
- Exibe uma mensagem clara quando a chave Google Maps ainda não estiver configurada.
- Impede o Service Worker de armazenar em cache a configuração da chave.

# v6.3.2 — Proxy same-origin para o mapa real

- Corrige o carregamento de tiles que continuava falhando no Safari/iPhone dentro do workers.dev.
- Adiciona worker.js para servir /map-tiles/{z}/{x}/{y}.png pelo próprio domínio do Monitora.
- O Worker busca CARTO Voyager no servidor e devolve a imagem como same-origin para o navegador.
- Ativa o Worker antes dos assets estáticos via run_worker_first e mantém os arquivos do app pelo binding ASSETS.
- Troca o mapa visual para CARTO Voyager, mais próximo de um mapa de navegação convencional.
- Remove o carregamento direto de tiles externos pelo iPhone.
- Mantém cache de tiles no edge do Cloudflare e no service worker.
- Esconde marcadores normais de lagos no filtro Todos para reduzir poluição até a recalibração geográfica final.

# v6.3.1 — Correção dos tiles do mapa real

- Corrige o mapa branco observado no iPhone.
- Troca a camada principal por CARTO Light baseada em dados OpenStreetMap.
- Adiciona fallback automático para tiles diretos do OpenStreetMap se a camada principal falhar.
- Remove cross-origin forçado que podia impedir imagens de tiles em alguns contextos mobile/PWA.
- Força visibilidade normal do tile pane para neutralizar estilos legados.
- Adiciona cache stale-while-revalidate para tiles CARTO/OSM.
- Oculta os antigos polígonos decorativos de avenidas, lagos e rio sobre o mapa real.
- Reduz etiquetas permanentes de lagos no filtro “Todos”; nomes aparecem no filtro Lagos ou quando há ocorrência.
- Mantém geometria invisível de snap e seleção enquanto as vias reais são recalibradas.

# v6.3.0 — Mapa geográfico real

- Substitui o mapa estático do loteamento por OpenStreetMap real usando Leaflet.
- A visualização inicial cobre o Deltaville atual e a área do Deltaville Marine ao norte.
- Preserva ocorrências e pontos existentes através de uma transformação de compatibilidade entre as coordenadas do mapa antigo e latitude/longitude.
- Pontos novos passam a ser posicionados sobre coordenadas geográficas reais, mantendo os campos legados para compatibilidade com o banco atual.
- Ajusta cálculos de distância e snap de vias para metros.
- Mantém long press + arraste, seleção de trechos, filtros, lagos, rio e ocorrências sobre o mapa real.
- Mantém a geometria antiga praticamente invisível; o destaque aparece somente em monitoramento/seleção.
- Adiciona atribuição obrigatória do OpenStreetMap e reposiciona a atribuição no mobile.

# v6.2.2 — Circuito contínuo e seleção vetorial

- Mantém a direção real do arraste em vias fechadas, sem trocar de lado ao cruzar o ponto de fechamento.
- A Av. Deltaville passa a aceitar seleção contínua ao redor de todo o circuito oval.
- Persiste a extensão/direção do trecho selecionado para reabrir e editar corretamente.
- Ajuste das alças mantém a continuidade do circuito.
- Simplifica o destaque selecionado para uma rota azul contínua, mais próxima do comportamento do Google Maps.
- Afasta o painel “Trecho marcado” do FAB e da navegação inferior.
- Mantém as geometrias de reconhecimento praticamente invisíveis.

# v6.2.1 — Vias conectadas e seleção estilo Maps

- Corrige o painel “Trecho marcado” para ficar acima da navegação inferior.
- Remove o botão redundante “Marcar ponto” do mapa mobile; long press passa a ser o gesto principal.
- Deixa a geometria de reconhecimento das vias quase invisível para preservar o desenho original do mapa.
- Mantém azul forte somente no trecho selecionado.
- Conecta os nós das avenidas nos cruzamentos conhecidos.
- Modela a Av. Deltaville como circuito fechado/oval ao redor do canteiro central.
- Adiciona suporte a seleção que atravessa o ponto de fechamento do circuito usando o arco mais curto.
- Persiste a informação de trecho circular nas ocorrências para reabrir e editar corretamente.
- Move cartões de detalhe do mapa para uma zona segura acima da barra inferior.

# v6.2.0 — Mapa redesenhado e seleção por arraste

- Mantém a nova Home mobile no padrão Apple/iOS 27 aprovado.
- Remove o título “Mapa do Deltaville” do topo no mobile; permanecem somente Voltar e os filtros.
- Transforma Centralizar e Legenda em controles flutuantes compactos.
- Torna o mapa realmente full-screen atrás das superfícies de vidro.
- Reduz a espessura visual dos overlays das avenidas para preservar os nomes e detalhes do mapa-base.
- Refina os traçados internos das avenidas com mais pontos de snap.
- Aumenta apenas a área invisível de toque das vias, facilitando seleção sem engrossar o desenho.
- Implementa long press + arraste sobre avenida: o app identifica a via, trava a seleção nela e delimita o trecho conforme o dedo se move.
- Ao soltar, o trecho fica salvo no mapa e pode ser ajustado pelas duas alças.
- Long press fora de uma avenida continua marcando ponto exato.
- Durante o arraste, o pan/zoom é temporariamente suspenso para evitar conflito de gestos.
- Atualiza instruções do mapa para explicar o novo gesto.

# v6.1.0 — Redistribuição mobile iOS 27

- Reorganiza a Home mobile seguindo a distribuição aprovada, mantendo o visual Apple/iOS 27 já adotado.
- Remove a foto/hero do bairro: a Home passa direto do contexto local para os dados úteis.
- Cria grade 2x2 com Condições atuais, Nível do Rio Biguaçu, Relatos nas últimas 24h e Ocorrências ativas.
- Mantém o monitor completo do Rio Biguaçu recolhido por padrão e acessível ao tocar no card do rio.
- Adiciona lista compacta de ocorrências recentes e CTA comunitário “A sua voz faz a diferença”.
- Header mobile passa a ter logo/nome, sino e avatar do morador.
- Bottom navigation volta ao fluxo Painel, Mapa, Registrar, Alertas e Perfil.
- Tela de Alertas ganha abas Comunidade e Fontes de monitoramento.
- Dados compactos são alimentados pelas fontes reais já existentes de clima, rio, ocorrências e conexão.
- Mantém glassmorphism, SF Pro, dark mode, blur e feedbacks da linguagem iOS 27.
- Inclui weather.js na verificação sintática do projeto.

# v6.0.6 — Nome da marca no mobile

- Exibe “Monitora Deltaville” ao lado da logo no cabeçalho mobile.
- Mantém o header compacto de 52–54 pt.
- Usa cores adaptativas para modo claro e escuro.
- Preserva o sino de alertas à direita sem aumentar a altura da barra.

# v6.0.5 — Cabeçalho mobile compacto

- Reduz o cabeçalho mobile para aproximadamente 52–54 pt.
- Diminui logo e sino mantendo área de toque confortável.
- Remove o excesso de espaço vazio entre a barra superior e o card de clima.
- Reduz o padding superior do conteúdo no iPhone.

# v6.0.4 — Previsão do tempo mobile

- Corrige a sobreposição mostrada no iPhone entre “Próx. 6h”, chuva e resumo da previsão.
- Separa estruturalmente a linha principal e o resumo meteorológico.
- Mantém ícone, temperatura e chuva em uma única linha estável.
- Move a frase detalhada da previsão para uma segunda linha própria.
- Ajusta larguras para telas de até 390 px sem colisão de conteúdo.

# v6.0.3 — Gráfico do Rio Biguaçu

- Redesenha o gráfico como área suavizada em vez de linha quebrada simples.
- Adiciona interação real por mouse, toque/arraste e teclado.
- Corrige posicionamento do tooltip, que antes podia ficar invisível ou fora do gráfico.
- Adiciona inspector com nível, horário e variação em relação à medição anterior.
- Mantém a última medição visível quando o usuário não está interagindo.
- Corrige corte de rótulos nas bordas e melhora eixos de nível/horário.
- Melhora contraste do gráfico no modo escuro.
- Mantém os filtros de 1h, 3h, 6h, 12h, 24h e 7d.
- Corrige o erro de sintaxe introduzido na ação direta de apagar ocorrência.
- Inclui river.js na verificação de sintaxe do projeto.

# v6.0.2 — Leitura, clima e exclusão

- Reforça contraste do modo escuro em textos herdados das versões anteriores.
- Corrige cores de títulos, textos secundários, formulários, cards e estados semânticos no tema escuro.
- Consolida o layout do widget de previsão do tempo para impedir sobreposição entre temperatura, chuva e resumo.
- Ajusta a previsão no mobile para quebrar o resumo em linha própria quando necessário.
- Restaura ações claras de Editar e Apagar nas ocorrências do próprio morador.
- Mantém a ação Apagar visível durante a edição no fluxo por etapas.
- Exclusão continua protegida por confirmação e limitada às ocorrências do próprio usuário.

# v6.0.1 — Correção de inicialização

- Corrige um ciclo de observação do DOM introduzido na v6 que podia bloquear o navegador durante o carregamento inicial.
- Restringe a observação dinâmica somente ao contador de alertas.
- Torna os aprimoramentos opcionais da v6 isolados: falha em um recurso visual não interrompe o app principal.
- Invalida completamente o cache v6.0.0 para impedir que navegadores continuem executando o JavaScript problemático.

# v6.0.0 — iOS 27 Futurista

- Redesenho completo da interface com foco mobile-first e aparência nativa Apple.
- Nova linguagem visual em glassmorphism, superfícies translúcidas, blur adaptativo e modo escuro refinado.
- Home reorganizada como Control Center: situação do bairro, clima, Rio Biguaçu, mapa e ocorrências com prioridade visual clara.
- Navegação mobile flutuante em frosted glass, com FAB central para registrar ocorrência.
- Acesso aos alertas movido para o topo; navegação principal passa a priorizar Início, Mapa, Relatórios e Perfil.
- Mapa passa a ser a camada predominante, com painel de detalhe em formato Bottom Sheet e gesto de swipe-down.
- Fluxo de nova ocorrência transformado em 4 etapas progressivas: tipo, local, gravidade e detalhes.
- Tipos mais comuns ficam em destaque; opções avançadas continuam disponíveis sem sobrecarregar a tela inicial do formulário.
- Login e PIN recebem apresentação mais próxima da tela de bloqueio do iPhone, com visualização por pontos e teclado numérico nativo do aparelho.
- Loading tradicional substituído visualmente por Skeleton Loader com shimmer.
- Pull-to-refresh e feedback tátil progressivo adicionados quando suportados pelo navegador.
- Large Titles passam a reduzir de tamanho durante o scroll.
- Desktop reorganizado como painel contextual, preservando mapa, rio, clima, ocorrências, relatórios e fontes de monitoramento.
- Toda a lógica existente de Supabase, autenticação, clima, Rio Biguaçu, mapa, ocorrências, fotos, realtime, push e PWA foi preservada.

# v5.2.1 — Correção do resumo desktop

- Corrige sobreposição entre “Relatos da comunidade” e “Fontes de monitoramento”.
- Divide o card de monitoramento em duas áreas internas no desktop.
- Remove alturas rígidas que cortavam conteúdo.
- Aumenta a altura das linhas de “Ocorrências recentes” e ajusta tipografia/ellipsis.
- Adapta o bloco para larguras menores de desktop sem sobreposição.

# v5.2.0 — Front-end Apple

- Reorganiza a home com hierarquia visual mais limpa no desktop e no mobile.
- Consolida tipografia com a pilha nativa Apple/SF Pro quando disponível.
- Adota superfícies neutras, cards mais leves, espaçamento consistente e azul de ação inspirado no iOS.
- Refina sidebar desktop, cabeçalho, clima, KPIs, mapa, ocorrências, módulo do Rio Biguaçu e navegação inferior.
- Preserva toda a lógica atual de autenticação, clima, rio, relatos, mapa e notificações.
- Adiciona uma camada visual final isolada em `public/apple-ui.css` para reduzir conflitos com estilos históricos.
- Atualiza cache da PWA para evitar a interface antiga após o deploy.

# v5.1.0 — Estabilização

## v5.1.2 — Interface Apple

- Adota tipografia de sistema no padrão Apple, usando SF Pro quando disponível e fallbacks nativos.
- Remove a dependência de fontes externas para manter carregamento mais rápido e consistente.
- Ajusta pesos, espaçamento e controles para uma hierarquia mais próxima do iOS.

## v5.1.1 — Tipografia

- Aumenta textos auxiliares, rótulos, cards, formulários e navegação.
- Unifica Inter para leitura e Poppins para títulos, com melhor entrelinha e contraste em tema escuro.

- Login com erro genérico, limite de tentativas atômico por unidade e IP e bloqueio progressivo. Cadastro valida PINs fracos.
- Chave privada VAPID permanece no Vault; o cliente obtém a chave pública atual e reconhece inscrições antigas.
- Sincronização do Rio Biguaçu protegida por segredo, logs válidos e UPSERT de correções posteriores da Epagri.
- Situação da comunidade separada da saúde das fontes. Rio, clima, relatos e notificações exibem estados próprios.
- Últimos dados são preservados durante falhas de rede; carregamentos independentes não apagam dados válidos.
- Ocorrências expiradas são filtradas no banco, Realtime agrupa atualizações e a variação do rio exige uma referência temporal tolerante.
- Zoom, contraste, foco de teclado, tema escuro e formulários mobile revisados.
- Núcleo testável e módulos incrementais para autenticação, rio, clima e push; cache da PWA versionado.

Validação: 10 testes locais passaram, incluindo login genérico, rate limit, sincronização protegida, UPSERT/correção, falhas independentes e estados offline. A interface foi conferida em desktop 1440×1000 e mobile 390×844 com tema escuro. Nenhum dado de produção foi criado ou apagado.

As bibliotecas externas permanecem em URLs versionadas porque o ambiente recusou o download para vendorização; a CSP limita origens e o service worker pré-carrega as versões fixadas.

## v8.0.0 — 2026-12-22

- Reorganização visual do painel inicial com hierarquia de situação, leitura rápida e cartões responsivos.
- Nova camada de experiência com estados de conexão, transições acessíveis e suporte a preferência por movimento reduzido.
- Painel de fonte oficial do Rio Biguaçu com atualização do backend e links diretos EPAGRI/CIRAM e Defesa Civil.
- Identificação explícita de medições antigas/ausentes; não apresenta leitura histórica como atual.
- Função de sincronização atualizada com cabeçalhos de requisição AJAX do portal EPAGRI/CIRAM; ingestão permanece desabilitada até validação de resposta válida.


## v10.0.0 — 2026-12-22

- Reformulação visual completa da experiência: central cívica de monitoramento, identidade azul profundo e ciano, hierarquia de risco e cartões padronizados.
- Reorganização de navegação desktop/mobile, painéis de clima e rio, mapa, relatórios, eventos, perfil e administração.
- Ajustes de responsividade para telas pequenas, médias e desktop.
- Melhorias de foco visível, `aria-current`, atalho para pular ao conteúdo e respeito a `prefers-reduced-motion`.
- Atualização do cache PWA e inclusão de testes de regressão v10.
- Preservação dos IDs e fluxos de negócio existentes para reduzir riscos de regressão.

## v10.1.0 — 2026-12-22

- Home reorganizada para priorizar prevenção de alagamentos: clima, Rio Biguaçu e relatos ativos em primeiro plano.
- Ações rápidas para abrir o mapa, informar uma situação e consultar alertas.
- Removidos painéis de situação e atalhos duplicados da página inicial.
- Situação renomeada para deixar explícito que representa os relatos comunitários, não uma garantia de segurança hidrológica.
- Aviso contextual no painel do Rio Biguaçu quando não há medição oficial válida.


## v10.3.0 — 2026-12-23

- Eventos climáticos movidos para o início do painel, logo após a identificação da região.
- Monitoramento do Rio Biguaçu mantido em seguida, antes do painel de situação comunitária.
- Agenda social reposicionada para não ocupar o topo da área de prevenção.
- Botão Registrar ocorrência centralizado na navegação inferior mobile, com os demais atalhos distribuídos simetricamente.
- Cache do PWA renovado para forçar a atualização da estrutura da página inicial.

## v10.4.0 — 2026-12-23

- Painel inicial personalizável por morador, com modo de edição.
- Widgets podem ser adicionados, removidos e reorganizados; arrastar no desktop e controles de posição acessíveis em telas touch.
- Preferências salvas individualmente no Supabase e protegidas por RLS.
- Widgets: Eventos climáticos, Rio Biguaçu, Situação da comunidade, Previsão do tempo, Ocorrências recentes, Mapa e Agenda.
- Opção para restaurar a organização padrão e atualização do cache PWA.
