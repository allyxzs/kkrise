# Changelog

## 1.0.0 — 2026-12-12

Primeira versão numerada do KKRise, com correções medidas jogando o jogo:

- **Cada expediente é uma crise nova**: a semente era fixa (1024), então toda partida começava idêntica, nas mesmas salas. Agora a semente é sorteada a cada expediente, anunciada no boletim interno e incluída no relatório de incidente. Com `?seed=NUMERO` dá para repetir exatamente a mesma crise (desafio compartilhável).
- **Café protege 5 segundos de verdade**: a proteção descontava antes da propagação, então durava 4 segundos — um a menos que o prometido. Agora desconta depois (o clique de contenção também protege os 2 segundos inteiros).
- **Abrir o `index.html` direto não deixa o jogo morto**: sem servidor, a conferência do `risadas.txt` falhava e o botão de início ficava desabilitado para sempre. Agora a equipe reserva assume e o jogo libera, com aviso no boletim. Arquivo presente mas adulterado (não são exatamente 1.024 k) continua bloqueando.
- **`localStorage` bloqueado não derruba o jogo**: em modo privado ou com cookies bloqueados, ler o recorde lançava erro e o fim de jogo nunca acontecia. O recorde virou opcional de verdade.
- **Relógio por timestamp**: aba em segundo plano pausa o expediente em vez de esticar o minuto; ao voltar, o jogo continua de onde parou.
- **Botão de início volta após o fim**: ele ficava desabilitado dizendo "Expediente em andamento" para sempre; agora vira "Começar novo expediente".
- **Alerta escalonado no painel**: ALERTA LARANJA → ALERTA VERMELHO (10+ salas rindo) → PÂNICO NO ANDAR 32 (25+).
- Áudio retoma se o navegador suspender o `AudioContext`.
- 13 testes automatizados (`node --test`) executando o `game.js` real, CI no GitHub Actions e README com capturas reais do jogo.
