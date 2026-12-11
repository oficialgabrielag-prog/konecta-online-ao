# KONECTA — Expo / React Native

A branch `expo-snack` contém a implementação móvel. A versão web na branch `main` permanece intacta.

## Implementado nesta branch

- Autenticação Supabase com sessão persistente.
- Feed de publicações aprovadas, gostos e comentários.
- Publicações com texto, seleção de fotografias/vídeos e upload para Cloudinary.
- Imagens registadas em `post_media`; vídeos registados na tabela `videos`; publicações começam em revisão.
- A fila de moderação é criada pelos triggers existentes do Supabase; a app não tenta escrever diretamente na tabela administrativa.
- Reprodução de vídeos dentro da aplicação com Expo Video.
- Pesquisa de membros, seguir/deixar de seguir.
- Perfil editável, incluindo upload de fotografia para Cloudinary.
- Mensagens diretas de texto e anexos de imagem/vídeo enviados para Cloudinary, com Supabase Realtime.
- Caixa de notificações pessoais e comunicados administrativos.
- Biblioteca de livros e leitura de capítulos.
- KONECTA AI pela Edge Function `konecta-ai-chat`, agente `core`, histórico e estado de acesso.
- Comunidades: descoberta, criação, adesão e saída.
- Histórias com fotografia, legenda, visualização, registo de visualizações e expiração após 24 horas.
- Área administrativa protegida por RBAC, com caixa de moderação e ações de aprovação/rejeição através das RPCs existentes.
- Registo de tokens push Expo em `push_devices`, quando o projeto EAS estiver associado.
- Função `send-push` preparada para enviar tanto Web Push como tokens Expo de Android/iOS.

## Ainda por concluir

- Associar o projeto a EAS e configurar credenciais FCM/APNs para ativar e testar push em builds nativas.
- Chamadas de voz/vídeo LiveKit com permissões, tokens seguros e development build.
- Eventos, projetos, organizações, pesquisa global e restantes áreas sociais.
- Mensagens com áudio, documentos, localização e chamadas; os anexos atuais limitam-se a imagens e vídeos.
- KONECTA AI com streaming visual, anexos, imagens e gestão completa dos agentes.
- Biblioteca: publicação/edição de livros, downloads e avaliações.
- Perfis públicos completos, definições, bloqueios, denúncias e privacidade.
- Painel administrativo completo, métricas, gestão de utilizadores/agentes e restantes ferramentas de gestão.
- Controlos multimédia avançados, playlists e reprodução em segundo plano.
- Testes automatizados, validação real Android/iOS e builds de distribuição.

## Segurança e limites

- O projeto usa Expo SDK 58, React 19.3 e React Native 0.88.
- Os uploads usam os presets unsigned existentes no projeto web: `konecta_imagens` e `konecta_videos`. Nenhuma chave secreta de servidor foi adicionada à aplicação.
- A branch não altera tabelas, políticas RLS, chaves ou serviços de produção.
- Publicações nativas são criadas em estado `review`; os triggers existentes encaminham-nas para a fila de moderação.
- A decisão administrativa existente atualiza também os registos de vídeo associados ao post.
- O código da função `send-push` foi atualizado apenas nesta branch. Ainda não foi implantado no Supabase de produção.
- Esta branch não está pronta para publicação nas lojas enquanto os itens pendentes não forem concluídos e validados.

## Expo Snack e builds

A importação GitHub pode estar temporariamente desativada no Snack. O projeto inclui `expo-image-picker`, `expo-video`, `expo-notifications` e `expo-constants`. Notificações remotas Android/iOS requerem development/production build e credenciais nativas; Expo Go não substitui essa configuração.
