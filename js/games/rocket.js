/* ═══ ROCKET CRASH ═══ */
function setAuto(n) { g('rocket-auto').value = n; document.querySelectorAll('#rocket-ov .qa').forEach(b => b.classList.toggle('on', parseFloat(b.textContent) === n)) }

function genCrashAt() {
  // House edge ~10% (8% instant crash)
  const r = Math.random()
  if (r < 0.08) return 1.00
  return Math.max(1.01, parseFloat((0.90 / r).toFixed(2)))
}

function makeStars() {
  const bg = g('stars-bg'); bg.innerHTML = ''
  for (let i = 0; i < 40; i++) {
    const s = document.createElement('div'); s.className = 'star'
    s.style.cssText = `left:${rnd(0, 100)}%;top:${rnd(0, 100)}%;opacity:${rndF(0.2, 0.9).toFixed(2)}`
    bg.appendChild(s)
  }
}

async function startRocket() {
  const fee = checkFee('rocket'); if (!fee) return
  await deductFee(fee); RocketBet = fee; RocketMult = 1.00; RocketAutoAt = parseFloat(g('rocket-auto').value) || 0; RocketActive = true
  RocketCrashAt = genCrashAt()
  g('rocket-setup').style.display = 'none'; g('rocket-game').style.display = 'block'
  g('rocket-result').style.display = 'none'; g('rocket-result').innerHTML = ''
  g('rocket-mult').className = 'mult-display live'; g('rocket-mult').textContent = '1.00×'; g('crash-label').textContent = 'FLYING'
  g('eject-btn').disabled = false; g('rk-bet').textContent = fmt(fee); g('rk-profit').textContent = '0'
  g('graph-line').style.width = '0%'; g('rocket-icon').textContent = '🚀'; makeStars()
  const rocketEl = g('rocket-icon')
  RocketTimer = setInterval(async () => {
    RocketMult = parseFloat((RocketMult * 1.018).toFixed(2))
    const pct = Math.min(90, (RocketMult - 1) * 15)
    rocketEl.style.bottom = (20 + pct) + 'px'
    g('rocket-mult').textContent = RocketMult.toFixed(2) + '×'
    g('rk-profit').textContent = fmt(Math.floor(RocketBet * RocketMult) - RocketBet)
    g('graph-line').style.width = Math.min(100, (RocketMult - 1) * 20) + '%'
    if (RocketAutoAt > 0 && RocketMult >= RocketAutoAt) { clearInterval(RocketTimer); RocketTimer = null; await rocketEject(); return }
    if (RocketMult >= RocketCrashAt) { clearInterval(RocketTimer); RocketTimer = null; await rocketCrash() }
  }, 100)
}
async function rocketEject() {
  if (!RocketActive) return; RocketActive = false; g('eject-btn').disabled = true
  if (RocketTimer) { clearInterval(RocketTimer); RocketTimer = null }
  const win = Math.floor(RocketBet * RocketMult)
  await finishGame('rocket_crash', 'Rocket Crash', RocketBet, win, 'win', `Ejected at ×${RocketMult.toFixed(2)}`)
  RocketHist.unshift(RocketMult.toFixed(2)); if (RocketHist.length > 8) RocketHist.pop()
  renderRocketHist()
  g('rocket-game').style.display = 'none'; g('rocket-result').style.display = 'block'
  g('rocket-result').innerHTML = buildResult('rocket', '🪂', `Ejected at ×${RocketMult.toFixed(2)}!`, 'win', RocketBet, win, `Smart ejection at ×${RocketMult.toFixed(2)} — rocket crashed at ×${RocketCrashAt.toFixed(2)}.`, "resetModal('rocket')")
}
async function rocketCrash() {
  if (!RocketActive) return; RocketActive = false; g('eject-btn').disabled = true
  g('rocket-mult').className = 'mult-display crashed'; g('rocket-mult').textContent = RocketCrashAt.toFixed(2) + '×'
  g('crash-label').textContent = '💥 CRASHED!'; g('rocket-icon').textContent = '💥'
  await finishGame('rocket_crash', 'Rocket Crash', RocketBet, 0, 'loss', `Crashed at ×${RocketCrashAt.toFixed(2)}`)
  RocketHist.unshift(RocketCrashAt.toFixed(2)); if (RocketHist.length > 8) RocketHist.pop()
  renderRocketHist()
  setTimeout(() => {
    g('rocket-game').style.display = 'none'; g('rocket-result').style.display = 'block'
    g('rocket-result').innerHTML = buildResult('rocket', '💥', `Crashed at ×${RocketCrashAt.toFixed(2)}`, 'loss', RocketBet, 0, `The rocket crashed at ×${RocketCrashAt.toFixed(2)}!`, "resetModal('rocket')")
  }, 900)
}
function renderRocketHist() {
  const el = g('crash-hist-setup')
  if (el) el.innerHTML = RocketHist.map(m => { const v = parseFloat(m); const cls = v < 1.5 ? 'lo' : v < 3 ? 'mid' : 'hi'; return `<span class="ch-pill ${cls}">${m}×</span>` }).join('')
}
