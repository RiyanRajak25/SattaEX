/* ═══ MINESWEEPER ═══ */
const MINE_MULTS = {
  3: [1.00, 1.08, 1.18, 1.30, 1.44, 1.60, 1.78, 1.98, 2.20, 2.45, 2.75, 3.08, 3.45, 3.88, 4.35, 4.90, 5.50, 6.20, 7.00, 7.90, 8.90, 10.00],
  5: [1.00, 1.10, 1.25, 1.45, 1.70, 1.98, 2.35, 2.78, 3.30, 3.95, 4.72, 5.65, 6.80, 8.20, 10.00, 12.20, 14.90, 18.30, 22.60, 28.00],
  7: [1.00, 1.15, 1.40, 1.75, 2.20, 2.80, 3.60, 4.65, 6.05, 7.90, 10.40, 13.75, 18.30, 24.40, 32.80, 44.20, 60.00]
}

function setMines(n) { MineCnt = n; document.querySelectorAll('.mopt').forEach(e => e.classList.remove('on')); g('mopt-' + n).classList.add('on') }
async function startMine() {
  const fee = checkFee('mine'); if (!fee) return
  await deductFee(fee); MineBet = fee; MineMult = 1; MineRevs = 0; MineActive = true
  MineGrid = Array(25).fill('safe'); MineRev = Array(25).fill(false)
  let p = 0; while (p < MineCnt) { const i = rnd(0, 24); if (MineGrid[i] === 'safe') { MineGrid[i] = 'mine'; p++ } }
  g('mine-setup').style.display = 'none'; g('mine-game').style.display = 'block'
  g('mine-result').style.display = 'none'; if (g('mine-result')) g('mine-result').innerHTML = ''
  g('mh-bet').textContent = fmt(MineBet); g('mh-mult').textContent = '×1.00'; g('mh-win').textContent = '0'
  g('mine-co').disabled = true; renderMGrid()
}
function renderMGrid() {
  const grid = g('mgrid'); grid.innerHTML = ''
  for (let i = 0; i < 25; i++) {
    const cell = document.createElement('div')
    cell.className = 'mcell' + (MineRev[i] ? ' rv ' + (MineGrid[i] === 'mine' ? 'rv-mine' : 'rv-safe') : '')
    if (MineRev[i]) cell.textContent = MineGrid[i] === 'mine' ? '💣' : '💎'
    else cell.onclick = () => mineClick(i)
    grid.appendChild(cell)
  }
}
async function mineClick(i) {
  if (!MineActive || MineRev[i]) return; MineRev[i] = true
  const cells = g('mgrid').children
  if (MineGrid[i] === 'mine') {
    MineActive = false; cells[i].className = 'mcell rv rv-mine'; cells[i].textContent = '💣'
    setTimeout(() => {
      for (let j = 0; j < 25; j++) {
        if (MineGrid[j] === 'mine' && !MineRev[j]) { cells[j].className = 'mcell show-mine'; cells[j].textContent = '💣' }
        else if (!MineRev[j]) { cells[j].className = 'mcell show-safe'; cells[j].textContent = '💎' }
      }
    }, 350)
    await finishGame('minesweeper', 'Minesweeper', MineBet, 0, 'loss', `Hit a mine after ${MineRevs} safe tiles`)
    setTimeout(() => {
      g('mine-game').style.display = 'none'; g('mine-result').style.display = 'block'
      g('mine-result').innerHTML = buildResult('mine', '💣', 'BOOM! Mine Hit!', 'loss', MineBet, 0, `You revealed <strong>${MineRevs} safe tiles</strong> before hitting a mine.`, "resetModal('mine')")
    }, 900)
  } else {
    MineRevs++
    const mults = MINE_MULTS[MineCnt]; MineMult = mults[Math.min(MineRevs, mults.length - 1)]
    cells[i].className = 'mcell rv rv-safe'; cells[i].textContent = '💎'
    g('mh-mult').textContent = '×' + MineMult.toFixed(2); g('mh-win').textContent = fmt(Math.floor(MineBet * MineMult))
    g('mine-co').disabled = false
    const remaining = 25 - MineCnt - MineRevs
    g('mine-hint').textContent = `${MineRevs} safe (×${MineMult.toFixed(2)}) — ${remaining} remaining. Cash out?`
    if (remaining === 0) await mineCashout()
  }
}
async function mineCashout() {
  if (!MineActive || MineRevs === 0) return; MineActive = false; g('mine-co').disabled = true
  const win = Math.floor(MineBet * MineMult)
  await finishGame('minesweeper', 'Minesweeper', MineBet, win, 'win', `Cashed out ${MineRevs} safe tiles at ×${MineMult.toFixed(2)}`)
  g('mine-game').style.display = 'none'; g('mine-result').style.display = 'block'
  g('mine-result').innerHTML = buildResult('mine', '💰', `Cashed Out! ×${MineMult.toFixed(2)}`, 'win', MineBet, win, `Revealed <strong>${MineRevs} safe tiles</strong> — cashed out at ×${MineMult.toFixed(2)}.`, "resetModal('mine')")
}
