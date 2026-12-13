/* ═══ SPIN WHEEL ═══ */
// 54 segments with varied multipliers including losses (0.0, 0.2, 0.5) to maintain house edge
const WSEGS = [0.0, 1.2, 2, 0.5, 1.2, 0.0, 3, 1.2, 0.5, 1.2, 2, 0.5, 1.2, 0.2, 5, 1.2, 0.5, 1.2, 2, 0.0, 1.2, 0.5, 1.2, 3, 0.5, 1.2, 2, 0.2, 1.2, 0.5, 50, 1.2, 0.0, 1.2, 2, 0.5, 1.2, 3, 0.0, 1.2, 0.5, 2, 1.2, 0.2, 1.2, 0.5, 5, 1.2, 0.5, 1.2, 2, 0.5, 1.2, 0.0]

function openWheel() { drawWheel(WheelAngle); g('wheel-res').textContent = 'Spin to win!'; g('wheel-res').style.color = 'var(--gold)'; g('wheel-ov').classList.add('on') }
function closeWheel() { if (WheelSpinning && !confirm('Quit?')) return; WheelSpinning = false; g('wheel-ov').classList.remove('on') }
function wsa(n) { g('wheel-amt').value = n; document.querySelectorAll('#wheel-ov .qa').forEach(b => b.classList.toggle('on', parseInt(b.textContent) === n)) }

function drawWheel(angle) {
  const cv = g('wheel-cv'), ctx = cv.getContext('2d'), cx = 130, cy = 130, r = 125
  ctx.clearRect(0, 0, 260, 260)
  const segAngle = (Math.PI * 2) / WSEGS.length
  WSEGS.forEach((m, i) => {
    const sa = angle + i * segAngle, ea = sa + segAngle
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, sa, ea); ctx.closePath()
    ctx.fillStyle = m >= 10 ? '#f5c842' : m >= 5 ? '#22c55e' : m >= 3 ? '#3b82f6' : m >= 2 ? '#a855f7' : m >= 1.5 ? '#1e2330' : '#171b24'
    ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 1; ctx.stroke()
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(sa + segAngle / 2)
    ctx.textAlign = 'right'; ctx.fillStyle = '#fff'; ctx.font = `bold ${m >= 10 ? '13' : '10'}px Inter`
    ctx.fillText(m + '×', r - 7, 4); ctx.restore()
  })
  ctx.beginPath(); ctx.arc(cx, cy, 16, 0, Math.PI * 2); ctx.fillStyle = '#0a0b0f'; ctx.fill()
  ctx.strokeStyle = '#f5c842'; ctx.lineWidth = 2.5; ctx.stroke()
}

async function spinWheel() {
  if (WheelSpinning) return
  const amt = parseFloat(g('wheel-amt').value); if (!amt || amt <= 0) return toast('Enter amount!', 'e')
  if (amt > parseFloat(U.balance)) return toast('Not enough tokens!', 'e')
  WheelSpinning = true; g('wheel-btn').disabled = true; g('wheel-btn').textContent = 'Spinning…'
  g('wheel-res').textContent = '🎡 Spinning…'; g('wheel-res').style.color = 'var(--gold)'
  await deductStake(amt)

  const wi = Math.floor(Math.random() * WSEGS.length)
  const mult = WSEGS[wi]
  const segAngle = (Math.PI * 2) / WSEGS.length
  let restAngle = -Math.PI / 2 - wi * segAngle - segAngle / 2
  restAngle = ((restAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
  const totalRotation = (restAngle - WheelAngle % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) + 8 * Math.PI * 2
  const targetAngle = WheelAngle + totalRotation

  const duration = 4500
  let startTime = null
  const startAngle = WheelAngle
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3) }

  function frame(ts) {
    if (!startTime) startTime = ts
    const elapsed = ts - startTime
    const t = Math.min(1, elapsed / duration)
    const curAngle = startAngle + totalRotation * easeOutCubic(t)
    drawWheel(curAngle)
    if (t < 1) { requestAnimationFrame(frame) }
    else {
      WheelAngle = targetAngle
      drawWheel(WheelAngle)
      WheelSpinning = false; g('wheel-btn').disabled = false; g('wheel-btn').textContent = '🎡 Spin!'
      const pay = Math.floor(amt * mult)
      const won = mult >= 1
      settleStakeRound('spin_wheel', 'Spin Wheel', amt, pay, won, `Landed ${mult}× (segment ${wi + 1})`).then(() => {
        const profit = pay - amt
        const txt = `${mult}× ${mult >= 10 ? '🎊' : mult >= 5 ? '🎉' : mult >= 3 ? '✨' : profit >= 0 ? '👍' : '💸'} — ${profit >= 0 ? '+' + fmt(profit) + ' tokens' : 'Lost ' + fmt(Math.abs(profit)) + ' tokens'}`
        g('wheel-res').textContent = txt; g('wheel-res').style.color = profit >= 0 ? 'var(--win)' : 'var(--loss)'
        if (profit >= 0) toast(`🎡 ${mult}× — +${fmt(profit)} tokens!`, 's')
        else toast(`💸 ${mult}× — lost ${fmt(Math.abs(profit))}`, 'e')
      })
    }
  }
  requestAnimationFrame(frame)
}
