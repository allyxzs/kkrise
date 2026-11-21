(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const rooms = Array.from({ length: 64 }, () => ({ sick: false, safe: 0 }));
  const jokes = [
    'Alguém perguntou se a impressora aceita café como pagamento.',
    'O estagiário chamou a planilha de "ficção científica".',
    'A reunião que podia ser e-mail virou um e-mail sobre reuniões.',
    'O RH aprovou uma pausa de cinco segundos para respirar.',
    'A máquina de café pediu férias por escrito.',
    'Alguém falou "é só reiniciar" para uma samambaia.'
  ];
  let running = false, seconds = 60, points = 0, coffeeCooldown = 0, seed = 1024, ticks = 0, timer;
  let audio;

  function random() {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  }
  function say(message) { $('bulletin').textContent = message; }
  function sound(pitch = 440) {
    try {
      audio ||= new AudioContext();
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(pitch, audio.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(pitch * 1.45, audio.currentTime + .13);
      gain.gain.setValueAtTime(.045, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001, audio.currentTime + .18);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(); oscillator.stop(audio.currentTime + .18);
    } catch { /* Audio is optional. */ }
  }
  function neighbors(index) {
    const x = index % 8, y = Math.floor(index / 8), result = [];
    if (x) result.push(index - 1);
    if (x < 7) result.push(index + 1);
    if (y) result.push(index - 8);
    if (y < 7) result.push(index + 8);
    return result;
  }
  function count() { return rooms.filter(room => room.sick).length; }
  function draw() {
    document.querySelectorAll('.room').forEach((button, index) => {
      const room = rooms[index];
      button.className = 'room' + (room.sick ? ' laugh' : room.safe ? ' calm' : '');
      button.textContent = room.sick ? 'KK!' : room.safe ? '☕' : 'k';
      button.setAttribute('aria-label', `Sala ${index + 1}: ${room.sick ? 'rindo, toque para conter' : room.safe ? 'protegida pelo café' : 'tranquila'}`);
      button.disabled = !running;
    });
    $('time').textContent = seconds;
    $('infected').textContent = count();
    $('score').textContent = points;
    $('coffee').disabled = !running || coffeeCooldown > 0;
    $('coffee-label').textContent = coffeeCooldown ? `AGUARDE ${coffeeCooldown}S` : 'PRONTO';
    $('record').textContent = `recorde ${localStorage.getItem('kkrise-recorde') || 0}`;
  }
  function infect(index) {
    if (rooms[index].safe || rooms[index].sick) return false;
    rooms[index].sick = true;
    return true;
  }
  function incident() {
    const candidates = rooms.map((room, i) => (!room.sick && !room.safe ? i : -1)).filter(i => i >= 0);
    if (candidates.length) infect(candidates[Math.floor(random() * candidates.length)]);
  }
  function end(won) {
    running = false;
    clearInterval(timer);
    $('overlay').classList.remove('hidden');
    $('overlay-title').textContent = won ? 'Expediente salvo. Por pouco.' : 'A firma inteira caiu na risada.';
    $('overlay-text').textContent = won ? `Você conteve ${points} risadas e ganhou o respeito de ninguém.` : `Você conteve ${points} risadas. A diretoria decidiu proibir piadas por circular interna.`;
    $('phase').textContent = won ? 'CRISE CONTIDA' : 'CAOS GENERALIZADO';
    $('restart').disabled = false;
    const best = Number(localStorage.getItem('kkrise-recorde') || 0);
    if (points > best) localStorage.setItem('kkrise-recorde', String(points));
    say(won ? 'COMUNICADO: segunda-feira concluída sem gargalhada coletiva.' : 'COMUNICADO: todos foram enviados para casa para rir em silêncio.');
    draw();
  }
  function tick() {
    seconds--; ticks++;
    if (coffeeCooldown) coffeeCooldown--;
    rooms.forEach(room => { if (room.safe) room.safe--; });
    const spread = [];
    rooms.forEach((room, index) => {
      if (room.sick && random() < .28) {
        const targets = neighbors(index).filter(i => !rooms[i].sick && !rooms[i].safe);
        if (targets.length) spread.push(targets[Math.floor(random() * targets.length)]);
      }
    });
    spread.forEach(infect);
    if (ticks % 7 === 0 || count() === 0) incident();
    if (ticks % 8 === 0) say(jokes[Math.floor(random() * jokes.length)]);
    draw();
    if (count() >= 40) end(false);
    else if (seconds <= 0) end(true);
  }
  function start() {
    clearInterval(timer);
    rooms.forEach(room => { room.sick = false; room.safe = 0; });
    seed = 1024; ticks = 0; seconds = 60; points = 0; coffeeCooldown = 0;
    running = true;
    for (let i = 0; i < 3; i++) incident();
    $('overlay').classList.add('hidden');
    $('phase').textContent = 'ALERTA LARANJA';
    $('start').textContent = 'Expediente em andamento ↗';
    $('start').disabled = true;
    $('restart').disabled = false;
    say('ALERTA: piada detectada perto da copa. Toque nas salas vermelhas!');
    draw();
    timer = setInterval(tick, 1000);
  }
  for (let i = 0; i < 64; i++) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'room';
    button.onclick = () => {
      if (!running || !rooms[i].sick) return;
      rooms[i].sick = false;
      rooms[i].safe = 2;
      points += 10;
      sound(320 + i * 6);
      say(`Sala ${i + 1} contida. Funcionários fingem que estavam trabalhando.`);
      draw();
    };
    $('board').append(button);
  }
  $('coffee').onclick = () => {
    if (!running || coffeeCooldown) return;
    const infected = rooms.map((room, i) => room.sick ? i : -1).filter(i => i >= 0);
    const center = infected.length ? infected[Math.floor(random() * infected.length)] : Math.floor(random() * 64);
    for (const i of [center, ...neighbors(center)]) {
      if (rooms[i].sick) points += 10;
      rooms[i].sick = false;
      rooms[i].safe = 5;
    }
    coffeeCooldown = 12;
    sound(620);
    say(`Café distribuído na sala ${center + 1} e nas salas vizinhas. Paz temporária.`);
    draw();
  };
  $('start').onclick = start;
  $('restart').onclick = start;
  $('report').onclick = () => {
    const result = running ? 'EM ANDAMENTO' : $('phase').textContent;
    const text = `KKRISE / RELATÓRIO DE INCIDENTE\n\nEquipe: 1.024 funcionários (risadas.txt)\nSalas: 64\nEstado: ${result}\nTempo restante: ${seconds}s\nRisadas contidas: ${points / 10}\nPontuação: ${points}\n\nAssinado: a pessoa do RH que tentou.\n`;
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'relatorio-kkrise.txt'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  };
  fetch('risadas.txt').then(response => {
    if (!response.ok) throw Error('Arquivo indisponível');
    return response.text();
  }).then(text => {
    if (text.length !== 1024 || !/^k{1024}$/.test(text)) throw Error('O arquivo deve conter 1.024 letras k.');
    $('start').disabled = false;
    $('report').disabled = false;
    $('load-status').textContent = '1.024 funcionários encontrados. Infelizmente.';
    draw();
  }).catch(() => {
    $('load-status').textContent = 'Abra pelo servidor local: bash iniciar.sh';
  });
  draw();
})();
