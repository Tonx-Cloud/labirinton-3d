# LabirinTON 3D

Tower defense em 3D em que **as torres formam o labirinto**. O mapa começa vazio, os micróbios seguem sempre o caminho mais curto da entrada até a saída, e cada torre colocada vira parede.

**Jogar agora, no computador ou no celular:** https://tonx-cloud.github.io/labirinton-3d/

[Ver todas as torres e inimigos](https://tonx-cloud.github.io/labirinton-3d/evolucao.html)

## Como joga

- Escolha uma torre e toque (ou clique) no mapa para colocar. No celular, dá para arrastar o dedo até a casa certa e soltar.
- Toque numa torre pronta para evoluir, fundir com as vizinhas iguais, trocar de lugar com outra ou mudar para uma casa vazia, vender ou comprar um antídoto.
- A cada horda, vencida ou perdida, todas ganham experiência. No último estágio (selo MAX) ela vira maestria.
- Falta experiência para evoluir? O botão vira "Treinar": cada ponto que falta custa $20.
- O muro traz letras (A a T) e números (1 a 12), para falar de uma casa pelo nome, como C5.
- Toque rápido numa torre abre as opções dela. **Segurar** mostra só o alcance, até soltar.
- No menu ☰ há o volume dos efeitos.
- O Atirador tem um oitavo estágio, a Lua de Plasma: o tiro deixa no chão uma bola que queima quem passa. O canhão espalha estilhaços.
- A torre Suporte não atira: deixa as vizinhas mais rápidas, com mais alcance e rendendo mais dinheiro.
- O **Mago** (a partir da horda 10) suga a vida do inimigo e o deixa fraco contra todas as torres. A cada 15 almas ele rouba um coração, até 2 por horda, e do 4º estágio em diante amaldiçoa: o inimigo comum da frente volta mordendo os amigos.
- Uma torre de cada família que atira (menos o Mago), todas no máximo e próximas, podem virar a torre mãe, que absorve tudo em volta.
- Da horda 63 em diante há dois inimigos que o gelo não segura: o **Antigelo** (cachecol e floco riscado) e o **Purificador** (argola branca), que limpa o gelo e o vento de quem está perto.
- Fique de olho: há inimigos velozes (anel azul) e pesados (anel laranja). O **voador** passa por cima das torres e, derrubado antes da saída, dá um booster. O **subchefe** (estrela) vem a cada 3 hordas e dá experiência às torres perto de quem o derruba. O **Ressuscitador** chega na horda 70 e traz inimigos mortos de volta.
- ▶ chama a horda. Os quatro botões redondos são boosters de emergência e só funcionam com a horda andando.
- Dois dedos aproximam e afastam a tela; com ela aproximada, arraste para andar pelo mapa. No computador, use a roda do mouse. "Ver tudo" volta ao mapa inteiro.
- No menu ☰ ficam: salvar, voltar à partida salva, jogo novo, quem joga (você ou o robô), som, virar a tela e a galeria. Com o menu aberto, o jogo espera.
- A partida em andamento fica guardada sozinha no próprio aparelho. "Salvar agora" guarda uma cópia à parte, para voltar quando quiser.

No teclado: `Q W E R T Y A` escolhem a torre, `U` evolui, `F` funde, `V` vende, espaço chama a horda, `1` a `4` usam os boosters, `G` muda a qualidade do 3D, `M` abre o menu, `0` mostra o mapa inteiro.

## Rodar no seu computador

É tudo estático, sem instalação. Só precisa de um servidor de arquivos qualquer, porque o navegador não abre módulos direto do disco:

```
git clone https://github.com/Tonx-Cloud/labirinton-3d
cd labirinton-3d
python -m http.server 8000
```

Depois abra http://localhost:8000.

## Como é feito

| Arquivo | O que faz |
| --- | --- |
| `motor.js` | regras e simulação, num worker do navegador |
| `torres.js`, `lotes.js`, `antidotos.js` | números e nomes das torres, dos inimigos e dos antídotos |
| `robo.js`, `improvisa.js`, `magia.js` | o robô que joga, o construtor de labirinto e o booster Reorganizar |
| `jogo/` | a tela em 3D: modelos, efeitos, painéis e sons, todos gerados por código |

## Licença

LabirinTON, de Ton (Tonx-Cloud).

Uso gratuito para qualquer fim **não comercial**, sob a [PolyForm Noncommercial 1.0.0](LICENSE). Não pode vender nem usar comercialmente. Por ter essa restrição, o código é aberto para leitura e uso, mas não é "open source" na definição da OSI.

A pasta `vendor/` traz a biblioteca [three.js](https://threejs.org) (r161), que mantém a licença dela, a [MIT](vendor/LICENSE).
