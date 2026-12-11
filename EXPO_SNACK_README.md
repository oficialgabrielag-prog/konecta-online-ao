# KONECTA — Expo Snack

Esta branch prepara a versão React Native da KONECTA para importação no Expo Snack. O site Vite/React original permanece intacto na branch `main`.

## Importar no Snack

1. Abra https://snack.expo.dev.
2. Escolha a opção de importar um projeto do GitHub.
3. Use o repositório `oficialgabrielag-prog/konecta-online-ao` e a branch `expo-snack`.

## Incluído nesta primeira etapa

- Autenticação Supabase por email e palavra-passe, com sessão persistente.
- Feed de publicações publicadas e nomes dos autores.
- Criação de publicações de texto.
- Navegação nativa inicial: Início, Explorar, Criar, Mensagens e Perfil.

## Ainda requer adaptação nativa

Upload e publicação nativa de imagens e vídeos, reprodução de vídeo integrada, notificações push do sistema, chamadas LiveKit, histórias, seguidores, notificações push nativas, chamadas LiveKit, edição completa de perfil e ferramentas administrativas. A integração KONECTA AI usa o agente `core` e não implementa anexos, streaming incremental garantido ou gestão completa de agentes. A área de vídeos atual lista vídeos publicados e abre o endereço de media externamente; não inclui upload nem reprodução integrada. As mensagens nativas nesta fase suportam texto e atualização em tempo real, sem anexos. O feed nativo ainda não reproduz media e não inclui todas as opções de publicação e moderação da versão web. Estas funções não devem ser consideradas concluídas nesta versão. A caixa de notificações implementada nesta branch lê os registos existentes no Supabase; não ativa, por si só, notificações push do Android/iOS. Nenhuma chave secreta de servidor é incluída no aplicativo.
