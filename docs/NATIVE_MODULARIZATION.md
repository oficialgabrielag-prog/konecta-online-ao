# Organização do aplicativo nativo KONECTA

## Estado desta etapa

O aplicativo já possui módulos independentes para navegação, vídeos, chamadas, componentes, temas e telas auxiliares. Esta refatoração inicia a retirada de responsabilidades do `App.js` sem reescrever a lógica funcional.

## Regra de migração

- Extrair um domínio por vez e manter as mesmas props, eventos e contratos.
- Não alterar consultas Supabase, armazenamento Cloudinary/Cloudflare, autenticação, regras de publicação ou chamadas durante extrações visuais.
- Manter dados reais; nenhum mock ou conteúdo fictício deve substituir fontes atuais.
- Validar imports, lint/typecheck e build Android após cada etapa.
- Preservar o ponto de entrada Expo e as rotas existentes.

## Módulos existentes

- `src/features/videos`: experiência/lista de vídeos.
- `src/features/calls`: componentes de chamadas.
- `src/navigation`: deep links e navegação.
- `src/components`: componentes reutilizáveis.
- `src/theme`: tokens e estilos.

## Extração realizada

- Os estilos nativos que estavam no fim de `App.js` foram movidos para `src/theme/nativeStyles.js`.
- Os wrappers de tipografia (`Text`, `TextInput` e `fontFamilyFor`) foram movidos para `src/components/native/NativeTypography.js`.
- O otimizador de imagens Cloudinary e o wrapper `Image` foram movidos para `src/components/native/NativeImage.js`.
- `App.js` importa agora esses módulos e mantém os mesmos nomes usados pelos ecrãs.

## Próximas fronteiras de extração

1. Hooks e contextos de autenticação/estado.
2. Telas por domínio, preservando a lógica e os serviços existentes.
3. Serviços e integrações por domínio, sem alterar contratos.
4. Orquestrador de navegação mais fino em `App.js`.


### Componentes de feed extraídos

- `src/components/native/NativeFeedComponents.js`: selo de verificação, recomendações de livros (continua a consultar `author_books`), skeleton, animação de entrada de publicações, controlo de música e animações de interação em vídeos.
- Os componentes recebem tema, ícones, imagem e callbacks por props para preservar a identidade visual e as integrações já existentes.


## Ecrãs nativos separados

Os seguintes ecrãs foram retirados de `AppContent` e passaram a ser componentes próprios. Os estados, os dados, as consultas e as ações continuam a ser fornecidos pelo orquestrador através de props:

- `src/features/feed/NativeFeedScreen.js`
- `src/features/explore/NativeExploreScreen.js`
- `src/features/messages/NativeMessagesScreen.js`
- `src/features/profile/NativeProfileScreen.js`
- `src/features/videos/NativeVideosScreen.js`
- `src/features/videos/NativeVideoPlayerActive.js`

A separação é estrutural: esta etapa não reescreve os serviços nem altera o modelo de dados. O ecrã de mensagens mantém também o modal de visualização de imagens associado às mensagens.

O ponto de entrada `App.js` ainda coordena estado partilhado, autenticação, notificações e navegação entre os restantes domínios. As próximas etapas devem reduzir esse orquestrador gradualmente, extraindo hooks e serviços com fronteiras explícitas.

## Validação pendente

O workflow `.github/workflows/native-modularization-check.yml` inclui os novos módulos no parse de JSX e na verificação de imports locais. Até ao último estado consultado, o GitHub não devolveu uma execução desse workflow para estes commits; portanto, ainda não há confirmação de testes automáticos nem de build Android/EAS.


## Serviço de histórico de chamadas

- `src/features/calls/nativeCallHistoryService.js` centraliza a consulta das chamadas, participantes e perfis públicos dos interlocutores.
- O serviço recebe o cliente Supabase e o ID do utilizador por parâmetros, devolve os registos enriquecidos e propaga erros.
- `AppContent` mantém o controlo do estado de carregamento, alertas e apresentação dos dados. O contrato da consulta e as tabelas existentes foram preservados.


## Serviço de carregamento de vídeos

- `src/features/videos/nativeVideosService.js` centraliza a consulta paginada de vídeos publicados, publicações associadas, seguidores, perfis, faixas musicais e métricas de reações/comentários.
- O serviço recebe o cliente Supabase, o ID do utilizador e o offset; devolve vídeos enriquecidos, IDs seguidos, métricas e metadados de paginação.
- `AppContent` mantém os setters, referências de paginação, alertas e estados de carregamento. As tabelas e colunas existentes foram mantidas.


## Serviço de dados do feed

- `src/features/feed/nativeFeedService.js` centraliza a consulta paginada às publicações, imagens, vídeos associados, faixas musicais, contagem de comentários, reações e perfis.
- O serviço mantém as tabelas e colunas existentes e recebe o cliente Supabase, o ID do utilizador e os parâmetros de paginação.
- A integração já existente com o feed público da MEDLINK continua activa apenas no carregamento inicial; a junção e ordenação dos resultados são feitas pelo serviço.
- `App.js` continua responsável pelo cache em AsyncStorage, estados React, alertas e apresentação. Nenhuma fonte de dados fictícia foi introduzida.
- O novo módulo foi incluído na validação automática de sintaxe e imports.


## Serviço de autenticação e registo nativo

- `src/features/auth/nativeAuthService.js` centraliza as chamadas de início de sessão e criação de conta via Supabase Auth.
- O serviço mantém a verificação de unicidade do nome de utilizador na tabela `profiles` e os metadados actuais de registo, incluindo nome, username, província, município, idioma, data de nascimento e país.
- O `App.js` continua responsável pela validação do formulário, alertas, indicador de carregamento, progresso dos passos e actualização da sessão React.
- Não foram alteradas as tabelas, políticas de acesso, configuração de autenticação ou os metadados enviados.
- O módulo foi incluído na validação automática de sintaxe e imports.


## Serviço de dados das mensagens

- `src/features/messages/nativeMessagesService.js` centraliza consultas de conversas, pré-visualização da última mensagem, contagem de mensagens por ler, leitura de mensagens, actualização de leitura e abertura/criação de conversas directas.
- Mantém as tabelas e RPC existentes: `conversation_members`, `conversations`, `messages`, `profiles`, `user_blocks` e `start_direct_conversation`.
- Mantém a lógica de privacidade, expiração das mensagens, estado de leitura e pré-visualização de áudio/anexos/stickers.
- O `App.js` continua responsável pelos estados de interface, alertas e navegação.
- O módulo está incluído na validação automática de sintaxe e imports.


## Configuração OTA Android

- O workflow `.github/workflows/ota-android-preview.yml` valida a conta Expo activa `konectss-team`, o projecto KONECTA `527f5bc9-aed7-473d-8901-a28cf73f8cd7`, o identificador Android `ao.konecta.app` e o canal `preview`.
- Foi removida a referência obsoleta à antiga conta/projecto Expo, que fazia a etapa de compatibilidade falhar antes da publicação.
- O workflow confirma que `EXPO_TOKEN` está presente antes de executar a publicação OTA.


## Refatoração da raiz da aplicação — 25/12/2026

- O entrypoint Expo (`index.js`) carrega agora `src/app/NativeApp.js` directamente; deixou de carregar `./App` em runtime.
- `App.js` foi reduzido a um re-export de compatibilidade e não contém estado, navegação, serviços ou lógica de ecrãs.
- A composição principal está em `src/app/NativeApp.js` e `src/app/NativeAppContent.js`.
- Os estados React foram agrupados em hooks de domínio em `src/app/state/` (core, autenticação, feed/comentários, exploração, publicação, administração/notificações, perfil, mensagens, chamadas, música, livros, vídeos, KONECTA AI, comunidades, histórias, eventos, projectos e organizações).
- Os serviços existentes de autenticação, feed, mensagens, chamadas e vídeos continuam a ser utilizados; consultas e estruturas de dados reais foram preservadas.
- Esta etapa separa o entrypoint e o estado por domínio. Alguns handlers de negócio que coordenam vários domínios ainda estão em `NativeAppContent.js` e devem continuar a ser extraídos por feature sem alterar contratos.


- Componentes de apresentação internos (links, vídeos inline, previews de mensagem, identidade da marca, acções e ticker) passaram para `src/components/native/NativeAppPrimitives.js`.


## Controladores de funcionalidades sociais — 25/12/2026

- Os controladores de eventos, projectos, organizações e comunidades foram movidos para `src/features/*/native*Controller.js`.
- Cada controlador recebe o cliente Supabase, `Alert` e o estado/setters do respectivo domínio; mantém as tabelas e formas de escrita já usadas pela aplicação.
- `NativeAppContent.js` passou a ligar os controladores por dependência explícita e deixou de definir estes 12 handlers de dados.

- A camada de perfil foi extraída para `src/features/profile/nativeProfileController.js`, incluindo carregamento do perfil próprio/público, estatísticas, seguir utilizadores, alteração de avatar e gravação do perfil.

- Pesquisa/exploração, conversas/mensagens, histórico de chamadas e biblioteca de livros passaram a ter controladores próprios em `src/features/*/native*Controller.js`.
- Os controladores recebem estado e setters reais; mensagens continuam a usar `nativeMessagesService`, chamadas `nativeCallHistoryService` e tabelas existentes.

- Música, vídeos e histórias passaram para controladores independentes em `src/features/music`, `src/features/videos` e `src/features/stories`, mantendo os serviços existentes e os registos Supabase reais.

- Administração/moderação, KONECTA AI, autenticação/registo, notificações push e internas, interacções de feed/comentários, publicação/uploads e partilha por mensagem passaram para controladores próprios em `src/features/*`.

- Carregamento/paginação/cache do feed, comportamento de scroll da página inicial, integração de abertura da MEDLINK e partilha interna foram separados em controladores dedicados. `NativeAppContent` mantém a composição das telas e dos efeitos de ciclo de vida.
