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
- `App.js` agora consome `createNativeStyles(COLORS)` e mantém a mesma paleta e os mesmos nomes de estilos.

## Próximas fronteiras de extração

1. Utilitários puros e componentes de texto/imagem.
2. Hooks e contextos de autenticação/estado.
3. Telas por domínio, preservando a lógica e os serviços existentes.
4. Orquestrador de navegação mais fino em `App.js`.
