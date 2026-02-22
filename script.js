/* ============================================
   CASSINO DEMO — SCRIPT
   Lógica dos 3 jogos, estado, toasts, confete,
   histórico, sons (Web Audio API)
   ============================================ */

// --- Estado Global ---
let saldo = 1000;
let somAtivo = true;
let historicoGlobal = [];
let historicoLocalDados = [];
let slotSpinning = false;
let roletaGirando = false;
let dadosRolando = false;
let escolhaDado = null;
let audioCtx = null;

const SALDO_INICIAL = 1000;
const BONUS_VALOR = 500;
const SLOT_ICONS = ['🍒', '🍋', '🔔', '⭐', '💎', '7️⃣'];
const DICE_FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

// Cores da roleta (simplificada: 18 vermelhos, 18 pretos, 1 verde)
const ROULETTE_NUMBERS = [];
const ROULETTE_COLORS_MAP = {};
(function buildRoulette() {
  const reds = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
  for (let i = 0; i <= 36; i++) {
    ROULETTE_NUMBERS.push(i);
    if (i === 0) ROULETTE_COLORS_MAP[i] = 'verde';
    else if (reds.includes(i)) ROULETTE_COLORS_MAP[i] = 'vermelho';
    else ROULETTE_COLORS_MAP[i] = 'preto';
  }
})();

// --- Inicialização ---
document.addEventListener('DOMContentLoaded', () => {
  carregarEstado();
  renderSaldo();
  setupNavbar();
  setupNavHighlight();
  desenharRoleta();
  verificarBonusDiario();
});

// --- Persistência (localStorage opcional) ---
function salvarEstado() {
  try {
    localStorage.setItem('casino_saldo', saldo);
    localStorage.setItem('casino_historico', JSON.stringify(historicoGlobal));
    localStorage.setItem('casino_som', somAtivo);
  } catch(e) { /* localStorage indisponível, ignora */ }
}

function carregarEstado() {
  try {
    const s = localStorage.getItem('casino_saldo');
    if (s !== null) saldo = parseInt(s, 10);
    const h = localStorage.getItem('casino_historico');
    if (h) {
      historicoGlobal = JSON.parse(h);
      renderHistoricoGlobal();
    }
    const som = localStorage.getItem('casino_som');
    if (som !== null) somAtivo = som === 'true';
    atualizarBotaoSom();
  } catch(e) { /* fallback para valores padrão */ }
}

// --- Saldo ---
function renderSaldo() {
  const el = document.getElementById('saldoDisplay');
  el.textContent = saldo.toLocaleString('pt-BR');
}

function updateSaldo(delta) {
  saldo += delta;
  if (saldo < 0) saldo = 0;
  renderSaldo();
  // Animação pulse
  const el = document.getElementById('saldoDisplay');
  el.classList.remove('pulse');
  void el.offsetWidth; // reflow para reiniciar animação
  el.classList.add('pulse');
  salvarEstado();
}

function resetarSaldo() {
  saldo = SALDO_INICIAL;
  historicoGlobal = [];
  historicoLocalDados = [];
  renderSaldo();
  renderHistoricoGlobal();
  document.getElementById('diceHistoryList').innerHTML = '';
  showToast('Saldo resetado para ' + SALDO_INICIAL + ' moedas!', 'info');
  tocarSom('click');
  salvarEstado();
}

// --- Bônus Diário ---
function verificarBonusDiario() {
  const usado = sessionStorage.getItem('casino_bonus_usado');
  if (usado) {
    document.getElementById('btnBonus').disabled = true;
    document.getElementById('btnBonus').textContent = '✅ Bônus Usado';
  }
}

function ganharBonus() {
  const usado = sessionStorage.getItem('casino_bonus_usado');
  if (usado) {
    showToast('Bônus diário já resgatado nesta sessão!', 'warning');
    return;
  }
  updateSaldo(BONUS_VALOR);
  sessionStorage.setItem('casino_bonus_usado', 'true');
  document.getElementById('btnBonus').disabled = true;
  document.getElementById('btnBonus').textContent = '✅ Bônus Usado';
  showToast('🎁 Bônus de ' + BONUS_VALOR + ' moedas recebido!', 'success');
  tocarSom('win');
}

// --- Som (Web Audio API) ---
function getAudioCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function tocarSom(tipo) {
  if (!somAtivo) return;
  try {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    switch (tipo) {
      case 'win':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523, ctx.currentTime);
        osc.frequency.setValueAtTime(659, ctx.currentTime + 0.1);
        osc.frequency.setValueAtTime(784, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.4);
        break;
      case 'lose':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.35);
        break;
      case 'spin':
        osc.type = 'square';
        osc.frequency.setValueAtTime(200, ctx.currentTime);
        osc.frequency.setValueAtTime(250, ctx.currentTime + 0.05);
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.1);
        break;
      case 'click':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.08);
        break;
      case 'jackpot':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523, ctx.currentTime);
        osc.frequency.setValueAtTime(659, ctx.currentTime + 0.12);
        osc.frequency.setValueAtTime(784, ctx.currentTime + 0.24);
        osc.frequency.setValueAtTime(1047, ctx.currentTime + 0.36);
        gain.gain.setValueAtTime(0.18, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.6);
        break;
    }
  } catch(e) { /* Audio não disponível */ }
}

function toggleSom() {
  somAtivo = !somAtivo;
  atualizarBotaoSom();
  showToast(somAtivo ? '🔊 Som ativado' : '🔇 Som desativado', 'info');
  if (somAtivo) tocarSom('click');
  salvarEstado();
}

function atualizarBotaoSom() {
  const btn = document.getElementById('btnSom');
  btn.textContent = somAtivo ? '🔊' : '🔇';
  btn.classList.toggle('off', !somAtivo);
}

// --- Toast Notifications ---
function showToast(msg, tipo = 'info') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast ' + tipo;
  toast.textContent = msg;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// --- Confete ---
function dispararConfete() {
  const container = document.getElementById('confeteContainer');
  const cores = ['#39ff14', '#b026ff', '#00f0ff', '#ffd700', '#ff2d95', '#ff3b3b'];
  const numParticulas = 40;

  for (let i = 0; i < numParticulas; i++) {
    const p = document.createElement('div');
    p.className = 'confete-particle';
    const cor = cores[Math.floor(Math.random() * cores.length)];
    const left = Math.random() * 100;
    const dur = 1.5 + Math.random() * 2;
    const delay = Math.random() * 0.5;
    const size = 5 + Math.random() * 8;

    p.style.cssText = `
      left: ${left}%;
      width: ${size}px;
      height: ${size}px;
      background: ${cor};
      animation-duration: ${dur}s;
      animation-delay: ${delay}s;
      box-shadow: 0 0 4px ${cor};
    `;
    container.appendChild(p);
    setTimeout(() => p.remove(), (dur + delay) * 1000 + 100);
  }
}

// --- Histórico Global ---
function addHistoricoGlobal(jogo, aposta, resultado, ganho) {
  const agora = new Date();
  const hora = agora.getHours().toString().padStart(2, '0') + ':' + agora.getMinutes().toString().padStart(2, '0');

  historicoGlobal.unshift({ hora, jogo, aposta, resultado, ganho });
  if (historicoGlobal.length > 15) historicoGlobal.length = 15;
  renderHistoricoGlobal();
  salvarEstado();
}

function renderHistoricoGlobal() {
  const tbody = document.getElementById('historicoBody');
  if (historicoGlobal.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color: var(--text-muted); padding: 1.5rem;">Nenhuma aposta ainda</td></tr>';
    return;
  }
  tbody.innerHTML = historicoGlobal.map(h => {
    const classe = h.ganho > 0 ? 'ganho' : 'perda';
    const sinal = h.ganho > 0 ? '+' : '';
    return `<tr>
      <td>${h.hora}</td>
      <td>${h.jogo}</td>
      <td>${h.aposta}</td>
      <td>${h.resultado}</td>
      <td class="${classe}">${sinal}${h.ganho}</td>
    </tr>`;
  }).join('');
}

// --- Navbar ---
function setupNavbar() {
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');

  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });

  // Fechar menu ao clicar em link
  links.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

function setupNavHighlight() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.navbar-links a');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === '#' + id);
        });
      }
    });
  }, { rootMargin: '-20% 0px -70% 0px' });

  sections.forEach(s => observer.observe(s));
}

// ============================================
// SLOT MACHINE
// ============================================

function setSlotButtons(disabled) {
  document.getElementById('btnSlot10').disabled = disabled;
  document.getElementById('btnSlot50').disabled = disabled;
  document.getElementById('btnSlot100').disabled = disabled;
}

function spinSlot(aposta) {
  if (slotSpinning) return;
  if (saldo < aposta) {
    showToast('Saldo insuficiente para apostar ' + aposta + ' moedas!', 'error');
    tocarSom('lose');
    return;
  }

  slotSpinning = true;
  setSlotButtons(true);
  updateSaldo(-aposta);
  showToast('Aposta de ' + aposta + ' moedas realizada!', 'info');
  tocarSom('spin');

  const reels = [
    document.getElementById('reel1'),
    document.getElementById('reel2'),
    document.getElementById('reel3')
  ];

  // Limpa estado anterior
  reels.forEach(r => r.classList.remove('winner'));
  document.getElementById('slotResult').textContent = '';
  document.getElementById('slotResult').className = 'slot-result';

  // Resultado final (sorteado antes, animação é cosmética)
  const resultado = [
    SLOT_ICONS[Math.floor(Math.random() * SLOT_ICONS.length)],
    SLOT_ICONS[Math.floor(Math.random() * SLOT_ICONS.length)],
    SLOT_ICONS[Math.floor(Math.random() * SLOT_ICONS.length)]
  ];

  // Animação: trocar ícones rapidamente
  reels.forEach(r => r.classList.add('spinning'));

  const intervals = reels.map((reel, i) => {
    return setInterval(() => {
      reel.textContent = SLOT_ICONS[Math.floor(Math.random() * SLOT_ICONS.length)];
    }, 80);
  });

  // Parar cada rolo com delay
  reels.forEach((reel, i) => {
    setTimeout(() => {
      clearInterval(intervals[i]);
      reel.textContent = resultado[i];
      reel.classList.remove('spinning');
      tocarSom('click');
    }, 800 + i * 500);
  });

  // Resultado final após todos pararem
  setTimeout(() => {
    const multiplicador = calcSlotPremio(resultado);
    const ganho = aposta * multiplicador;
    const resultEl = document.getElementById('slotResult');

    if (multiplicador > 0) {
      updateSaldo(ganho);
      resultEl.textContent = '🎉 Ganhou ' + ganho + ' moedas! (x' + multiplicador + ')';
      resultEl.className = 'slot-result win';
      reels.forEach(r => r.classList.add('winner'));
      addHistoricoGlobal('🎰 Slot', aposta, resultado.join(' '), ganho);

      if (multiplicador >= 10 || ganho >= 500) {
        dispararConfete();
        tocarSom('jackpot');
        showToast('🎊 JACKPOT! Ganhou ' + ganho + ' moedas!', 'success');
      } else {
        tocarSom('win');
        showToast('🎉 Vitória! +' + ganho + ' moedas', 'success');
      }
    } else {
      resultEl.textContent = '😔 Nenhuma combinação — perdeu ' + aposta + ' moedas';
      resultEl.className = 'slot-result lose';
      addHistoricoGlobal('🎰 Slot', aposta, resultado.join(' '), -aposta);
      tocarSom('lose');
    }

    slotSpinning = false;
    setSlotButtons(false);
  }, 800 + 2 * 500 + 300);
}

function calcSlotPremio(resultado) {
  const [a, b, c] = resultado;

  // 3x7 = x10
  if (a === '7️⃣' && b === '7️⃣' && c === '7️⃣') return 10;
  // 3x💎 = x8
  if (a === '💎' && b === '💎' && c === '💎') return 8;
  // 3 iguais = x5
  if (a === b && b === c) return 5;
  // 2 iguais = x2
  if (a === b || b === c || a === c) return 2;

  return 0;
}

// ============================================
// ROLETA
// ============================================

function desenharRoleta() {
  const svg = document.getElementById('rouletteWheel');
  const total = 37;
  const anglePerSlice = 360 / total;
  const cx = 150, cy = 150, r = 148;

  let html = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#111" stroke="#333" stroke-width="2"/>`;

  for (let i = 0; i < total; i++) {
    const startAngle = i * anglePerSlice - 90;
    const endAngle = startAngle + anglePerSlice;
    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;

    const x1 = cx + r * Math.cos(startRad);
    const y1 = cy + r * Math.sin(startRad);
    const x2 = cx + r * Math.cos(endRad);
    const y2 = cy + r * Math.sin(endRad);

    const cor = ROULETTE_COLORS_MAP[i];
    let fill;
    if (cor === 'verde') fill = '#2e7d32';
    else if (cor === 'vermelho') fill = '#c62828';
    else fill = '#212121';

    html += `<path d="M${cx},${cy} L${x1},${y1} A${r},${r} 0 0,1 ${x2},${y2} Z" fill="${fill}" stroke="#444" stroke-width="0.5"/>`;

    // Número no setor
    const midAngle = (startAngle + endAngle) / 2;
    const midRad = (midAngle * Math.PI) / 180;
    const textR = r * 0.78;
    const tx = cx + textR * Math.cos(midRad);
    const ty = cy + textR * Math.sin(midRad);

    html += `<text x="${tx}" y="${ty}" fill="white" font-size="7" font-weight="600" text-anchor="middle" dominant-baseline="central" transform="rotate(${midAngle},${tx},${ty})">${i}</text>`;
  }

  // Círculo central decorativo
  html += `<circle cx="${cx}" cy="${cy}" r="22" fill="#1a1a2e" stroke="#555" stroke-width="1"/>`;
  html += `<text x="${cx}" y="${cy}" fill="#ffd700" font-size="10" font-weight="700" text-anchor="middle" dominant-baseline="central">🎡</text>`;

  svg.innerHTML = html;
}

function setRouletteButtons(disabled) {
  document.getElementById('btnRouletteRed').disabled = disabled;
  document.getElementById('btnRouletteBlack').disabled = disabled;
  document.getElementById('btnRouletteGreen').disabled = disabled;
}

function girarRoleta(corEscolhida) {
  if (roletaGirando) return;

  const aposta = parseInt(document.getElementById('rouletteBetInput').value, 10);
  if (isNaN(aposta) || aposta < 10) {
    showToast('Aposta mínima: 10 moedas', 'warning');
    return;
  }
  if (saldo < aposta) {
    showToast('Saldo insuficiente!', 'error');
    tocarSom('lose');
    return;
  }

  roletaGirando = true;
  setRouletteButtons(true);
  updateSaldo(-aposta);
  showToast('Aposta de ' + aposta + ' moedas em ' + corEscolhida + '!', 'info');
  tocarSom('spin');

  const resultEl = document.getElementById('rouletteResult');
  resultEl.textContent = '';

  // Sortear número
  const numSorteado = Math.floor(Math.random() * 37);
  const corSorteada = ROULETTE_COLORS_MAP[numSorteado];

  // Calcular ângulo de giro
  const anglePerSlice = 360 / 37;
  const targetAngle = numSorteado * anglePerSlice;
  // Girar várias voltas + parar no ângulo correto (o marcador está no topo)
  const totalRotation = 360 * 5 + (360 - targetAngle);

  const wheel = document.getElementById('rouletteWheel');
  wheel.classList.add('spinning');
  wheel.style.transition = 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)';
  wheel.style.transform = 'rotate(' + totalRotation + 'deg)';

  setTimeout(() => {
    wheel.classList.remove('spinning');

    let emoji, label;
    if (corSorteada === 'vermelho') { emoji = '🔴'; label = 'Vermelho'; }
    else if (corSorteada === 'preto') { emoji = '⚫'; label = 'Preto'; }
    else { emoji = '🟢'; label = 'Verde'; }

    const acertou = corEscolhida === corSorteada;
    let multiplicador = 0;
    if (acertou) {
      multiplicador = corSorteada === 'verde' ? 10 : 2;
    }

    const ganho = aposta * multiplicador;

    if (acertou) {
      updateSaldo(ganho);
      resultEl.textContent = `${emoji} ${numSorteado} (${label}) — Ganhou ${ganho} moedas! (x${multiplicador})`;
      resultEl.style.color = 'var(--neon-green)';
      addHistoricoGlobal('🎡 Roleta', aposta, `${emoji} ${numSorteado}`, ganho);

      if (multiplicador >= 10 || ganho >= 500) {
        dispararConfete();
        tocarSom('jackpot');
        showToast('🎊 Incrível! Ganhou ' + ganho + ' moedas no verde!', 'success');
      } else {
        tocarSom('win');
        showToast('🎉 Acertou! +' + ganho + ' moedas', 'success');
      }
    } else {
      resultEl.textContent = `${emoji} ${numSorteado} (${label}) — Perdeu ${aposta} moedas`;
      resultEl.style.color = 'var(--neon-red)';
      addHistoricoGlobal('🎡 Roleta', aposta, `${emoji} ${numSorteado}`, -aposta);
      tocarSom('lose');
    }

    // Reset para próximo giro (sem transição)
    setTimeout(() => {
      wheel.style.transition = 'none';
      wheel.style.transform = 'rotate(0deg)';
      setTimeout(() => {
        wheel.style.transition = '';
      }, 50);
    }, 200);

    roletaGirando = false;
    setRouletteButtons(false);
  }, 4200);
}

// ============================================
// DADOS
// ============================================

function selecionarDado(escolha) {
  escolhaDado = escolha;
  document.querySelectorAll('.dice-choices .btn').forEach(btn => btn.classList.remove('selected'));
  let id;
  if (escolha === 'maior') id = 'btnMaior';
  else if (escolha === 'menor') id = 'btnMenor';
  else id = 'btnIgual';
  document.getElementById(id).classList.add('selected');
  tocarSom('click');
}

function rolarDados() {
  if (dadosRolando) return;

  if (!escolhaDado) {
    showToast('Selecione uma opção: > 7, < 7 ou = 7', 'warning');
    return;
  }

  const aposta = parseInt(document.getElementById('diceBetInput').value, 10);
  if (isNaN(aposta) || aposta < 10) {
    showToast('Aposta mínima: 10 moedas', 'warning');
    return;
  }
  if (saldo < aposta) {
    showToast('Saldo insuficiente!', 'error');
    tocarSom('lose');
    return;
  }

  dadosRolando = true;
  document.getElementById('btnRolarDados').disabled = true;
  updateSaldo(-aposta);
  tocarSom('spin');

  const die1El = document.getElementById('die1');
  const die2El = document.getElementById('die2');
  const resultEl = document.getElementById('diceResult');
  resultEl.textContent = '';

  die1El.classList.add('rolling');
  die2El.classList.add('rolling');

  // Animação: trocar faces rapidamente
  const interval = setInterval(() => {
    die1El.textContent = DICE_FACES[Math.floor(Math.random() * 6)];
    die2El.textContent = DICE_FACES[Math.floor(Math.random() * 6)];
  }, 80);

  // Resultado final após ~800ms
  const d1 = Math.floor(Math.random() * 6) + 1;
  const d2 = Math.floor(Math.random() * 6) + 1;
  const soma = d1 + d2;

  setTimeout(() => {
    clearInterval(interval);
    die1El.classList.remove('rolling');
    die2El.classList.remove('rolling');
    die1El.textContent = DICE_FACES[d1 - 1];
    die2El.textContent = DICE_FACES[d2 - 1];
    tocarSom('click');

    // Avaliar resultado
    let acertou = false;
    let multiplicador = 0;
    let tipoLabel;

    if (escolhaDado === 'maior') {
      tipoLabel = '> 7';
      acertou = soma > 7;
      multiplicador = 2;
    } else if (escolhaDado === 'menor') {
      tipoLabel = '< 7';
      acertou = soma < 7;
      multiplicador = 2;
    } else {
      tipoLabel = '= 7';
      acertou = soma === 7;
      multiplicador = 5;
    }

    const ganho = acertou ? aposta * multiplicador : 0;

    if (acertou) {
      updateSaldo(ganho);
      resultEl.textContent = `🎲 ${d1} + ${d2} = ${soma} — Ganhou ${ganho} moedas! (x${multiplicador})`;
      resultEl.style.color = 'var(--neon-green)';
      addHistoricoGlobal('🎲 Dados', aposta, `${d1}+${d2}=${soma} (${tipoLabel})`, ganho);

      if (ganho >= 500) {
        dispararConfete();
        tocarSom('jackpot');
      } else {
        tocarSom('win');
      }
      showToast('🎉 Acertou! +' + ganho + ' moedas', 'success');
    } else {
      resultEl.textContent = `🎲 ${d1} + ${d2} = ${soma} — Perdeu ${aposta} moedas`;
      resultEl.style.color = 'var(--neon-red)';
      addHistoricoGlobal('🎲 Dados', aposta, `${d1}+${d2}=${soma} (${tipoLabel})`, -aposta);
      tocarSom('lose');
    }

    // Histórico local
    addHistoricoDados(d1, d2, soma, tipoLabel, acertou, ganho || -aposta);

    dadosRolando = false;
    document.getElementById('btnRolarDados').disabled = false;
  }, 850);
}

function addHistoricoDados(d1, d2, soma, tipo, acertou, ganho) {
  historicoLocalDados.unshift({ d1, d2, soma, tipo, acertou, ganho });
  if (historicoLocalDados.length > 10) historicoLocalDados.length = 10;

  const list = document.getElementById('diceHistoryList');
  list.innerHTML = historicoLocalDados.map(h => {
    const classe = h.acertou ? 'win' : 'lose';
    const sinal = h.ganho > 0 ? '+' : '';
    return `<li class="dice-history-item">
      <span>🎲 ${h.d1}+${h.d2}=${h.soma} | ${h.tipo}</span>
      <span class="${classe}">${sinal}${h.ganho}</span>
    </li>`;
  }).join('');
}
