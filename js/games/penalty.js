/* ═══ PENALTY KICK ═══ */
const GOAL_POS = [{ x: '16%', y: '10%' }, { x: '50%', y: '10%' }, { x: '84%', y: '10%' }, { x: '16%', y: '40%' }, { x: '50%', y: '40%' }, { x: '84%', y: '40%' }]
async function startPen() {
  PenFee = checkFee('pen'); if (!PenFee) return
  await deductFee(PenFee)
  g('pen-setup').style.display = 'none'
  g('pen-result').style.display = 'none'; g('pen-result').innerHTML = ''
  g('pen-game').style.display = 'block'
  g('pen-goalie').style.left = 'calc(50% - 20px)'; g('pen-goalie').style.bottom = '100px'
  g('pen-ball').style.left = '50%'; g('pen-ball').style.bottom = '20px'
  g('pen-msg').textContent = 'Where will you shoot?'; g('pen-msg').style.color = 'var(--text)'
}
function shootPen(zone) {
  if (g('pen-msg').textContent !== 'Where will you shoot?') return
  g('pen-msg').textContent = 'Shooting...'

  // House Edge: 40% win × 1.9x payout = 0.76 → ~24% house edge
  const isSaved = Math.random() < 0.60
  let goalieZone = isSaved ? zone : rnd(1, 6)
  if (goalieZone === zone && !isSaved) { goalieZone = (zone % 6) + 1 } // miss goalie

  const bPos = GOAL_POS[zone - 1], gPos = GOAL_POS[goalieZone - 1]
  g('pen-ball').style.left = bPos.x; g('pen-ball').style.bottom = 'calc(100% - 20px - ' + (parseInt(bPos.y) * 2) + 'px)'
  g('pen-goalie').style.left = `calc(${gPos.x} - 20px)`
  g('pen-goalie').style.bottom = parseInt(gPos.y) > 20 ? '80px' : '110px'

  setTimeout(() => {
    const win = !isSaved; const pay = win ? Math.floor(PenFee * 1.9) : 0
    g('pen-msg').textContent = win ? 'GOAL!' : 'SAVED!'
    g('pen-msg').style.color = win ? 'var(--win)' : 'var(--loss)'
    setTimeout(() => {
      finishGame('penalty', 'Penalty Kick', PenFee, pay, win ? 'win' : 'loss', `Shot to zone ${zone}`).then(() => {
        g('pen-game').style.display = 'none'; g('pen-result').style.display = 'block'
        g('pen-result').innerHTML = buildResult('pen', '⚽', win ? 'GOAL!' : 'SAVED', win ? 'win' : 'loss', PenFee, pay, win ? 'Great shot!' : 'The Goalie read your mind.', "startPen()")
      })
    }, 1000)
  }, 400)
}
