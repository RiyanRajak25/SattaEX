/* ═══ ADVANCED DICE ═══ */
function openAdice() { DiceDir = 'over'; DiceTarget = 50; updateAdice(); g('adice-ov').classList.add('on') }
function closeAdice() { g('adice-ov').classList.remove('on') }
function adsa(n) { g('adice-amt').value = n; document.querySelectorAll('#adice-ov .qa').forEach(b => b.classList.toggle('on', parseInt(b.textContent) === n)); updateAdice() }
function setDiceDir(d) {
  DiceDir = d
  g('dir-over').classList.toggle('sel', d === 'over'); g('dir-under').classList.toggle('sel', d === 'under')
  g('dir-over').classList.toggle('over', true); g('dir-under').classList.toggle('under', true)
  updateAdice()
}
function updateAdice() {
  DiceTarget = parseInt(g('adice-slider').value); g('adice-tv').textContent = DiceTarget
  g('dir-label').textContent = DiceDir === 'over' ? `Roll Over ${DiceTarget}:` : `Roll Under ${DiceTarget}:`
  const chance = DiceDir === 'over' ? (100 - DiceTarget) : (DiceTarget - 1)
  const mult = parseFloat((92 / Math.max(chance, 1)).toFixed(4))
  g('adice-chance').textContent = chance + '%'; g('adice-mult').textContent = mult.toFixed(2) + '×'
  const amt = parseFloat(g('adice-amt').value)
  g('adice-pay').textContent = (!isNaN(amt) && amt > 0) ? fmt(Math.floor(amt * mult)) + ' 🪙' : '—'
  g('adice-fill').style.width = DiceTarget + '%'
  g('adice-fill').className = `dice-fill ${DiceDir === 'over' ? 'over' : 'under'}`
}
async function rollAdice() {
  const amt = parseFloat(g('adice-amt').value); if (!amt || amt <= 0) return toast('Enter amount!', 'e')
  if (amt > parseFloat(U.balance)) return toast('Not enough tokens!', 'e')
  const btn = g('adice-btn'); btn.disabled = true; btn.textContent = 'Rolling…'
  await deductStake(amt)
  const numEl = g('adice-num'); let cycles = 0
  const animInt = setInterval(() => { numEl.textContent = rnd(1, 100); cycles++ }, 60)
  await delay(500)
  clearInterval(animInt)
  const roll = rnd(1, 100)
  const chance = DiceDir === 'over' ? (100 - DiceTarget) : (DiceTarget - 1)
  const mult = parseFloat((92 / Math.max(chance, 1)).toFixed(4))
  const won = DiceDir === 'over' ? roll > DiceTarget : roll < DiceTarget
  const pay = won ? Math.floor(amt * mult) : 0
  numEl.textContent = roll; numEl.className = `adice-num ${won ? 'over' : 'under'}`
  g('adice-msg').textContent = won ? `✅ ${DiceDir === 'over' ? roll + ' > ' + DiceTarget : roll + ' < ' + DiceTarget} — You win!` : `❌ ${DiceDir === 'over' ? roll + ' ≤ ' + DiceTarget : roll + ' ≥ ' + DiceTarget} — You lose!`
  await settleStakeRound('adv_dice', 'Advanced Dice', amt, pay, won, `${DiceDir} ${DiceTarget} — rolled ${roll} (×${mult.toFixed(2)})`)
  if (won) toast(`🎉 Rolled ${roll} — +${fmt(pay - amt)} tokens!`, 's')
  else toast(`💸 Rolled ${roll} — lost ${fmt(amt)} tokens`, 'e')
  btn.disabled = false; btn.textContent = '🎲 Roll Dice'
}
