/* ═══ CRYPTO TRADE SIMULATOR ═══ */
function openCrypto() {
  if (CryptoInt) { clearInterval(CryptoInt); CryptoInt = null }
  CryptoActive = false; CryptoDir = ''
  g('crypto-setup').style.display = 'block'
  g('crypto-result').style.display = 'none'; g('crypto-result').innerHTML = ''
  const btnUp = g('btn-up'), btnDn = g('btn-down'), btnTrade = g('crypto-btn')
  btnUp.disabled = false; btnDn.disabled = false
  btnTrade.disabled = false; btnTrade.textContent = '🚀 Place Trade'
  btnUp.classList.remove('sel'); btnDn.classList.remove('sel')
  const startP = Math.floor(60000 + Math.random() * 10000)
  CryptoStartPrice = startP; CryptoCurPrice = startP
  g('crypto-price').textContent = fmt(startP.toFixed(0)) + '.00'
  CryptoPts = []; const cv = g('crypto-cv'); if (cv) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height)
  g('crypto-cursor').style.left = '0%'; g('crypto-cursor').style.bottom = '50%'
  g('crypto-ov').classList.add('on')
}
function closeCrypto() { if (CryptoInt) { clearInterval(CryptoInt); CryptoInt = null } CryptoActive = false; g('crypto-ov').classList.remove('on') }
function setCryptoDir(d) {
  if (CryptoActive) return
  CryptoDir = d; g('btn-up').classList.toggle('sel', d === 'up'); g('btn-down').classList.toggle('sel', d === 'down')
}
async function startCrypto() {
  CryptoFee = checkFee('crypto'); if (!CryptoFee) return
  if (!CryptoDir) return toast('Predict UP or DOWN!', 'e')
  if (CryptoActive) return
  await deductFee(CryptoFee); CryptoActive = true
  g('btn-up').disabled = true; g('btn-down').disabled = true
  const btn = g('crypto-btn'); btn.disabled = true; btn.textContent = 'Trading...'
  const cv = g('crypto-cv'), ctx = cv.getContext('2d'), w = cv.width, h = cv.height, mid = h / 2
  ctx.clearRect(0, 0, w, h); CryptoPts = [mid]; CryptoCurPrice = CryptoStartPrice
  const isWin = Math.random() < 0.45
  const targetY = isWin ? (CryptoDir === 'up' ? mid - 60 : mid + 60) : (CryptoDir === 'up' ? mid + 60 : mid - 60)
  let step = 0, totalSteps = 50
  CryptoInt = setInterval(() => {
    step++
    const progress = step / totalSteps
    const expectedY = mid + (targetY - mid) * progress
    let nextY = expectedY + (rnd(-18, 18))
    if (step === totalSteps) nextY = targetY
    CryptoPts.push(nextY)
    ctx.clearRect(0, 0, w, h); ctx.beginPath(); ctx.moveTo(0, mid)
    for (let i = 1; i < CryptoPts.length; i++) { const x = (i / totalSteps) * w; ctx.lineTo(x, CryptoPts[i]) }
    const curDir = nextY < mid ? 'up' : 'down'
    ctx.strokeStyle = curDir === CryptoDir ? '#2ee6a8' : '#ff4d6d'; ctx.lineWidth = 2; ctx.stroke()
    const curX = (step / totalSteps) * 100, curYpct = 100 - ((nextY / h) * 100)
    g('crypto-cursor').style.left = curX + '%'; g('crypto-cursor').style.bottom = curYpct + '%'
    CryptoCurPrice = CryptoStartPrice + Math.round((mid - nextY) * 10)
    g('crypto-price').textContent = fmt(CryptoCurPrice.toFixed(0)) + '.00'
    if (step >= totalSteps) {
      clearInterval(CryptoInt); CryptoInt = null; CryptoActive = false
      const pay = isWin ? Math.floor(CryptoFee * 1.9) : 0
      finishGame('crypto', 'Crypto Trade', CryptoFee, pay, isWin ? 'win' : 'loss', `Predicted ${CryptoDir.toUpperCase()} — ${isWin ? 'Correct' : 'Wrong'}`).then(() => {
        g('crypto-setup').style.display = 'none'; g('crypto-result').style.display = 'block'
        g('crypto-result').innerHTML = buildResult('crypto', '📈', 'Trade Closed', isWin ? 'win' : 'loss', CryptoFee, pay, isWin ? 'Accurate prediction! Chart moved your way.' : 'Market moved against you.', "openCrypto()")
      })
    }
  }, 200)
}
