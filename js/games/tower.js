/* ═══ TOWER CLIMB ═══ */
const TW_ROWS = 8
const TW_M = {
  easy: [1.18, 1.45, 1.81, 2.26, 2.82, 3.53, 4.41, 5.51],
  med: [1.58, 2.63, 4.38, 7.30, 12.1, 20.2, 33.6, 56.1],
  hard: [2.37, 5.92, 14.8, 37.0, 92.5, 231.2, 578.1, 1445.3]
}

function openTower() { resetModal('tower'); setTowerDiff('easy'); g('tower-ov').classList.add('on') }
function closeTower() {
  if (TwActive && !confirm('Forfeit active game?')) return
  if (TwActive) finishGame('tower', 'Tower Climb', TwFee, 0, 'loss', 'Forfeited')
  TwActive = false; g('tower-ov').classList.remove('on')
}
function setTowerDiff(d) {
  if (TwActive) return
  TwDiff = d; document.querySelectorAll('.tw-btn').forEach(b => b.classList.remove('on')); g('twd-' + d).classList.add('on')
}
async function startTower() {
  TwFee = checkFee('tower'); if (!TwFee) return
  await deductFee(TwFee); TwActive = true; TwRow = 0; TwMult = 1.0; TwMults = TW_M[TwDiff]
  g('tower-setup').style.display = 'none'; g('tower-game').style.display = 'block'
  g('tw-cur-mult').textContent = '1.00×'; g('tw-cur-mult').style.color = 'var(--gold)'
  g('tw-cashout').disabled = true; g('tw-cashout').textContent = '💰 Cash Out'
  renderTower()
}

function renderTower() {
  const grid = document.getElementById('tower-grid'); grid.innerHTML = ''
  for (let r = TW_ROWS - 1; r >= 0; r--) {
    for (let c = 0; c < 5; c++) {
      const cel = document.createElement('div')
      cel.className = 'tw-cel'
      cel.id = `tw-${r}-${c}`
      const mLabel = document.createElement('div'); mLabel.className = 'tw-mult'; mLabel.textContent = `${TwMults[r]}×`
      cel.appendChild(mLabel)
      if (r === TwRow) { cel.classList.add('active'); cel.onclick = () => clickTower(c) }
      else { cel.classList.add('locked') }
      grid.appendChild(cel)
    }
  }
}

function clickTower(col) {
  if (!TwActive) return
  const bombCount = TwDiff === 'easy' ? 1 : TwDiff === 'med' ? 2 : 3
  const safeChance = (5 - bombCount) / 5
  const isLoss = Math.random() > safeChance
  const cel = g(`tw-${TwRow}-${col}`)

  if (isLoss) {
    cel.classList.remove('active'); cel.classList.add('bomb'); cel.innerHTML = '💥<div class="tw-mult">BOOM</div>'
    TwActive = false
    g('tw-cashout').disabled = true
    g('tw-cur-mult').style.color = 'var(--loss)'
    revealTowerRow(TwRow, col, true, bombCount)
    setTimeout(() => {
      finishGame('tower', 'Tower Climb', TwFee, 0, 'loss', `Crushed at Row ${TwRow + 1}`).then(() => {
        document.getElementById('tower-game').style.display = 'none'; document.getElementById('tower-result').style.display = 'block'
        document.getElementById('tower-result').innerHTML = buildResult('tower', '💥', 'CRUSHED!', 'loss', TwFee, 0, 'A boulder got you!', "startTower()")
      })
    }, 1200)
  } else {
    cel.classList.remove('active'); cel.classList.add('safe'); cel.innerHTML = '💎<div class="tw-mult">' + TwMults[TwRow] + '×</div>'
    TwMult = TwMults[TwRow]
    g('tw-cur-mult').textContent = `${TwMult}×`
    g('tw-cashout').disabled = false
    g('tw-cashout').textContent = `💰 Cash Out ${fmt(Math.floor(TwFee * TwMult))}`
    revealTowerRow(TwRow, col, false, bombCount)
    TwRow++
    if (TwRow >= TW_ROWS) cashoutTower()
    else {
      for (let c = 0; c < 5; c++) {
        const ncel = g(`tw-${TwRow}-${c}`)
        ncel.classList.remove('locked'); ncel.classList.add('active'); ncel.onclick = () => clickTower(c)
      }
    }
  }
}

function revealTowerRow(r, selectedCol, selectedWasBomb, numBombs) {
  let bombsToPlace = selectedWasBomb ? numBombs - 1 : numBombs
  let availableCols = [0, 1, 2, 3, 4].filter(c => c !== selectedCol)
  while (bombsToPlace > 0 && availableCols.length > 0) {
    const idx = Math.floor(Math.random() * availableCols.length)
    const c = availableCols.splice(idx, 1)[0]
    const cel = g(`tw-${r}-${c}`)
    cel.classList.add('bomb'); cel.innerHTML = '💣'
    bombsToPlace--
  }
  availableCols.forEach(c => {
    const cel = g(`tw-${r}-${c}`)
    cel.classList.add('safe'); cel.innerHTML = '💠'
  })
}

function cashoutTower() {
  if (!TwActive || TwRow === 0) return
  TwActive = false; g('tw-cashout').disabled = true
  const pay = Math.floor(TwFee * TwMult)
  finishGame('tower', 'Tower Climb', TwFee, pay, 'win', `Cashed out ${TwMult}× at row ${TwRow}`).then(() => {
    document.getElementById('tower-game').style.display = 'none'; document.getElementById('tower-result').style.display = 'block'
    document.getElementById('tower-result').innerHTML = buildResult('tower', '💰', 'CASHED OUT!', 'win', TwFee, pay, `Secured a solid ${TwMult}× multiplier!`, "startTower()")
  })
}
