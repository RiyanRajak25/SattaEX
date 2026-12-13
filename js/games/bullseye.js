/* ═══ BULLSEYE ARCHERY ═══ */
async function startBull() {
  BullFee = checkFee('bull'); if (!BullFee) return
  await deductFee(BullFee)
  BullScore = 0; BullArrows = 5; BullActive = true; BullWindPos = 50; BullPower = 0; BullWindDir = rnd(0, 1) ? 1 : -1; BullPowerDir = 1; bullHits = []
  g('bull-setup').style.display = 'none'; g('bull-game').style.display = 'block'
  g('bull-result').style.display = 'none'; g('bull-result').innerHTML = ''
  g('bull-arrow').textContent = 5; g('bull-score-hud').textContent = 0; g('bull-last').textContent = '—'
  g('bull-score-display').textContent = ''
  drawTarget(); animateBull()
}
function drawTarget(hits) {
  const cv = g('bull-cv'), ctx = cv.getContext('2d'), cx = 110, cy = 110, r = 105
  ctx.clearRect(0, 0, 220, 220)
  const rings = [{ r: r, c: '#b91c1c' }, { r: r * .8, c: '#dc2626' }, { r: r * .6, c: '#f97316' }, { r: r * .4, c: '#22c55e' }, { r: r * .2, c: '#f5c842' }]
  rings.forEach(ring => { ctx.beginPath(); ctx.arc(cx, cy, ring.r, 0, Math.PI * 2); ctx.fillStyle = ring.c; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = 1; ctx.stroke() })
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, 220); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(220, cy); ctx.stroke()
  if (hits) hits.forEach(h => { ctx.beginPath(); ctx.arc(h.x, h.y, 5, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.stroke() })
}
function animateBull() {
  if (!BullActive) return
  BullWindPos += BullWindDir * rnd(1, 3) * 0.5
  if (BullWindPos >= 90 || BullWindPos <= 10) BullWindDir *= -1
  BullPower += BullPowerDir * 2.5
  if (BullPower >= 100) BullPowerDir = -1
  if (BullPower <= 0) BullPowerDir = 1
  const windEl = g('wind-ind'); if (windEl) windEl.style.left = BullWindPos + '%'
  const powEl = g('power-fill'); if (powEl) { powEl.style.width = BullPower + '%'; powEl.className = 'power-fill ' + (BullPower < 40 ? 'pow-low' : BullPower < 70 ? 'pow-mid' : 'pow-high') }
  const windStr = BullWindPos < 30 ? '⬅️ Strong Left' : BullWindPos < 45 ? '⬅️ Slight Left' : BullWindPos < 55 ? '✅ Calm!' : BullWindPos < 70 ? '➡️ Slight Right' : '➡️ Strong Right'
  const wl = g('wind-lbl'); if (wl) wl.textContent = windStr
  BullAnimFrame = requestAnimationFrame(animateBull)
}
function shootArrow() {
  if (!BullActive || BullArrows <= 0) return
  cancelAnimationFrame(BullAnimFrame)
  const windDev = Math.abs(BullWindPos - 50) / 50, powerScore = BullPower / 100
  const rngVariance = rndF(-0.15, 0.15)
  const accuracy = Math.max(0, Math.min(1, powerScore * (1 - windDev * 0.8) + rngVariance))
  const pts = Math.floor(accuracy * 100)
  BullScore += pts; BullArrows--
  const cx = 110, cy = 110, spread = 105 * (1 - accuracy)
  const hx = cx + rndF(-spread, spread), hy = cy + rndF(-spread, spread)
  bullHits.push({ x: hx, y: hy }); drawTarget(bullHits)
  const ring = pts >= 85 ? '🟡 Bullseye!' : pts >= 65 ? '🟢 Inner Ring' : pts >= 45 ? '🟠 Middle Ring' : pts >= 25 ? '🔴 Outer Ring' : '⬛ Miss!'
  g('bull-last').textContent = `${pts}pts`; g('bull-score-hud').textContent = BullScore; g('bull-score-display').textContent = `${ring} +${pts}pts`; g('bull-arrow').textContent = BullArrows
  if (BullArrows <= 0) { setTimeout(() => endBull(), 600); return }
  setTimeout(() => { if (BullActive) animateBull() }, 300)
}
async function endBull() {
  BullActive = false; cancelAnimationFrame(BullAnimFrame)
  const mult = BullScore >= 400 ? 2.4 : BullScore >= 280 ? 1.5 : BullScore >= 150 ? 1.1 : 0
  const payout = Math.floor(BullFee * mult), result = mult >= 1.5 ? 'win' : mult > 0 ? 'ok' : 'loss'
  await finishGame('bullseye', 'Bullseye Archery', BullFee, payout, result, `Score: ${BullScore}/500 pts — ×${mult}`)
  const emoji = result === 'win' ? '🎯' : result === 'ok' ? '🏹' : '😬'
  const title = result === 'win' ? `${BullScore}pts — Sharp Shooter!` : result === 'ok' ? `${BullScore}pts — Good Aim!` : `${BullScore}pts — Keep Practising!`
  g('bull-game').style.display = 'none'; g('bull-result').style.display = 'block'; bullHits = []
  g('bull-result').innerHTML = buildResult('bull', emoji, title, result, BullFee, payout, `Total: <strong>${BullScore}/500 pts</strong> across 5 arrows. Multiplier: ×${mult}`, "resetModal('bull')")
}
