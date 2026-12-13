/* ═══ ANDAR BAHAR ═══ */
const SUITS = ['♠️', '♥️', '♦️', '♣️']
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
function makeDeck() { const d = []; for (const s of SUITS) for (const r of RANKS) d.push({ r, s, red: s === '♥️' || s === '♦️' }); return d }
function shuffle(d) { for (let i = d.length - 1; i > 0; i--) { const j = rnd(0, i); [d[i], d[j]] = [d[j], d[i]] }; return d }

async function startAB() {
  AbFee = checkFee('ab'); if (!AbFee) return
  await deductFee(AbFee)
  AbDeck = shuffle(makeDeck()); AbAndar = []; AbBahar = []; AbSide = null; AbActive = true; AbDealing = false
  AbJoker = AbDeck.shift()
  const jCard = g('ab-joker-card')
  jCard.className = 'ab-card ' + (AbJoker.red ? 'red' : 'black')
  jCard.textContent = AbJoker.r + (AbJoker.red ? '🔴' : '⬛')
  g('ab-andar-cards').innerHTML = ''; g('ab-bahar-cards').innerHTML = ''
  g('ab-andar-pile').className = 'ab-pile'; g('ab-bahar-pile').className = 'ab-pile'
  g('ab-status').textContent = 'Choose Andar or Bahar — then deal!'
  g('ab-side-btns').style.display = 'grid'; g('deal-btn').disabled = true
  g('ab-setup').style.display = 'none'; g('ab-game').style.display = 'block'
}
function pickSide(side) {
  AbSide = side
  g('ab-andar-pile').className = 'ab-pile' + (side === 'andar' ? ' chosen' : '')
  g('ab-bahar-pile').className = 'ab-pile' + (side === 'bahar' ? ' chosen' : '')
  document.querySelectorAll('.ab-side-btn').forEach(b => b.classList.remove('chosen'))
  document.querySelector(`.ab-side-btn.${side}`).classList.add('chosen')
  g('deal-btn').disabled = false
  g('ab-status').textContent = `Picked ${side === 'andar' ? '🟢 Andar' : '🔴 Bahar'}! Deal to reveal!`
}
async function dealCards() {
  if (!AbActive || !AbSide || AbDealing) return
  AbDealing = true; g('deal-btn').disabled = true
  let found = false, winner = null, rounds = 0
  while (!found && AbDeck.length > 0 && rounds < 52) {
    rounds++
    if (AbDeck.length > 0) {
      const c = AbDeck.shift(); AbAndar.push(c); addAbCard('ab-andar-cards', c); await delay(250)
      if (c.r === AbJoker.r) { found = true; winner = 'andar'; break }
    }
    if (!found && AbDeck.length > 0) {
      const c = AbDeck.shift(); AbBahar.push(c); addAbCard('ab-bahar-cards', c); await delay(250)
      if (c.r === AbJoker.r) { found = true; winner = 'bahar'; break }
    }
  }
  if (!found) winner = Math.random() < 0.5 ? 'andar' : 'bahar'
  const won = winner === AbSide
  const payout = won ? Math.floor(AbFee * 1.92) : 0
  g(`ab-${winner}-pile`).classList.add('winner')
  g('ab-status').textContent = won ? `✅ ${winner.toUpperCase()} wins! Correct!` : `❌ ${winner.toUpperCase()} wins! Wrong side.`
  g('ab-side-btns').style.display = 'none'; AbActive = false
  await delay(700)
  await finishGame('andar_bahar', 'Andar Bahar', AbFee, payout, won ? 'win' : 'loss', `${winner.toUpperCase()} matched joker (${AbJoker.r}) after ${rounds} cards`)
  g('ab-game').style.display = 'none'; g('ab-result').style.display = 'block'
  g('ab-result').innerHTML = buildResult('ab', won ? '🃏' : '😔', won ? 'Correct Side!' : 'Wrong Side', won ? 'win' : 'loss', AbFee, payout, `<strong>${winner.toUpperCase()}</strong> matched the joker (${AbJoker.r}) after ${rounds} cards dealt.`, "resetModal('ab')")
}
function addAbCard(cid, card) {
  const el = document.createElement('div'); el.className = 'ab-mini-card ' + (card.red ? 'red' : 'black'); el.textContent = card.r; g(cid).appendChild(el)
}
