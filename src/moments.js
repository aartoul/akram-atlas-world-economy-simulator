// Key moments has its own scenario and time. Only the Explore button changes the dashboard.
const tour = {
  active: false,
  index: -1,
  shown: true,
  manual: false,
  auto: false,
  started: 0,
  back: -1,
  hookKey: '',
  hookIndex: 0,
  prior: null,
}
const twoDigits = (i) => String(i).padStart(2, '0')
const onPhone = () => tall.matches
function momentBackground(t) {
  const story = stories[tour.index],
    accent = story?.color || ice
  if (onPhone()) {
    portraitSky(t)
    globe(t, 756, 360, 361, 17 + t * 1.2, 33, accent, -1, false, 0.75)
    return
  }
  sky(t)
  const a = tour.index < 0
  globe(
    t,
    a ? 1366 : 1486,
    a ? 403 : 401,
    a ? 532 : 461,
    20 + 28 * (tour.index + 1) + t * 1.35,
    30,
    accent,
    -1,
    false,
    a ? 0.86 : 0.75,
  )
}
function updateMomentCue() {
  const key = run + ',' + tour.back + ',' + mask + ',' + tab
  if (key === tour.hookKey) return
  tour.hookKey = key
  const hooks = [
    'What happens when SanDisk ships more?',
    'Training or everyday use?',
    'Which change hurts SanDisk most?',
    'Who still grows in a crisis?',
    'Can factories slow down fast enough?',
    'Which crisis lifts the valuation?',
    'Can an AI boom outweigh 2008?',
    'What hurts more than a crash?',
    'What does the average hide?',
  ]
  const suggested = {
    base: tab === 3 ? 8 : tab === 2 ? 1 : 0,
    crash: tab === 2 ? 4 : 3,
    train: 1,
    grid: 2,
    compress: 2,
    boom: 6,
    freeze: 7,
    rebound: 6,
    pandemic: 5,
    dotcom: 5,
    inflation: 5,
    mix: 6,
  }
  const id = tour.back < 0 ? (suggested[run] ?? 0) : tour.back
  tour.hookIndex = id
  const caption =
    tour.back < 0 ? hooks[id] : 'Back to moment ' + twoDigits(id + 1) + ' · ' + stories[id].short
  $('momentCue').innerHTML = run === 'mix' ? '' : '<b>✦</b>' + caption + '<b>→</b>'
  $('mobilemoments').textContent = tour.back < 0 ? '✦ Key moments' : '← ' + caption
}
function stopMoments() {
  tour.auto = false
  $('momTimer').style.width = '0'
  $('momPlay').textContent = tour.index < 0 ? '▶ Play all' : '▶ Play'
  $('momPlay').classList.remove('playing')
}
function momentIndex() {
  stopMoments()
  tour.index = -1
  tour.manual = false
  tour.shown = true
  $('moments').style.setProperty('--tint', ice)
  $('momIndexBody').hidden = false
  $('momStage').hidden = true
  $('momIndex').hidden = true
  $('momCounter').textContent = onPhone() ? '9 moments' : '09   /   Key moments'
  if (onPhone()) window.scrollTo(0, 0)
}
function drawFinding() {
  const i = tour.index,
    s = stories[i],
    r = tour.shown
  if (!s) return
  $('moments').style.setProperty('--tint', r ? s.color : ice)
  $('momIndexBody').hidden = true
  $('momStage').hidden = false
  $('momIndex').hidden = false
  $('momCounter').textContent = twoDigits(i + 1) + ' / ' + twoDigits(stories.length)
  const chunks = [
    ['div', 'mom-overline', s.era],
    ['h1', '', r ? s.title : s.ask],
    ['div', 'mom-hero', r ? s.result : s.lead],
    ['div', 'mom-unit', r ? s.unit : s.leadUnit],
    ['p', '', r ? s.why : s.setup],
  ]
  $('momCopy').innerHTML = chunks
    .map(
      ([tag, cl, str], j) =>
        '<' +
        tag +
        ' class="mom-appear ' +
        cl +
        '" style="--wait:' +
        0.04 * j +
        's">' +
        str +
        '</' +
        tag +
        '>',
    )
    .join('')
  $('momVisual').innerHTML = momentFigure(s, r)
  $('momPrev').disabled = i === 0
  $('momReveal').dataset.shown = r ? '1' : '0'
  $('momReveal').innerHTML = r ? 'Hide answer' : s.reveal + ' <span>↗</span>'
  $('momNext').classList.toggle('primary-next', r)
  $('momNext').innerHTML = (i === stories.length - 1 ? 'Finish' : 'Next') + ' <span>→</span>'
  $('momExplore').textContent = (onPhone() ? 'Open run' : s.link[3]) + ' ↗'
  $('momExplore').title = 'Open ' + names[s.link[0]] + ' in ' + (s.link[2] + 2027)
  $('momExplore').disabled = !r
  $('momMath').disabled = !r
  $('momSave').textContent = 'Save PNG ↓'
  $('momPlay').textContent = tour.auto ? 'Ⅱ Pause' : '▶ Play'
  $('momPlay').classList.toggle('playing', tour.auto)
  ;[...$('momRail').children].forEach((b, n) => b.setAttribute('aria-current', String(n === i)))
}
function toMoment(i, shown = !tour.manual, auto = false) {
  if (i >= stories.length) {
    momentIndex()
    return
  }
  if (i < 0) i = 0
  if (!auto) stopMoments()
  tour.index = i
  tour.shown = shown
  tour.started = performance.now()
  if (onPhone()) window.scrollTo(0, 0)
  drawFinding()
}
function openMoments(index = -1, shown = true) {
  if (filmStart !== null) endFilm()
  if (!tour.active) {
    tour.prior = { playing, rotate }
    playing = false
    rotate = false
    dragging = null
    $('stage').classList.add('inMoments')
    $('moments').hidden = false
    tour.active = true
    hover = ''
    hot.length = 0
  }
  if (index < 0) {
    if (mask) {
      tour.manual = true
      toMoment(0, false)
    } else momentIndex()
  } else {
    tour.manual = !shown
    toMoment(index, shown)
  }
  $('momClose').focus({ preventScroll: true })
}
function leaveMoments(explore = false) {
  const i = tour.index,
    s = stories[i]
  if (!tour.active) return
  stopMoments()
  tour.active = false
  $('stage').classList.remove('inMoments')
  $('moments').hidden = true
  playing = tour.prior.playing
  rotate = tour.prior.rotate
  timeshift = performance.now()
  if (!explore) tour.back = -1
  if (explore && s) {
    const [key, panel, when] = s.link
    focus = -1
    rotate = true
    targetScale = scale = 1
    tilt = targetTilt = 31
    yaw = targetYaw = i === 3 ? 105 : 23
    replayTable = !presets.includes(key)
    pick(key)
    tab = panel
    year = when
    mask = false
    tour.back = i
  }
  tour.hookKey = ''
  updateMomentCue()
  hot.length = 0
  if (onPhone()) {
    window.scrollTo(0, 0)
    $('mobilemoments').focus({ preventScroll: true })
  } else $(explore ? 'momentCue' : 'momentLink').focus({ preventScroll: true })
}
function flipMoment() {
  if (tour.index < 0) {
    tour.manual = true
    toMoment(0, false)
    return
  }
  stopMoments()
  tour.shown = !tour.shown
  drawFinding()
}
function stepMoment(direction) {
  if (tour.index < 0) {
    tour.manual = true
    toMoment(0, false)
    return
  }
  if (tour.index === 0 && direction < 0) {
    momentIndex()
    return
  }
  toMoment(tour.index + direction)
}
function playMoments() {
  if (tour.auto) {
    stopMoments()
    return
  }
  tour.manual = true
  tour.auto = true
  if (tour.index < 0 || (tour.index === stories.length - 1 && tour.shown)) toMoment(0, false, true)
  else {
    tour.started = performance.now()
    drawFinding()
  }
}
function tickMoments(ms) {
  if (!tour.auto || document.hidden) return
  const words = $('momCopy').innerText.trim().split(/\s+/).length
  const duration = Math.max(tour.shown ? 8800 : 5700, words * 380 + 400)
  const t = (ms - tour.started) / duration
  $('momTimer').style.width = 100 * sat(t) + '%'
  if (t < 1) return
  if (!tour.shown) {
    tour.shown = true
    tour.started = ms
    drawFinding()
  } else if (tour.index < stories.length - 1) toMoment(tour.index + 1, false, true)
  else {
    stopMoments()
  }
}
function howMoment() {
  const s = stories[tour.index]
  if (!s || !tour.shown) return
  stopMoments()
  $('calcTitle').textContent = s.topic
  $('calcBody').innerHTML =
    '<p class="calc-rule">' +
    s.rule +
    '</p><p>' +
    s.explain +
    '</p><small>' +
    s.source +
    ' All figures are model outputs as of 12 Dec 2026.</small>'
  $('momCalc').showModal()
}
function momentKey(e) {
  const k = e.key.toLowerCase()
  if (e.target?.tagName === 'BUTTON' && k === 'enter') return
  if (k === 'escape' || k === 'k') leaveMoments()
  else if (k === 'f') fullScreen()
  else if (k === '0') momentIndex()
  else if (k === ' ' || k === 'h') flipMoment()
  else if (k === 'arrowleft' || k === 'arrowup') stepMoment(-1)
  else if (k === 'arrowright' || k === 'arrowdown') stepMoment(1)
  else if (k === 'v') playMoments()
  else if (k === 'i') howMoment()
  else if (/^[1-9]$/.test(k)) toMoment(Number(k) - 1)
  else return
  e.preventDefault()
}
stories.forEach((s, i) => {
  const b = document.createElement('button')
  b.className = 'mom-card mom-appear'
  b.style.setProperty('--card', s.color)
  b.style.setProperty('--wait', 0.024 * i + 's')
  b.innerHTML =
    '<span class="mom-tag"><b>' +
    twoDigits(i + 1) +
    '</b>' +
    s.topic +
    '</span><span class="mom-mark">↗</span><strong>' +
    s.result +
    '</strong><span class="mom-summary">' +
    s.summary +
    '</span>'
  b.onclick = () => {
    tour.manual = false
    toMoment(i, true)
  }
  $('momGrid').appendChild(b)
  const nav = document.createElement('button')
  nav.innerHTML = '<span class="mom-num">' + twoDigits(i + 1) + '</span><span>' + s.short + '</span>'
  nav.title = s.topic
  nav.setAttribute('aria-label', s.topic)
  nav.onclick = () => toMoment(i)
  $('momRail').appendChild(nav)
})
$('momentLink').onclick = () => openMoments()
$('momentCue').onclick = () => openMoments(tour.hookIndex, tour.back >= 0 && !mask)
$('mobilemoments').onclick = () => openMoments(tour.back, !mask)
$('momStart').onclick = () => {
  tour.manual = true
  toMoment(0, false)
}
$('momClose').onclick = () => leaveMoments()
$('momIndex').onclick = momentIndex
$('momPlay').onclick = playMoments
$('momExpand').onclick = () => fullScreen()
$('momMath').onclick = howMoment
$('momExplore').onclick = () => leaveMoments(true)
$('momPrev').onclick = () => stepMoment(-1)
$('momNext').onclick = () => stepMoment(1)
$('momReveal').onclick = flipMoment
document.addEventListener('visibilitychange', () => {
  if (document.hidden && tour.auto) {
    stopMoments()
  }
})
tall.addEventListener('change', () => {
  if (tour.active) {
    if (tour.index < 0) momentIndex()
    else drawFinding()
  }
})
