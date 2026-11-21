# KKRise — Pânico no escritório

Um minijogo de contenção de gargalhadas construído a partir de um arquivo com exatamente **1.024 letras k**. Cada letra representa um funcionário. As 64 salas têm 16 pessoas cada, e uma piada ruim se espalha de sala em sala.

## Jogar no Kali Linux

```bash
unzip kkrise.zip
cd kkrise
bash iniciar.sh
```

Abra <http://127.0.0.1:8000>. Requer Python 3 e navegador moderno. Pressione Ctrl+C no terminal para encerrar o servidor.

Clique nas salas vermelhas para conter as risadas. O café de emergência protege a sala escolhida automaticamente e as vizinhas por cinco segundos. Ele leva 12 segundos para recarregar. Sobreviva por 60 segundos, antes que 40 salas comecem a rir. Cada sala contida vale 10 pontos. O recorde fica salvo no navegador e você pode baixar um relatório da partida.

## Publicar no GitHub Pages

Envie **os arquivos dentro da pasta `kkrise`** para a raiz de um repositório público. Em **Settings → Pages → Build and deployment**, escolha **Deploy from a branch**, selecione a branch `main` e a pasta `/(root)` e salve. Aguarde o endereço que o GitHub mostrará em Pages.

Não há instalação de pacotes ou API. `index.html`, `style.css` e `game.js` são a interface e o jogo. `risadas.txt` é conferido antes de liberar o início da partida. O JavaScript faz todo o trabalho no navegador.

Créditos: o arquivo `risadas.txt` nasceu de um pedido por um arquivo de 1 KB contendo só risadas. A brincadeira continua aqui como uma empresa com sérios problemas de compostura.
