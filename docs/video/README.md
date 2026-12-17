# Vídeo de apresentação do SangueConecta

**Arquivos** (2min37s · 1920×1080 · 30 fps):

- [`sangueconecta-apresentacao-narrado.mp4`](sangueconecta-apresentacao-narrado.mp4): com narração (voz do ElevenLabs) e trilha sonora;
- [`sangueconecta-apresentacao.mp4`](sangueconecta-apresentacao.mp4): só com a trilha, para quem apresenta narrar ao vivo.

**Para assistir sem baixar:** <https://labdogui.github.io/Reposit-rioFMU/video/>. O GitHub não toca vídeos guardados no repositório (só oferece o download), então os dois vídeos também são publicados no GitHub Pages, numa página com player e a escolha entre as duas versões. A página é o arquivo [`assistir.html`](assistir.html); o workflow `demo-pages.yml` publica a página, os vídeos, a capa e o `poster.jpg` (quadro do vídeo que aparece antes do play) a cada mudança neles que entra no main.

Vídeo animado que apresenta o projeto: o problema, a solução, os três perfis (doador, equipe e administração), as telas reais do app, o reconhecimento dos doadores, a privacidade (LGPD), o app instalável (PWA), a arquitetura e o ODS 3.

No final, a equipe aparece como seis bonequinhos com o nome de cada um e a altura proporcional. Eles entram andando, a gota 3D da logo cai no meio deles, todos comemoram e agradecem pela colaboração, com o link do [repositório no GitHub](https://github.com/LabdoGui/Reposit-rioFMU) e um QR code. O vídeo fecha com uma "foto da equipe" em polaroide.

As telas que aparecem no vídeo são capturas da própria demonstração do SangueConecta, com os dados fictícios do seed. A trilha é original, sintetizada pelo script `tools/trilha.py` (sem músicas de terceiros).

## Roteiro e narração

Cada fala abaixo cabe no tempo da sua cena. A versão pronta para colar numa ferramenta de voz sintética (com o segundo exato de cada fala) está em [`narracao-elevenlabs.txt`](narracao-elevenlabs.txt).

A versão narrada usa a gravação `assets/narracao-elevenlabs.mp3`, feita no ElevenLabs com essas 19 falas. O script `tools/narrar.py` corta cada fala da gravação, coloca no segundo da cena e abaixa a música enquanto a voz fala. A gravação também leu os horários em voz alta; esses trechos ficam de fora. Para trocar a voz, gere uma gravação nova, ajuste a tabela `CORTES` no script e rode `python3 docs/video/tools/narrar.py`.

| Tempo | Fala |
|---|---|
| 00:02 | Doar sangue salva vidas. O SangueConecta deixa esse caminho mais simples. |
| 00:08 | Muita gente quer doar, mas desiste no caminho: falta informação, horário e um lembrete para voltar. |
| 00:14 | Em dois mil e vinte e três, só um vírgula seis por cento da população doou sangue. |
| 00:19 | O SangueConecta reúne toda a jornada em um só lugar: cadastro, pré-triagem, agendamento, lembretes, atendimento e o incentivo para voltar. |
| 00:29 | São três perfis: quem doa, a equipe de coleta e a gestão do hemocentro. |
| 00:37 | Na página inicial, qualquer pessoa vê o estoque de sangue por tipo, entende por que doar e como funciona. |
| 00:46 | Na área do doador, o próximo passo está sempre à vista. A pré-triagem tem seis etapas, e o agendamento, só quatro passos. |
| 00:56 | O doador acompanha o histórico, recebe lembretes e gera declarações em PDF, que qualquer pessoa confere pelo QR code. |
| 01:05 | Quem volta a doar ganha pontos, sobe de nível e desbloqueia conquistas. É reconhecimento, nunca dinheiro: doar é um ato voluntário. |
| 01:14 | Na área da equipe: agenda do dia, check-in, triagem e registro da doação. A decisão clínica é sempre do profissional de saúde. |
| 01:24 | Na administração, os indicadores ficam num só painel, com gráficos e filtros. |
| 01:31 | O Banco de Sangue mostra o estoque de cada tipo: adequado, em atenção ou crítico, com planilha em Excel. |
| 01:38 | E ainda: relatórios, agendamentos, unidades, campanhas, gamificação e auditoria. |
| 01:44 | A privacidade vem desde o projeto: coleta mínima, dados de saúde protegidos e tudo auditado, como pede a LGPD. |
| 01:52 | E dá para instalar o SangueConecta como aplicativo, no celular ou no computador. |
| 01:59 | Por dentro, são seis microsserviços, um gateway de entrada, banco de dados e mensageria. E a jornada completa é testada de ponta a ponta. |
| 02:10 | O projeto está alinhado ao ODS três da ONU: Saúde e Bem-Estar. |
| 02:16 | Um Trabalho de Conclusão de Semestre de Sistemas de Informação, no Centro Universitário FMU. |
| 02:25 | SangueConecta: conectando doadores a vidas que precisam de ajuda. Obrigado! |

## Como o vídeo é feito

| Arquivo | O que é |
|---|---|
| `index.html` | A animação inteira, numa linha do tempo única (Web Animations API). `window.seek(t)` posiciona todas as cenas no segundo `t` |
| `assets/telas/` | Telas reais da demonstração (JPEG) |
| `assets/icons.js` | Ícones do lucide (os mesmos do app), gerados por `tools/icons.mjs` |
| `assets/qr-*.svg` | QR codes (demonstração e exemplo de declaração) |
| `tools/trilha.py` | Sintetiza a trilha sonora (`assets/trilha.wav`, não versionado) |
| `tools/render.mjs` | Grava `index.html` quadro a quadro com o Playwright e monta o MP4 com o ffmpeg |
| `tools/capturar-telas.mjs` | Refaz as capturas de tela a partir da demonstração |

Para ver a animação no navegador, sirva a raiz do repositório (`python3 -m http.server` na raiz) e abra `/docs/video/index.html` (espaço pausa, setas avançam e voltam 5 s, `?t=42` abre parado no segundo 42).

Para gerar o MP4 de novo (precisa de `npm ci`, Playwright com Chromium, ffmpeg, Python com numpy e scipy):

```bash
python3 docs/video/tools/trilha.py      # trilha sonora → docs/video/assets/trilha.wav
node docs/video/tools/render.mjs        # vídeo → docs/video/sangueconecta-apresentacao.mp4
```

Opções do `render.mjs`: `--fps 60`, `--workers 4`, `--crf 18`, `--stills 3,40,95` (só quadros de conferência em PNG). Se o Chromium do Playwright do repositório não estiver instalado, aponte outro com `CHROMIUM_PATH=/caminho/do/chrome`.

## Demonstração tela a tela

**Arquivos** (5min06s · 1920×1080 · 30 fps):

- [`sangueconecta-demonstracao.mp4`](sangueconecta-demonstracao.mp4): com trilha sonora original (sintetizada, sem músicas de terceiros) e o som dos cliques;
- [`sangueconecta-demonstracao-sem-musica.mp4`](sangueconecta-demonstracao-sem-musica.mp4): só com os cliques, para quem apresenta narrar ao vivo.

**Para assistir sem baixar:** <https://labdogui.github.io/Reposit-rioFMU/video/#demonstracao> (a mesma página do vídeo de apresentação; `?versao=demonstracao-sem-musica` abre a versão sem música). A capa do README é [`capa-demonstracao.jpg`](capa-demonstracao.jpg) e o quadro antes do play é [`poster-demonstracao.jpg`](poster-demonstracao.jpg).

As telas são capturas da demonstração publicada, com os dados fictícios do seed, feitas pelo Playwright percorrendo a jornada completa como uma pessoa faria (a mesma jornada de 22 passos de `scripts/e2e-ui.mjs`). Cada tela ganha uma faixa no topo com o número, a área, o título e o que está sendo mostrado; as páginas longas rolam suavemente, e um cursor mostra cada clique. A conta da doadora (Ana Beatriz Lima) é fictícia e foi criada durante a gravação.

| Início | Tela | Conteúdo |
|---|---|---|
| 0:00 | — | Abertura |
| 0:06 | — | **Página pública** |
| 0:09 | 01 | Página inicial |
| 0:29 | — | **Área do doador** |
| 0:32 | 02 | Cadastro do doador |
| 0:44 | 03 | Início do doador |
| 0:55 | 04 | Pré-triagem em 6 etapas |
| 1:22 | 05 | Agendamento em 4 passos |
| 1:43 | 06 | Notificações |
| 1:47 | — | **Área da equipe** |
| 1:51 | 07 | Login com perfis |
| 1:58 | 08 | Atendimentos do dia (check-in) |
| 2:05 | 09 | Triagem e registro da doação |
| 2:26 | — | **Depois da doação** |
| 2:30 | 10 | Histórico de doações |
| 2:40 | 11 | Declarações em PDF |
| 2:49 | 12 | Verificação pública |
| 2:54 | 13 | Pontos, níveis e conquistas |
| 3:09 | 14 | Privacidade e LGPD |
| 3:16 | — | **Administração** |
| 3:19 | 15 | Dashboard |
| 3:33 | 16 | Banco de Sangue (entrada de 5 bolsas O−) |
| 3:51 | 17 | Relatórios |
| 4:01 | 18 | Agendamentos |
| 4:08 | 19 | Doadores |
| 4:14 | 20 | Profissionais |
| 4:18 | 21 | Unidades e grade de horários |
| 4:28 | 22 | Campanhas |
| 4:32 | 23 | Gamificação |
| 4:38 | 24 | Configurações |
| 4:43 | 25 | Auditoria |
| 4:50 | 26 | No celular, como aplicativo (PWA) |
| 4:56 | — | Encerramento: link da demonstração, QR code, contas, equipe e orientador |

## O passo a passo do aplicativo (3 minutos)

**Arquivos** (3min00s · 1920×1080 · 30 fps):

- [`sangueconecta-passo-a-passo.mp4`](sangueconecta-passo-a-passo.mp4): com a trilha original (sintetizada) e o som dos cliques;
- [`sangueconecta-passo-a-passo-sem-musica.mp4`](sangueconecta-passo-a-passo-sem-musica.mp4): só com os cliques.

**Para assistir sem baixar:** <https://labdogui.github.io/Reposit-rioFMU/video/#passo-a-passo> (`?versao=passo-a-passo-sem-musica` abre a versão sem música). A capa do README é [`capa-passo-a-passo.jpg`](capa-passo-a-passo.jpg) e o quadro antes do play é [`poster-passo-a-passo.jpg`](poster-passo-a-passo.jpg).

Feito para o auditório, com narração ao vivo: segue o roteiro da apresentação na mesma ordem e usa as mesmas capturas da demonstração publicada (dados fictícios). Cada trecho do roteiro ganhou um tempo proporcional às suas palavras, para o texto inteiro (462 palavras) caber em 2min55s de fala, cerca de 2,6 palavras por segundo. Os 4,5 s finais (agradecimento, QR code e equipe) ficam sem fala.

| Tempo | Trecho do roteiro |
|---|---|
| 0:00 | "Como meu colega comentou…" |
| 0:13 | "Primeiramente, temos o login do doador…" |
| 0:21 | "Após isso, temos uma pré-triagem…" (sinal amarelo e depois verde) |
| 0:47 | "No agendamento…" (local, data, hora e campanha) |
| 0:55 | "No app ele consegue ver os agendamentos…" (próximo agendamento, ranking, horas complementares) |
| 1:19 | "Um adendo importante… acessibilidade" |
| 1:23 | "Passando para a parte do login do Enfermeiro…" |
| 1:36 | "No login do colaborador…" |
| 1:43 | "Por último, temos o login do ADMINISTRATIVO…" (visão gerencial) |
| 1:52 | "Também temos a aba dos agendamentos…" (agendamentos, doadores, profissionais, unidades e bloqueio de agenda) |
| 2:09 | "Além disso, temos a área do estoque…" |
| 2:18 | "Temos a aba de campanhas…" |
| 2:25 | "Como penúltima aba… gamificação…" (aprovar horas, conquistas, regras de pontos) |
| 2:41 | "Por último, temos a parte do relatório…" |
| 2:50 | "Um último adendo… Excel" (a planilha baixada, aberta com os gráficos) |
| 2:55 | Encerramento: agradecimento, QR code da demonstração, contas e equipe |

## A parte técnica do sistema (3 minutos)

**Arquivos** (3min00s · 1920×1080 · 30 fps):

- [`sangueconecta-parte-tecnica.mp4`](sangueconecta-parte-tecnica.mp4): com a trilha original (sintetizada);
- [`sangueconecta-parte-tecnica-sem-musica.mp4`](sangueconecta-parte-tecnica-sem-musica.mp4): sem som, para narrar ao vivo.

**Para assistir sem baixar:** <https://labdogui.github.io/Reposit-rioFMU/video/#parte-tecnica> (`?versao=parte-tecnica-sem-musica` abre a versão sem música). A capa do README é [`capa-parte-tecnica.jpg`](capa-parte-tecnica.jpg) e o quadro antes do play é [`poster-parte-tecnica.jpg`](poster-parte-tecnica.jpg).

No mesmo estilo do passo a passo (cartão de abertura, um cartão colorido por parte, faixa com número e título em cada tela e encerramento com a equipe e o QR code). No lugar das telas do app entram diagramas montados em etapas e trechos do código deste repositório: `database/init/01-init.sh`, `slot-ledger.ts`, `donations.service.ts`, `processed_events` e `libs/contracts/src/roles.ts`. Uma bolinha percorre as setas para mostrar o caminho de um pedido (navegador → nginx → gateway → serviço → schema) e de um evento (outbox → publicador → RabbitMQ → engagement e notification). Não há narração em voz: o roteiro abaixo tem cerca de 400 palavras, uns 135 por minuto.

| Tempo | Tela | Fala sugerida |
|---|---|---|
| 0:00 | Abertura e Parte 1 | Agora, a parte técnica: como o SangueConecta foi construído por dentro. |
| 0:07 | 01 Visão geral da arquitetura | O sistema é dividido em microsserviços. Tudo entra pelo gateway, a única porta da API, que confere o token. Atrás dele, seis serviços em NestJS, cada um com seu schema no PostgreSQL, e o RabbitMQ levando os eventos entre eles. |
| 0:24 | 02 Tecnologias | Usamos TypeScript do front ao back: React e Vite nas telas, Node e NestJS nos serviços, Prisma no banco, Docker para subir tudo, e Jest e Playwright nos testes. |
| 0:37 | Parte 2 e 03 Um schema por serviço | No banco de dados, usamos uma instância do PostgreSQL com seis schemas. Cada serviço tem o próprio usuário e só tem permissão no seu schema. Não existe JOIN entre serviços: a ligação é só pelo id. |
| 0:54 | 04 Nenhuma vaga a mais | Um exemplo de regra garantida pelo banco: a vaga. A reserva é um UPDATE que só soma se ainda houver lugar. Se dois doadores pedem a última vaga juntos, o PostgreSQL trava a linha: um agenda, o outro recebe erro 409. |
| 1:11 | Parte 3 e 05 Padrão outbox | Entre os serviços, a comunicação é por eventos. Quando a doação é registrada, o evento é gravado na tabela outbox, na mesma transação. Um publicador envia para o RabbitMQ a cada dois segundos, e os serviços de pontos e de notificação recebem. |
| 1:29 | 06 Quando algo dá errado | E se algo der errado? Se o RabbitMQ cair, os eventos esperam na outbox. Evento repetido é ignorado. Se o processamento falhar, há quatro novas tentativas e depois a fila de erros, a DLQ. |
| 1:43 | Parte 4 e 07 Login e tokens | Na segurança, a senha é guardada só como hash Argon2id. O login gera um token JWT de quinze minutos, e a sessão é renovada por um cookie protegido. Cada serviço confere o token com a chave pública, sem consultar o banco. |
| 2:01 | 08 Dados de saúde | Dados de saúde ficam só no serviço clinical, cifrados com AES-256. O colaborador e o administrativo não veem nenhum, e o enfermeiro só vê a pré-triagem com consentimento. |
| 2:14 | 09 LGPD na prática | Pela LGPD, o doador baixa e corrige os próprios dados, escolhe os consentimentos e pode excluir a conta, o que avisa todos os serviços. Respostas vencidas são apagadas todo dia. |
| 2:27 | Parte 5 e 10 Testes e CI | Para garantir a qualidade, cada mudança passa pelo GitHub Actions: formatação, build, 58 arquivos de teste, o sistema inteiro em Docker e uma jornada de 22 passos pela API e pelo navegador. |
| 2:43 | 11 Demonstração no navegador | A demonstração roda no próprio navegador, com a API simulada e dados fictícios, e pode ser instalada como aplicativo, funcionando até sem internet. |
| 2:54 | Encerramento | Obrigado! O código está no GitHub, e a demonstração abre pelo QR code. |
