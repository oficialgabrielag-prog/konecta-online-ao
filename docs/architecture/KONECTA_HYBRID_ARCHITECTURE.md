# KONECTA — Arquitetura híbrida (plano incremental)

## Objetivo

Evoluir a aplicação Android/iOS para uma arquitetura híbrida, escolhendo a tecnologia pela responsabilidade e pelo ganho mensurável. A prioridade é estabilidade, tempo de arranque, fluidez, consumo de memória/rede e manutenção. Não adicionar linguagens ou dependências apenas por diversidade.

## Estado auditado nesta branch

- Aplicação móvel: Expo + React Native, com o ponto de entrada em `index.js` e a aplicação principal em `App.js`.
- Pacote Android: `ao.konecta.app`; organização Expo: `konectasocial`; EAS project ID: `99d58205-d269-4913-82c2-30b3b3854b96`.
- O projeto está no fluxo Expo managed/prebuild: a branch não contém `android/` nem `ios/` versionados.
- Já existem módulos nativos integrados através do ecossistema Expo: `expo-video`, `expo-audio`, `expo-image-picker`, notificações e LiveKit/WebRTC.
- Os ícones móveis são desenhados com `react-native-svg` em `NativeIcon.js`; a navegação inferior está em `NativeBottomNav.js`.
- O repositório também contém uma aplicação Web React separada; esta não deve ser confundida com a aplicação móvel.

## Responsabilidades por tecnologia

| Tecnologia | Responsabilidade prevista | Critério para introdução |
| --- | --- | --- |
| TypeScript / React Native | Ecrãs, navegação, estado, acessibilidade, regras de interface e integração com serviços | Núcleo da aplicação móvel; preferir TypeScript nos novos módulos |
| Kotlin | APIs Android, serviços de ciclo de vida, notificações/chamadas, processamento ou componentes que precisem de integração Android direta | Só quando uma limitação medida do Expo/RN justificar um módulo nativo |
| Java | Interoperabilidade com SDKs Android ou bibliotecas que exponham APIs Java | Não criar uma camada Java paralela se Kotlin ou o SDK existente resolverem |
| C++ | Processamento intensivo, codecs ou algoritmos com custo elevado e comprovado | Só após profiling demonstrar gargalo que justifique JNI/NDK e custo de manutenção |
| Swift | APIs e componentes nativos específicos de iOS | Quando a implementação iOS exigir integração nativa; manter a mesma interface JS |
| React / TypeScript | Aplicação Web | Evolução independente da aplicação móvel |

## Regras de arquitetura

1. Não reescrever a aplicação inteira nem migrar ecrãs estáveis sem necessidade.
2. Não alterar contratos, tabelas, políticas RLS ou dados Supabase como parte de otimizações de interface.
3. Não duplicar lógica de negócio em Kotlin/Swift. A camada nativa deve expor APIs pequenas e tipadas à camada TypeScript.
4. Para módulos nativos locais, usar o sistema de módulos Expo e manter as implementações Android/iOS atrás da mesma API JavaScript.
5. Preferir APIs nativas já mantidas pelo Expo/React Native antes de criar código Kotlin/Java/Swift/C++ próprio.
6. Medir antes/depois: cold start, tempo de navegação, FPS/jank, memória, tamanho do APK/AAB, consumo de rede e comportamento em dispositivos Android de entrada.
7. Preservar o perfil EAS `preview`, o projeto Expo `konectasocial` e o identificador Android `ao.konecta.app`.

## Plano de execução

### Fase 1 — Base e medição
- Manter o núcleo React Native/TypeScript.
- Inventariar dependências e módulos nativos já instalados.
- Definir cenários repetíveis de arranque, navegação, feed, reprodução de vídeo, chamadas e memória.
- Evitar adicionar dependências até haver uma necessidade concreta.

### Fase 2 — Interface e interação
- Consolidar tokens visuais, iconografia SVG, tamanhos de toque e estados acessíveis.
- Reduzir renders e trabalho síncrono nos ecrãs mais utilizados.
- Usar animações com driver nativo quando suportado e respeitar `prefers-reduced-motion`/preferências de movimento aplicáveis.

### Fase 3 — Integrações nativas seletivas
- Introduzir módulos Expo locais em Kotlin para necessidades Android comprovadas.
- Implementar a mesma superfície de API em Swift quando existir necessidade iOS equivalente.
- Manter Java apenas para compatibilidade de SDKs; C++ apenas para processamento intensivo medido.

### Fase 4 — Validação
- Executar validação TypeScript/Expo e build Android `preview`.
- Inspecionar logs e artefactos do workflow.
- Testar instalação, arranque, navegação, áudio/vídeo, chamadas e permissões em dispositivo físico.
- Não declarar ganhos de desempenho sem medições comparáveis.

## Limites desta primeira etapa

Esta alteração documenta as fronteiras e os critérios técnicos sem introduzir código nativo não utilizado, dependências novas, alterações ao Supabase ou mudanças visuais em ecrãs. A próxima implementação deve começar por profiling e correções de desempenho no fluxo real; só depois se adiciona Kotlin/Swift/C++ onde exista benefício demonstrável.
