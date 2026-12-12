# KKRise — Pânico no escritório

![versão](https://img.shields.io/badge/vers%C3%A3o-1.0.0-f1593a)
![CI](https://github.com/allyxzs/kkrise/actions/workflows/ci.yml/badge.svg)
![testes](https://img.shields.io/badge/testes-13_passando-2ea44f)
![dependências](https://img.shields.io/badge/depend%C3%AAncias-zero-172722)
![idioma](https://img.shields.io/badge/idioma-pt--BR-dfef84)

Um minijogo de contenção de gargalhadas construído a partir de um arquivo com exatamente **1.024 letras k**. Cada letra representa um funcionário. As 64 salas têm 16 pessoas cada, e uma piada ruim se espalha de sala em sala.

**Jogue agora:** https://allyxzs.github.io/kkrise/

![KKRise em ação](assets/demo.gif)

## Como jogar

Alguém contou uma piada. Você é a única pessoa do RH que ainda consegue manter a postura.

- **Sobreviva por 60 segundos** sem deixar **40 das 64 salas** caírem na risada.
- **Toque nas salas vermelhas** (`KK!`) para conter a risada: +10 pontos e a sala fica protegida por 2 segundos.
- **Café de emergência** ☕ acalma uma sala rindo e as vizinhas por 5 segundos. Recarrega em 12 segundos.
- A risada se espalha para as salas vizinhas a cada segundo, e uma piada nova surge a cada 7 segundos. O painel escala de **ALERTA LARANJA** para **ALERTA VERMELHO** e **PÂNICO NO ANDAR 32**.
- O **recorde** fica salvo no navegador, e dá para **baixar o relatório de incidente** da partida.

### Desafio por semente

Cada expediente sorteia uma crise nova, e o boletim interno anuncia a **semente da crise**. Para repetir (ou desafiar alguém com) exatamente a mesma crise, abra o jogo com `?seed=NUMERO` — por exemplo: https://allyxzs.github.io/kkrise/?seed=1024

## Capturas

![Tela inicial: alguém contou uma piada](assets/print-inicio.png)

![Pânico no andar 32: 13 salas rindo e alerta vermelho](assets/print-jogo.png)

![Expediente salvo: crise contida com 620 pontos](assets/print-vitoria.png)

## Rodar localmente

```bash
git clone https://github.com/allyxzs/kkrise.git
cd kkrise
bash iniciar.sh
```

Abra <http://127.0.0.1:8000>. Requer Python 3 e navegador moderno. Pressione Ctrl+C no terminal para encerrar o servidor. (Abrir o `index.html` direto também funciona: sem servidor, a equipe reserva assume e o jogo libera do mesmo jeito.)

## Como funciona

Não há instalação de pacotes nem API: `index.html`, `style.css` e `game.js` são a interface e o jogo, em JavaScript puro no navegador. Antes de liberar o expediente, o jogo confere se `risadas.txt` contém exatamente 1.024 letras k — a equipe inteira. A propagação usa um gerador pseudoaleatório com semente (xorshift), o relógio roda por timestamp (aba em segundo plano pausa o expediente em vez de distorcer o tempo) e os sons são sintetizados com WebAudio.

## Testes

```bash
node --test
```

13 testes executam o `game.js` real com um stub mínimo de DOM: conferência da equipe, equipe reserva sem servidor, arquivo adulterado bloqueado, contenção e pontuação, sementes determinísticas e sorteadas, café e sua proteção de 5 segundos, vitória, derrota, `localStorage` bloqueado e relatório de incidente.

## Limites honestos

- O recorde vive só no `localStorage` daquele navegador; sem ele (modo privado, por exemplo), o jogo roda normalmente, só não guarda o recorde.
- A dificuldade é a original: sem contenção, a firma cai em cerca de 15 segundos. Sobreviver pede cliques rápidos e café na hora certa.
- Sem servidor, o `risadas.txt` não é conferido — a equipe reserva de 1.024 funcionários assume e o boletim avisa.
- Sons são bipes sintetizados; se o navegador bloquear áudio, o jogo segue em silêncio.

Créditos: o arquivo `risadas.txt` nasceu de um pedido por um arquivo de 1 KB contendo só risadas. A brincadeira continua aqui como uma empresa com sérios problemas de compostura.
