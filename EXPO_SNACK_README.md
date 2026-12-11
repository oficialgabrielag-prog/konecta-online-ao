# KONECTA — Expo / React Native

A branch `expo-snack` contém a implementação móvel; a versão web em `main` permanece intacta.

## Implementado nesta branch

- Autenticação Supabase e sessão persistente.
- Feed de publicações aprovadas, gostos e comentários.
- Criação de publicações com texto e seleção de imagens/vídeos da galeria.
- Upload de imagens e vídeos para Cloudinary usando os presets existentes `konecta_imagens` e `konecta_videos`.
- Metadados de media em `posts` e `post_media`; submissões ficam em revisão e são encaminhadas à fila de moderação.
- Pesquisa de membros, seguir/deixar de seguir e perfil básico editável.
- Mensagens diretas de texto e sincronização em tempo real.
- Caixa de notificações e comunicados administrativos.
- Biblioteca de livros e leitura de capítulos.
- Vídeos publicados consultados a partir de `posts.video_url`.
- KONECTA AI via Edge Function `konecta-ai-chat`, agente `core`, histórico e estado de acesso.
- Comunidades: descoberta, criação, adesão e saída.

## Ainda por concluir

- Reprodução de vídeo integrada e controlos multimédia completos.
- Notificações push nativas Android/iOS e gestão de tokens do dispositivo.
- Chamadas de voz/vídeo LiveKit com permissões e build nativo.
- Histórias, eventos, projetos, organizações, pesquisa global e restante feed social.
- Mensagens com imagens, áudio, documentos e chamadas.
- KONECTA AI com streaming visual, anexos e gestão de agentes.
- Biblioteca: publicação/edição de livros, downloads e avaliações.
- Perfis públicos completos, definições, bloqueios, denúncias e privacidade.
- Painel administrativo, moderação completa e ferramentas de gestão.
- Testes automatizados, validação real Android/iOS e builds de distribuição.

## Segurança e limites

- Uploads são enviados diretamente para Cloudinary através dos presets unsigned já definidos no projeto web. Não foi introduzida qualquer chave secreta no aplicativo.
- A app não altera o esquema, as políticas RLS nem os serviços de produção.
- Publicações móveis com media são criadas em estado `review` e registadas na fila `content_moderation_queue`; a visibilidade pública depende da aprovação.
- A publicação nativa ainda não reproduz todo o fluxo de moderação e finalização da aplicação web; a fila e o estado de revisão são uma proteção mínima, não uma equivalência funcional completa.
- Esta branch não está pronta para publicação nas lojas enquanto os itens acima não forem concluídos e validados.

## Expo Snack

A importação GitHub pode estar temporariamente desativada no Snack. A dependência `expo-image-picker` é necessária para selecionar imagens e vídeos. Funcionalidades LiveKit e push nativo exigem development build; Expo Go/Snack não substitui essa configuração.
