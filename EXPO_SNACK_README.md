# KONECTA — Expo / React Native

A branch `expo-snack` contém a implementação móvel. A versão web na branch `main` permanece intacta.

## Implementado nesta branch

- Autenticação Supabase com sessão persistente.
- Feed de publicações aprovadas, gostos e comentários.
- Publicações com texto, seleção de fotografias/vídeos e upload para Cloudinary.
- Metadados de media em `posts` e `post_media`; publicações enviadas para revisão e fila de moderação.
- Reprodução de vídeos dentro da aplicação com Expo Video.
- Pesquisa de membros, seguir/deixar de seguir.
- Perfil editável, incluindo upload de fotografia para Cloudinary.
- Mensagens diretas de texto e anexos de imagem/vídeo enviados para Cloudinary, com Supabase Realtime.
- Caixa de notificações pessoais e comunicados administrativos.
- Biblioteca de livros e leitura de capítulos.
- Feed de vídeos consultado através de `posts.video_url`.
- KONECTA AI pela Edge Function `konecta-ai-chat`, agente `core`, histórico e estado de acesso.
- Comunidades: descoberta, criação, adesão e saída.
- Histórias com fotografia, legenda, visualização, registo de visualizações e expiração após 24 horas.

## Ainda por concluir

- Controlos multimédia avançados, playlists e reprodução em segundo plano.
- Notificações push nativas Android/iOS e registo/gestão dos tokens dos dispositivos.
- Chamadas de voz/vídeo LiveKit com permissões e development build.
- Eventos, projetos, organizações, pesquisa global e restantes áreas sociais.
- Mensagens com áudio, documentos, localização e chamadas; os anexos atuais limitam-se a imagens e vídeos.
- KONECTA AI com streaming visual, anexos, imagens e gestão completa dos agentes.
- Biblioteca: publicação/edição de livros, downloads e avaliações.
- Perfis públicos completos, definições, bloqueios, denúncias e privacidade.
- Painel administrativo, moderação completa e ferramentas de gestão.
- Testes automatizados, validação real Android/iOS e builds de distribuição.

## Segurança e limites

- O projeto usa Expo SDK 58, React 19.3 e React Native 0.88.
- Os uploads usam os presets unsigned existentes no projeto web: `konecta_imagens` e `konecta_videos`. Nenhuma chave secreta de servidor foi adicionada à aplicação.
- A branch não altera tabelas, políticas RLS, chaves ou serviços de produção.
- Publicações nativas são criadas em estado `review` e encaminhadas para `content_moderation_queue`. A aprovação é necessária para a visibilidade pública.
- A aplicação ainda não reproduz integralmente o fluxo de moderação/finalização da versão web. A fila e o estado de revisão são salvaguardas parciais, não equivalência completa.
- Esta branch não está pronta para publicação nas lojas enquanto os itens pendentes não forem concluídos e validados.

## Expo Snack e builds

A importação GitHub pode estar temporariamente desativada no Snack. O projeto inclui `expo-image-picker` e `expo-video`. Chamadas LiveKit e push nativo exigem development build; Expo Go não substitui essa configuração.
