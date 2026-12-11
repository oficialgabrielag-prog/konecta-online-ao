# KONECTA — Expo / React Native

Esta branch contém a implementação móvel em React Native. A aplicação web original permanece intacta na branch `main`.

## Funcionalidades implementadas nesta branch

- Autenticação Supabase por email e palavra-passe, com sessão persistente.
- Feed de publicações publicadas, autores e criação de publicações de texto.
- Reações (gostos), leitura e publicação de comentários.
- Pesquisa de membros por nome ou nome de utilizador.
- Perfil: leitura e edição do nome de apresentação e nome de utilizador.
- Mensagens diretas: lista de conversas, abertura via RPC existente, envio de texto e atualização em tempo real pelo Supabase Realtime.
- Caixa de notificações pessoais e comunicados administrativos, com marcação de leitura sincronizada.
- Biblioteca: pesquisa/listagem de livros e leitura de capítulos publicados.
- Vídeos: lista os registos publicados da tabela `videos` e abre o endereço de media externamente.
- KONECTA AI: consulta o estado de acesso, lista o histórico e envia mensagens ao agente `core` pela Edge Function existente `konecta-ai-chat`.

## Funcionalidades ainda não concluídas

- Upload nativo de imagens e vídeos para Cloudinary / Cloudflare R2, seleção e edição de media.
- Reprodução de vídeos dentro da aplicação e feed multimédia completo.
- Notificações push nativas Android/iOS (a caixa de notificações atual lê o Supabase, mas não regista tokens push).
- Chamadas de voz/vídeo LiveKit com integração React Native e permissões nativas.
- KONECTA AI com streaming incremental fiável, anexos, imagens, gestão de agentes e histórico completo.
- Histórias, seguidores, perfis públicos completos, comunidades, pesquisa global e restantes áreas sociais.
- Criação e edição de livros/capítulos, avaliações e downloads.
- Painel administrativo, moderação, gestão de utilizadores, agentes e métricas.
- Validação integral em Android e iOS, testes automatizados e builds de produção.

## Limitações e segurança

- As mensagens nativas suportam texto; anexos e chamadas ainda não estão implementados.
- A área de vídeos abre o URL externo; ainda não reproduz o vídeo dentro da app nem permite upload.
- A integração AI utiliza apenas o agente `core`; a resposta é processada após a conclusão do pedido e não garante streaming visual incremental.
- As permissões e políticas RLS do Supabase continuam a ser a autoridade de acesso. Não foram alteradas tabelas, políticas, chaves ou serviços de produção nesta branch.
- Não incluir chaves secretas de servidor no aplicativo. As credenciais públicas Supabase usadas pelo cliente não substituem políticas RLS.
- Não considerar esta branch pronta para publicação nas lojas até concluir os itens pendentes e validar builds nativas.

## Importação no Expo Snack

A importação GitHub do Snack pode estar temporariamente indisponível. Se estiver, pode ser necessário carregar os ficheiros do projeto através de uma forma de importação suportada pelo Snack. Esta branch usa dependências Expo/React Native simples neste estágio; chamadas LiveKit e push nativo exigirão configuração de development build, não apenas Expo Go.
