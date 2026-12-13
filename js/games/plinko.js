/* ═══ PLINKO ═══ */
const PMULTS = {
  low: [5.6, 2.1, 1.1, 1.0, 0.5, 1.0, 1.1, 2.1, 5.6],
  mid: [13, 3, 1.3, 0.7, 0.4, 0.7, 1.3, 3, 13],
  high: [29, 4, 1.5, 0.3, 0.2, 0.3, 1.5, 4, 29]
}
const PCOLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#22c55e', '#22c55e', '#eab308', '#f97316', '#ef4444']

function openPlinko() { PlinkoActive = false; g('plinko-ov').classList.add('on'); drawPlinko(-1); renderPlinkoSlots(-1) }
function closePlinko() { g('plinko-ov').classList.remove('on') }
function setRisk(r) { PlinkoRisk = r; ['low', 'mid', 'high'].forEach(x => g('risk-' + x).classList.toggle('on', x === r)); renderPlinkoSlots(-1) }
function psa(n) { g('plinko-amt').value = n; document.querySelectorAll('#plinko-ov .qa').forEach(b => b.classList.toggle('on', parseInt(b.textContent) === n)) }

function drawPlinko(lit) {
  const cv = g('plinko-cv'), ctx = cv.getContext('2d'), W = 340, H = 280, rows = 8, pegR = 5
  cv.width = W; cv.height = H
  ctx.clearRect(0, 0, W, H)
  for (let r = 0; r < rows; r++) {
    const n = r + 3; const yp = 30 + (r * (H - 80) / rows)
    for (let c = 0; c < n; c++) {
      const xp = W / 2 - (n - 1) * 18 + c * 36
      ctx.beginPath(); ctx.arc(xp, yp, pegR, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(245,200,66,0.65)'; ctx.fill()
    }
  }
}
function renderPlinkoSlots(lit) {
  const mults = PMULTS[PlinkoRisk]
  g('plinko-slots').innerHTML = mults.map((m, i) => {
    const cls = lit === i ? (m > 1 ? 'lit-win' : 'lit-loss') : '';
    return `<div class="plinko-slot ${cls}" style="color:${PCOLORS[i]}">${m}×</div>`
  }).join('')
}
async function dropPlinko() {
  if (PlinkoActive) return
  const amt = parseFloat(g('plinko-amt').value); if (!amt || amt <= 0) return toast('Enter bet amount!', 'e')
  if (amt > parseFloat(U.balance)) return toast('Not enough tokens!', 'e')
  PlinkoActive = true; g('plinko-btn').disabled = true
  await deductStake(amt)
  let pos = 0; const path = []
  for (let r = 0; r < 8; r++) { const d = Math.random() < 0.5 ? 0 : 1; path.push(d); pos += d }
  const mults = PMULTS[PlinkoRisk], mult = mults[pos]
  const pay = Math.floor(amt * mult)
  const won = mult >= 1
  animatePlinko(path, pos, async () => {
    renderPlinkoSlots(pos)
    await settleStakeRound('plinko', 'Plinko', amt, pay, won, `Ball landed slot ${pos + 1} (×${mult})`)
    g('plinko-btn').style.display = 'none'
    g('plinko-result').style.display = 'block'
    const profit = pay - amt
    g('plinko-result').innerHTML = buildResult('plinko', won ? '🎳' : '😬', `${mult}× — ${profit >= 0 ? 'Win!' : 'Loss'}`, won ? 'win' : 'loss', amt, pay, `Ball landed on <strong>${mult}×</strong> (slot ${pos + 1}${profit >= 0 ? '' : ' — so close!'})`, `resetPlinko()`)
    PlinkoActive = false
  })
}
function animatePlinko(path, finalPos, cb) {
  const cv = g('plinko-cv'), ctx = cv.getContext('2d'), W = 340, H = 280, rows = 8
  let row = 0, col = 0
  function step() {
    ctx.clearRect(0, 0, W, H)
    for (let r = 0; r < rows; r++) { const n = r + 3; const yp = 30 + (r * (H - 80) / rows); for (let c = 0; c < n; c++) { const xp = W / 2 - (n - 1) * 18 + c * 36; ctx.beginPath(); ctx.arc(xp, yp, 5, 0, Math.PI * 2); ctx.fillStyle = 'rgba(245,200,66,0.65)'; ctx.fill() } }
    const curRow = Math.min(row, rows - 1)
    const yp = row < rows ? (30 + (row * (H - 80) / rows)) : (H - 65)
    const xp = W / 2 - (curRow) * 18 + col * 36
    ctx.beginPath(); ctx.arc(xp, yp, 9, 0, Math.PI * 2)
    ctx.fillStyle = '#f5c842'; ctx.shadowColor = '#f5c842'; ctx.shadowBlur = 14; ctx.fill(); ctx.shadowBlur = 0
    row++
    if (row < rows) col += path[row - 1] || 0
    if (row <= rows) setTimeout(step, 110); else setTimeout(cb, 180)
  }
  step()
}
function resetPlinko() {
  g('plinko-result').style.display = 'none'; g('plinko-result').innerHTML = ''
  g('plinko-btn').style.display = 'block'; g('plinko-btn').disabled = false
  document.querySelectorAll('.plinko-slot').forEach(s => s.className = 'plinko-slot')
  drawPlinko(-1); renderPlinkoSlots(-1)
}
