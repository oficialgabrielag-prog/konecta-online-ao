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
