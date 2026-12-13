const testing = location.hash === '#test'

function mainFrame(t) {
  ctx.setTransform(c.width / 1600, 0, 0, c.height / 900, 0, 0)
  ctx.globalAlpha = 1
  hot.length = 0
  updateOutlook()
  if (tall.matches) {
    const height = filmStart !== null ? 1200 : 900
    if (c.height !== Math.round((c.width * height) / 960)) c.height = Math.round((c.width * height) / 960)
    ctx.setTransform(c.width / 960, 0, 0, c.height / height, 0, 0)
    if (tour.active) momentBackground(t)
    else if (filmStart !== null) portraitFilm(t)
    else if (tab !== 4) mobileGlobe(t)
    return
  }
  if (c.height !== (c.width * 9) / 16) {
    c.height = (c.width * 9) / 16
    ctx.setTransform(c.width / 1600, 0, 0, c.height / 900, 0, 0)
  }
  if (tour.active) {
    momentBackground(t)
    return
  }
  if (filmStart !== null) {
    film(t)
    return
  }
  sky(t)
  if (tab === 0) overview(t)
  else if (tab === 1) signals(t)
  else if (tab === 2) chain(t)
  else if (tab === 3) valuation(t)
  header()
  footer()
  updateMomentCue()
}
async function fullScreen() {
  if (document.fullscreenElement) await document.exitFullscreen()
  else if (document.fullscreenEnabled) await document.documentElement.requestFullscreen()
  else {
    $('notice').textContent = 'Use the full-screen control in your browser.'
    $('notice').style.display = 'block'
    setTimeout(() => ($('notice').style.display = 'none'), 2400)
  }
}
function startFilm() {
  stage.classList.add('watch')
  filmStart = performance.now()
  playing = false
  hover = ''
}
function pick(k) {
  if (k === 'mix') {
    openMixer()
    return
  }
  if (!presets.includes(k)) replayTable = true
  if (!['crash', 'base', 'boom', ...historyRuns, 'rebound'].includes(k)) replayTable = false
  run = k
  flash = 0
  playing = false
}
function acceptRun(r, description) {
  replayTable = false
  runs.mix = r
  notes.mix = description.join(' · ')
  run = 'mix'
  flash = 0
  playing = false
}
function draw(ms) {
  const dt = Math.min(0.1, (ms - lastNow) / 1000)
  lastNow = ms
  if (tour.active) {
    tickMoments(ms)
    if (!document.querySelector('dialog[open]')) mainFrame(ms * 0.001)
  } else if (filmStart !== null) {
    let s = Math.max(0, (ms - filmStart) * 0.001)
    if (s >= 32) {
      endFilm()
    } else mainFrame(s)
  } else if (!document.querySelector('dialog[open]')) {
    if (playing && ms - timeshift > 1450) {
      timeshift = ms
      year = Math.min(year + 1, 11)
      if (year === 11) playing = false
    }
    if (rotate) targetYaw += dt * 1.65
    const a = 1 - Math.exp(-dt * 5.7)
    yaw = lerp(yaw, targetYaw, a)
    tilt = lerp(tilt, targetTilt, a)
    scale = lerp(scale, targetScale, a)
    flash += dt * 0.9
    mainFrame(ms * 0.001)
  }
  mobile()
  if (!testing) requestAnimationFrame(draw)
}
// Links to the saved examples use only known scenario names.
function openExample() {
  const key = location.hash.slice(1)
  if (key === 'moments') {
    openMoments()
    return
  }
  if (tour.active) leaveMoments()
  if (filmStart !== null) endFilm()
  if (longRuns.includes(key)) {
    pick(key)
    seeLong('sales')
  } else if (!key || key === 'globe') {
    selectView(0)
  }
}
window.addEventListener('hashchange', openExample)
initGl().then(() => {
  if (location.hash && !testing) openExample()
  flash = 2
  mainFrame(2.27)
  window.ready = true
  if (!testing) requestAnimationFrame(draw)
})
const stage = $('stage')
let dragging = null,
  hideTimer = 0,
  mobileStamp = '',
  lastImg = 0
function mobile() {
  if (!tall.matches || tour.active) return
  updateMomentCue()
  let r = runs[run],
    y = r.y[year],
    id = [run, year, r.price, mask, filmStart !== null].join()
  if (mobileStamp === id) return
  mobileStamp = id
  $('mscenario').textContent = names[run]
  $('mprice').textContent = mask ? '$ —' : dol(r.price)
  const ref = longRef(run).y[year]
  $('mobileAnnual').textContent =
    year +
    2027 +
    ' revenue ' +
    dol(y.sales, 1) +
    'B' +
    (run === 'base' ? '' : ' (' + longDelta('sales', longChange('sales', y.sales, ref.sales)) + ' vs base)') +
    '  ·  Free cash flow ' +
    dol(y.cash, 1) +
    'B'
  $('mobileLong').textContent =
    run === 'base'
      ? 'Long term  ·  Compare 2038 →'
      : '2038 revenue  ' + longDelta('sales', longGap(run, 'sales', 11)) + ' vs base  →'
  $('mreadout').textContent =
    'World growth ' +
    percent(y.gdp) +
    '  ·  Cloud expansion ' +
    dol(y.growth, 0) +
    'B  ·  AI flash orders ' +
    num(ai(y)) +
    ' EB. ' +
    notes[run] +
    '.'
  $('myear').textContent = year + 2027
  $('time').value = year
  $('mobileplay').textContent = filmStart === null ? '▶ Watch the 32-second film' : 'Exit film'
  ;[...$('mobank').children].forEach((b, i) => b.classList.toggle('chosen', presets[i] === run))
}
for (const k of presets) {
  let b = document.createElement('button')
  b.textContent = k === 'mix' ? 'Mix inputs' : names[k]
  b.onclick = () => {
    endFilm()
    pick(k)
  }
  $('mobank').append(b)
}
$('time').oninput = (e) => {
  endFilm()
  year = +e.target.value
  playing = false
}
$('mobileLong').onclick = () => seeLong()
$('mobileplay').onclick = () => (filmStart === null ? startFilm() : endFilm())
function endFilm() {
  filmStart = null
  stage.classList.remove('watch', 'show')
  hover = ''
  hot.length = 0
  mainFrame(performance.now() / 1000)
}
$('end').onclick = endFilm
function mouse(e) {
  let q = c.getBoundingClientRect(),
    x = ((e.clientX - q.left) * (tall.matches ? 960 : 1600)) / q.width,
    y = ((e.clientY - q.top) * 900) / q.height
  const on = hot.find((r) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h)
  return {
    x,
    y,
    on,
    inside: tall.matches
      ? Math.hypot(x - 480, y - 452) < 369 * scale
      : tab === 0 && Math.hypot(x - 794, y - 397) < 350 * scale,
  }
}
c.onpointerdown = (e) => {
  if (filmStart !== null) {
    endFilm()
    return
  }
  let { x, y, on, inside } = mouse(e)
  if (on) {
    on.fn()
    hover = ''
    return
  }
  if (inside) {
    dragging = { x, y, yaw, tilt }
    rotate = false
    focus = -1
    c.setPointerCapture(e.pointerId)
  }
}
c.onpointermove = (e) => {
  if (filmStart !== null) {
    stage.classList.add('show')
    clearTimeout(hideTimer)
    hideTimer = setTimeout(() => stage.classList.remove('show'), 1400)
    return
  }
  let { x, y, on, inside } = mouse(e)
  if (dragging) {
    targetYaw = yaw = dragging.yaw - ((x - dragging.x) * 0.249) / scale
    targetTilt = tilt = Math.max(-64, Math.min(76, dragging.tilt + ((y - dragging.y) * 0.21) / scale))
    c.style.cursor = 'grabbing'
    return
  }
  hover = on?.id || ''
  c.style.cursor = on ? 'pointer' : inside ? 'grab' : 'default'
}
c.onpointerleave = () => (hover = '')
c.onpointerup = c.onpointercancel = () => {
  dragging = null
}
c.addEventListener(
  'wheel',
  (e) => {
    if (filmStart !== null || !mouse(e).inside) return
    e.preventDefault()
    targetScale = Math.max(0.7, Math.min(1.42, targetScale - e.deltaY * 0.0013))
  },
  { passive: false },
)
window.addEventListener('keydown', (e) => {
  if (e.altKey || e.metaKey || e.ctrlKey || document.querySelector('dialog[open]')) return
  const k = e.key.toLowerCase()
  if (tour.active) {
    momentKey(e)
    return
  }
  if (k === 'k') {
    e.preventDefault()
    openMoments(e.shiftKey ? 0 : -1, !e.shiftKey)
    return
  }
  if (filmStart !== null) {
    if (k === 'escape' || k === ' ' || k === 'v') endFilm()
    return
  }
  if (k === 'f') fullScreen()
  else if (k === 'v') startFilm()
  else if (k === 'm') openMixer()
  else if (k === 'h') mask = !mask
  else if (k === 'i') $('notes').showModal()
  else if (k === 'l') {
    if (tab === 4) selectView(0)
    else seeLong()
  } else if (k === ' ') toggleTimeline()
  else if (k === 'arrowleft' || k === 'arrowright') showYear(year + (k === 'arrowright' ? 1 : -1))
  else if (k === 'arrowup' || k === 'arrowdown')
    selectView(tabOrder[(tabOrder.indexOf(tab) + (k === 'arrowdown' ? 1 : 4)) % 5])
  else if (k === 'escape') {
    selectView(0)
    focus = -1
    rotate = true
    targetScale = 1
    targetTilt = 31
    targetYaw = 23
  } else if (/^[0-6]$/.test(k)) pick(presets[+k])
  else return
  e.preventDefault()
})
function size() {
  if (tall.matches) {
    c.width = 1280
    c.height = filmStart === null ? 1200 : 1600
    return
  }
  const w = Math.min(
    3200,
    Math.max(1600, Math.round((c.clientWidth * (window.devicePixelRatio || 1)) / 16) * 16),
  )
  if (c.width !== w || c.height !== (w * 9) / 16) {
    c.width = w
    c.height = (w * 9) / 16
  }
}
if (!testing) {
  size()
  window.addEventListener('resize', size)
}
