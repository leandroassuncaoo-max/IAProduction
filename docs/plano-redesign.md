# Plano de reestruturação de design · site Takeia

Dezembro de 2026. Base: versão atual em `feat/secao-ferramentas` (commit 78755ec), visual escuro e cinematográfico, que fica.

## 1. Diagnóstico da versão atual

- **Interação é enfeite, não demonstração.** Brilho, ímã e luz no cursor não mostram o que a Takeia faz. Só o player "Um roteiro, três vídeos" deixa o visitante fazer algo.
- **Só Trabalhos reage à rolagem.** O resto é bloco parado que aparece com fade.
- **Mesmo molde em toda seção:** rótulo "CENA 0X", título com uma palavra em itálico, cards.
- **Duas seções contam a mesma história:** Formatos e Trabalhos falam de formato.
- **Bastidores, Contratar e Perguntas são blocos de site de software.** Poderiam estar em qualquer site.
- **Falta gente de verdade:** vocês só aparecem como avatar.

## 2. Conceito: "um quadro só, do roteiro ao publicado"

O site acompanha UM vídeo sendo feito, e o visitante dirige com a rolagem. Um mesmo quadro (o visor do logo) viaja pela página inteira: nasce como roteiro, ganha voz e rosto, muda de formato e termina publicado no celular. Cada seção é uma etapa dessa viagem.

Regra de ouro: **menos efeitinhos, mais momentos grandes.** Saem ímã, bordas que brilham e luz no cursor. Entram 6 momentos de rolagem, cada um mostrando algo que só um estúdio de vídeo com IA mostra.

## 3. Estrutura e momentos

| # | Seção | O que acontece na rolagem | Referência (21st.dev) |
|---|---|---|---|
| 1 | Abertura: a página em branco | Um roteiro é digitado na tela. Ao rolar, a câmera entra pelo visor `[ia]` do logo até o vídeo ocupar a tela, e o texto vira fala do avatar. | Sticky Portal Reveal, Hero Scrub, Typer |
| 2 | Monte o seu vídeo | O visitante escolhe apresentador, tom e canal, e o vídeo correspondente toca na hora (clipes pré-gravados). | Video Generation, Aspect Ratio Picker |
| 3 | Um roteiro, três formatos | O mesmo quadro se transforma de 9:16 para 1:1 e 16:9, com o título esticando em volta. Funde Formatos e a sala de edição. | Format Morph |
| 4 | Como sai daqui | Um making-of real (tela de produção) toca, e a lista de etapas acompanha o vídeo. Clicar numa etapa pula para aquele trecho. | Video Synced Steps |
| 5 | Trabalhos | As capas sobem em pilha enquanto título e cliente trocam em sincronia. Clicar abre o vídeo em tela cheia, com som. | Music Video Pin Stack, Reel Reveal |
| 6 | Quem dirige | "Qual é o real?": arrastar uma régua para comparar Leandro e Sophia de verdade com os avatares deles. | Comparisons (slider) |
| 7 | Números e planos | Contador mecânico (fica) e os dois planos. | já existe |
| 8 | Diagnóstico | Em vez de formulário, 3 perguntas com botões (o que publicar, onde, com que frequência) que montam a mensagem. | — |
| 9 | Final | O quadro pousa num celular: "publicado". "Corta!" e o logo. | Stretchy Footer |

Extras: menu em pílula que mostra a etapa e o progresso (Dynamic Island TOC), cursor que vira visor com rótulo sobre vídeos (Label Cursor), som opcional.

## 4. Técnica

- Adicionar GSAP + ScrollTrigger e Lenis (rolagem suave). Cerca de 35 kB.
- Vídeos de rolagem recodificados com quadros-chave densos para "esfregar" sem travar.
- Celular: os mesmos momentos, simplificados (vídeo toca sozinho em vez de seguir o dedo).
- "Reduzir movimento": versão estática de cada seção.
- Meta: Lighthouse de desempenho 85+ no celular; nenhum vídeo carrega antes de chegar perto.

## 5. Material necessário

| Material | Para quê | Sem ele |
|---|---|---|
| 3 a 6 clipes curtos de avatar (HeyGen) | "Monte o seu vídeo" | uso os 3 demos atuais |
| Gravação de tela de uma produção real (1 a 2 min) | "Como sai daqui" | monto com prints |
| Vídeo curto de Leandro e Sophia de verdade (10 s cada, mesma pose do avatar) | "Qual é o real?" | a seção fica como hoje |
| 2 ou 3 trabalhos de cliente autorizados | Trabalhos | ficam as demonstrações |

## 6. Fases

0. **Protótipo da abertura** numa página separada (`/lab`), sem tocar no site. Aprovação antes de seguir.
1. Abertura + menu + quadro viajante.
2. Monte o seu vídeo + três formatos.
3. Como sai daqui + Trabalhos.
4. Quem dirige + diagnóstico + final.
5. Celular, desempenho, acessibilidade e publicação.

Cada fase termina com revisão no localhost e aprovação.
