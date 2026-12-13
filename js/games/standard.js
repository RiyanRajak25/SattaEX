/* ═══ STANDARD DB GAMES (bet_events table) ═══ */
function openStd(eid) {
  CE = EVS.find(e => e.id === eid); if (!CE) return; SO = null
  g('std-title').textContent = '🎰 ' + CE.title; g('std-desc').textContent = CE.description || ''
  g('std-opts').innerHTML = CE.options.map((o, i) => `<div class="bopt" id="so${i}" onclick="pickStdOpt(${i})"><div class="oe" style="font-size:26px;margin-bottom:6px">${esc(o.emoji || '🎰')}</div><div class="ol">${esc(o.label)}</div><div class="om" style="font-size:12px;color:var(--win);font-weight:800;margin-top:4px">×${parseFloat(o.multiplier).toFixed(2)}</div></div>`).join('')
  g('std-amt').value = ''; g('std-pv').textContent = '—'
  document.querySelectorAll('#std-ov .qa').forEach(b => b.classList.remove('on'))
  g('std-bv').style.display = 'block'; g('std-rv').style.display = 'none'; g('std-ov').classList.add('on')
}
function closeStd() { g('std-ov').classList.remove('on') }
function pickStdOpt(i) { SO = i; document.querySelectorAll('.bopt').forEach((el, idx) => el.classList.toggle('sel', idx === i)); stdcp() }
function stdsa(n) { g('std-amt').value = n; document.querySelectorAll('#std-ov .qa').forEach(b => b.classList.toggle('on', parseInt(b.textContent) === n)); stdcp() }
function stdcp() { const a = parseFloat(g('std-amt').value); g('std-pv').textContent = (!isNaN(a) && a > 0 && SO !== null) ? fmt(Math.floor(a * CE.options[SO].multiplier)) + ' 🪙' : '—' }

async function placeStdBet() {
  if (SO === null) return toast('Pick an option!', 'e')
  const amt = parseFloat(g('std-amt').value); if (!amt || amt <= 0) return toast('Enter amount!', 'e')
  if (amt > parseFloat(U.balance)) return toast('Not enough tokens!', 'e')
  const btn = g('std-pb'); btn.disabled = true; btn.textContent = 'Rolling…'
  const opt = CE.options[SO]
  const winIdx = Math.floor(Math.random() * CE.options.length)
  const winOpt = CE.options[winIdx]
  const isCorrect = winIdx === SO
  const pay = isCorrect ? Math.floor(amt * opt.multiplier) : 0
  await deductStake(amt)
  await settleStakeRound('standard', CE.title, amt, pay, isCorrect, `Picked: ${opt.label} | Result: ${winOpt.label}`)
  g('std-bv').style.display = 'none'; g('std-rv').style.display = 'block'
  const e = g('std-re'); e.className = 're'; void e.offsetWidth; e.className = 're pop'
  e.textContent = winOpt.emoji || '🎰'
  g('std-rt').textContent = isCorrect ? `✅ ${winOpt.label} — Win!` : `❌ ${winOpt.label} — Loss`
  g('std-rt').className = `rt ${isCorrect ? 'win' : 'loss'}`
  const nb = parseFloat(U.balance)
  g('std-ri').textContent = isCorrect ? `+${fmt(pay - amt)} tokens! Balance: ${fmt(nb)} 🪙` : `Lost ${fmt(amt)} tokens. Balance: ${fmt(nb)} 🪙`
  if (isCorrect) toast(`🎉 ${winOpt.label} — +${fmt(pay - amt)} tokens!`, 's')
  else toast(`💸 Result: ${winOpt.label} — lost ${fmt(amt)}`, 'e')
  btn.disabled = false; btn.textContent = '🎰 Place Bet'
}
