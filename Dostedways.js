// ========== STATE ==========
const state = {
  user: null,
  subscribed: false,
  chips: 1000,
  currentBet: null,
  betAmount: 0,
  bottleSpinning: false,
  rouletteSpinning: false,
  slotsSpinning: false
};

// ========== DOM HELPERS ==========
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function showView(id) {
  \[ ('.view').forEach(v => v.classList.add('hidden'));
  \( (`# \){id}`).classList.remove('hidden');
}

function showGame(id) {
  $('#lobby').classList.add('hidden'); \]('.game-screen').forEach(g => g.classList.add('hidden'));
  \( (`#game- \){id}`).classList.remove('hidden');
}

function showLobby() {
  \[ ('.game-screen').forEach(g => g.classList.add('hidden'));
  $('#lobby').classList.remove('hidden');
}

// ========== PERSISTENCE ==========
function loadState() {
  const saved = localStorage.getItem('dostedWays');
  if (saved) {
    const data = JSON.parse(saved);
    state.user = data.user;
    state.subscribed = data.subscribed;
    state.chips = data.chips ?? 1000;
  }
}

function saveState() {
  localStorage.setItem('dostedWays', JSON.stringify({
    user: state.user,
    subscribed: state.subscribed,
    chips: state.chips
  }));
}

function updateChipsUI() {
  $('#chip-display').textContent = `🪙 ${state.chips.toLocaleString()}`;
  const rc = $('#roulette-chips');
  const sc = $('#slots-chips');
  if (rc) rc.textContent = state.chips.toLocaleString();
  if (sc) sc.textContent = state.chips.toLocaleString();
}

// ========== AUTH ==========
function initAuth() {
  loadState();
  if (!state.user) {
    showView('login-view');
  } else if (!state.subscribed) {
    showView('subscription-view');
  } else {
    enterApp();
  }
}

function enterApp() {
  showView('app-view');
  $('#user-display').textContent = state.user.name || state.user.email;
  updateChipsUI();
  showLobby();
}

$('#login-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = $('#login-email').value.trim();
  state.user = { email, name: email.split('@')[0] };
  saveState();
  if (state.subscribed) enterApp();
  else showView('subscription-view');
});

$('#register-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('#reg-name').value.trim();
  const email = $('#reg-email').value.trim();
  state.user = { email, name };
  saveState();
  showView('subscription-view');
});

$('#show-register').addEventListener('click', (e) => {
  e.preventDefault();
  showView('register-view');
});

$('#show-login').addEventListener('click', (e) => {
  e.preventDefault();
  showView('login-view');
});

$('#payment-form').addEventListener('submit', (e) => {
  e.preventDefault();
  // Simulate payment
  state.subscribed = true;
  state.chips = 1000;
  saveState();
  enterApp();
});

function logout() {
  state.user = null;
  state.subscribed = false;
  localStorage.removeItem('dostedWays');
  showView('login-view');
  // reset forms
  $('#login-form').reset();
  $('#register-form').reset();
  $('#payment-form').reset();
}

$('#logout-btn')?.addEventListener('click', logout);
$('#logout-from-sub')?.addEventListener('click', logout);

// ========== NAVIGATION ========== \]('.game-card').forEach(card => {
  card.addEventListener('click', () => {
    const game = card.dataset.game;
    showGame(game);
    if (game === 'roulette' || game === 'slots') updateChipsUI();
  });
});

\[ ('[data-back]').forEach(btn => {
  btn.addEventListener('click', showLobby);
});

// ========== SPIN THE BOTTLE ==========
const bottleOptions = ['Kiss', 'Dare', 'Truth', 'Drink', 'Skip', 'Wild'];
$('#spin-bottle-btn').addEventListener('click', () => {
  if (state.bottleSpinning) return;
  state.bottleSpinning = true;
  const bottle = $('#bottle');
  const result = $('#bottle-result');
  result.textContent = 'Spinning...';

  // random full rotations + landing angle
  const spins = 4 + Math.random() * 3;
  const angle = spins * 360 + Math.random() * 360;
  bottle.style.transform = `rotate(${angle}deg)`;

  setTimeout(() => {
    // map angle to option (0 = top)
    const normalized = ((angle % 360) + 360) % 360;
    // options are at 0, 60, 120... but pointer is at top
    // bottle points with the neck, so we take opposite of rotation-ish
    const index = Math.floor(((360 - (normalized % 360) + 30) % 360) / 60) % 6;
    result.textContent = `Result: ${bottleOptions[index]}!`;
    state.bottleSpinning = false;
  }, 4200);
});

// ========== CARD SHUFFLE ==========
const suits = ['♠', '♥', '♦', '♣'];
const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
let deck = [];

function createDeck() {
  deck = [];
  for (const s of suits) {
    for (const r of ranks) {
      deck.push({ rank: r, suit: s, red: s === '♥' || s === '♦' });
    }
  }
}

function shuffleDeck() {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
}

$('#shuffle-btn').addEventListener('click', () => {
  createDeck();
  shuffleDeck();
  $('#drawn-cards').innerHTML = '';
  $('#cards-result').textContent = 'Deck shuffled. Ready to draw!';
  $('#draw-btn').disabled = false;
});

$('#draw-btn').addEventListener('click', () => {
  if (deck.length < 3) {
    $('#cards-result').textContent = 'Not enough cards. Shuffle again.';
    return;
  }
  const drawn = [deck.pop(), deck.pop(), deck.pop()];
  const container = $('#drawn-cards');
  container.innerHTML = '';
  drawn.forEach((c, i) => {
    setTimeout(() => {
      const el = document.createElement('div');
      el.className = `playing-card ${c.red ? 'red' : ''}`;
      el.innerHTML = `<div>\( {c.rank}</div><div class="suit"> \){c.suit}</div>`;
      container.appendChild(el);
    }, i * 150);
  });

  // simple fun result
  const values = drawn.map(c => {
    if (c.rank === 'A') return 14;
    if (c.rank === 'K') return 13;
    if (c.rank === 'Q') return 12;
    if (c.rank === 'J') return 11;
    return parseInt(c.rank) || 0;
  });
  const sum = values.reduce((a, b) => a + b, 0);
  setTimeout(() => {
    let msg = `Total value: ${sum}`;
    if (sum >= 30) msg += ' — Strong hand!';
    else if (sum <= 15) msg += ' — Tough luck...';
    else msg += ' — Decent draw.';
    $('#cards-result').textContent = msg;
  }, 500);
});

// ========== ROULETTE ==========
let selectedColor = null;
let selectedAmount = 0; \]('.bet-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    \[ ('.bet-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedColor = btn.dataset.bet;
    updateBetDisplay();
  });
}); \]('.chip-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    \[ ('.chip-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedAmount = parseInt(btn.dataset.amount);
    updateBetDisplay();
  });
});

function updateBetDisplay() {
  const label = selectedColor && selectedAmount
    ? `${selectedAmount} on ${selectedColor.toUpperCase()}`
    : 'None';
  $('#current-bet').textContent = label;
  $('#spin-roulette-btn').disabled = !(selectedColor && selectedAmount && selectedAmount <= state.chips);
}

$('#spin-roulette-btn').addEventListener('click', () => {
  if (state.rouletteSpinning || !selectedColor || !selectedAmount) return;
  if (selectedAmount > state.chips) return;

  state.rouletteSpinning = true;
  state.chips -= selectedAmount;
  saveState();
  updateChipsUI();

  const wheel = $('#roulette-wheel');
  const resultEl = $('#roulette-result');
  resultEl.textContent = 'Spinning...';

  // 37 pockets: 0 green, 1-36 red/black alternating-ish
  const outcome = Math.floor(Math.random() * 37); // 0-36
  const isGreen = outcome === 0;
  const isRed = !isGreen && outcome % 2 === 1; // simplified
  const color = isGreen ? 'green' : (isRed ? 'red' : 'black');

  const spins = 5 + Math.random() * 3;
  const angle = spins * 360 + (outcome * (360 / 37));
  wheel.style.transform = `rotate(${angle}deg)`;

  setTimeout(() => {
    let win = false;
    let payout = 0;
    if (selectedColor === 'green' && isGreen) {
      win = true;
      payout = selectedAmount * 14;
    } else if (selectedColor === color && !isGreen) {
      win = true;
      payout = selectedAmount * 2;
    }

    if (win) {
      state.chips += payout;
      resultEl.textContent = `Hit \( {outcome} ( \){color})! You won ${payout} chips!`;
    } else {
      resultEl.textContent = `Hit \( {outcome} ( \){color}). Better luck next time.`;
    }
    saveState();
    updateChipsUI();
    state.rouletteSpinning = false;
    // reset selection partially
    selectedColor = null;
    selectedAmount = 0; \]('.bet-btn, .chip-btn').forEach(b => b.classList.remove('selected'));
    updateBetDisplay();
  }, 5200);
});

// ========== SLOTS ==========
const slotSymbols = ['🍒', '🍋', '🔔', '💎', '7️⃣', '⭐'];
const reelEls = [$('#reel1 .symbols'), $('#reel2 .symbols'), $('#reel3 .symbols')];

function populateReels() {
  reelEls.forEach(reel => {
    reel.innerHTML = '';
    // many symbols for spinning effect
    for (let i = 0; i < 20; i++) {
      const s = document.createElement('div');
      s.className = 'symbol';
      s.textContent = slotSymbols[Math.floor(Math.random() * slotSymbols.length)];
      reel.appendChild(s);
    }
  });
}

populateReels();

$('#spin-slots-btn').addEventListener('click', () => {
  if (state.slotsSpinning) return;
  if (state.chips < 10) {
    $('#slots-result').textContent = 'Not enough chips (need 10)';
    return;
  }

  state.slotsSpinning = true;
  state.chips -= 10;
  saveState();
  updateChipsUI();
  $('#slots-result').textContent = 'Good luck...';

  // re-populate for new random
  populateReels();

  const results = [];
  const durations = [1800, 2400, 3000];

  reelEls.forEach((reel, i) => {
    const finalIndex = 10 + Math.floor(Math.random() * 6);
    results.push(reel.children[finalIndex].textContent);

    // animate by changing transform
    let pos = 0;
    const start = performance.now();
    function animate(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / durations[i], 1);
      // ease out
      const ease = 1 - Math.pow(1 - progress, 3);
      pos = ease * finalIndex * 110;
      reel.style.transform = `translateY(-${pos}px)`;
      if (progress < 1) requestAnimationFrame(animate);
      else if (i === 2) {
        // all done
        evaluateSlots(results);
        state.slotsSpinning = false;
      }
    }
    requestAnimationFrame(animate);
  });
});

function evaluateSlots(results) {
  const [a, b, c] = results;
  let win = 0;
  let msg = '';

  if (a === b && b === c) {
    if (a === '7️⃣') { win = 200; msg = 'JACKPOT!!! Triple 7s!'; }
    else if (a === '💎') { win = 100; msg = 'Triple Diamonds! Huge win!'; }
    else { win = 50; msg = `Triple ${a}! Nice!`; }
  } else if (a === b || b === c || a === c) {
    win = 15;
    msg = 'Two of a kind! Small win.';
  } else {
    msg = 'No match. Try again!';
  }

  if (win > 0) {
    state.chips += win;
    saveState();
    updateChipsUI();
  }
  \( ('#slots-result').textContent = msg + (win ? ` + \){win} chips` : '');
}

// ========== INIT ==========
initAuth();

// Card number formatting (cosmetic)
$('#card-number')?.addEventListener('input', (e) => {
  let v = e.target.value.replace(/\D/g, '').slice(0, 16);
  e.target.value = v.replace(/(.{4})/g, '$1 ').trim();
});
$('#card-expiry')?.addEventListener('input', (e) => {
  let v = e.target.value.replace(/\D/g, '').slice(0, 4);
  if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2);
  e.target.value = v;
});