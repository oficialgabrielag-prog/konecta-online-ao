# KONECTA Native App

Esta branch é um espaço dedicado à aplicação Android/iOS. A aplicação web de produção na branch `main` não é alterada.

## Implementação móvel nesta fase

- Autenticação Supabase com sessão persistente.
- Feed, publicações, uploads, moderação, vídeos, perfis, seguidores, mensagens, notificações, stories, comunidades, livros e KONECTA AI.
- Chamadas nativas de voz/vídeo através do LiveKit React Native SDK.
- Chamadas recebidas detetadas por Supabase Realtime e polling de segurança.
- Tokens LiveKit emitidos exclusivamente pela Edge Function `konecta-calls`; nenhuma chave API LiveKit é enviada ao cliente.
- O limite diário de chamadas continua a ser aplicado no servidor; a função de quota existente isenta administradores.
- Registo de push Expo já existe, mas depende de EAS project ID e credenciais FCM/APNs.
- Chamadas exigem development/production build; Expo Go e Snack não incluem o módulo WebRTC nativo.

## Bloqueios antes da publicação nas lojas

1. Associar esta aplicação ao projeto Expo/EAS correto e inserir o respetivo project ID real.
2. Configurar credenciais FCM/APNs e validar push em dispositivos físicos.
3. Implementar integração CallKit/serviço de chamadas Android para chamadas recebidas com a aplicação em segundo plano/encerrada.
4. Concluir paridade com a aplicação web: eventos, projetos, organizações, pesquisa, privacidade, perfis completos, painel administrativo, publicação de livros e estúdio de vídeo.
5. Gerar builds Android/iOS e executar testes de regressão em dispositivos físicos.

## Perfis EAS

- `development`: APK interno para development client.
- `preview`: APK Android interno.
- `production`: Android AAB e build iOS para distribuição.


Validation: npm lockfile is generated and retained by the branch CI workflow.

CI validation is serialized per branch so the npm lockfile update cannot race with concurrent runs.

Android CI now compiles a debug APK after successful Expo validation; the APK is published as a short-lived workflow artifact for device testing.

The Android CI now uses the runner's preinstalled SDK and installs only the required platform/build-tools packages.

Android compilation now uses setup-android v4 with the required SDK, NDK and CMake packages.

Navigation audit: the bottom-bar `Stories` entry maps to the `Histórias` screen state, matching the stories loader and screen renderer.


## Evolução de experiência nativa — 14/12/2026

- Corrigida a duplicação de áudio nos Stories: a reprodução fica sob controlo do único player do visualizador.
- O áudio de vídeos é interrompido ao sair da respetiva página.
- Chat KONECTA AI simplificado para um único assistente, com histórico acessível e aviso de quota após iniciar a conversa.
- Explorar passa a apresentar publicações e vídeos em cartões verticais maiores, com pesquisa recolhível durante a deslocação.
- Respostas e Chat AI usam gestão de teclado; Android passa a redimensionar a janela quando o teclado abre.
- Notificações incluem filtros de lidas/não lidas e atalho para ativação push.
- Adicionada migração SQL aditiva para permitir ao administrador retirar uma publicação de Destaque sem eliminar a publicação. Esta migração ainda precisa de ser aplicada no Supabase antes de o botão funcionar em produção.

A compilação e os testes Android desta evolução são executados pelo workflow de validação nativa.

- Feed de fotografias: a primeira faixa do primeiro post com música inicia automaticamente; ao mudar o post visível, a reprodução anterior é interrompida e o player segue o item ativo.
- Chat de mensagens também usa KeyboardAvoidingView, além de Respostas e KONECTA AI.
