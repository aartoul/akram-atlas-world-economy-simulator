// Read-only comparisons. A custom run always uses its matched 128k reference.
const longRuns = [...presets.slice(0, 7), 'dotcom', 'pandemic', 'inflation', 'rebound']
const longMeasures = {
  sales: {
    label: 'SanDisk revenue',
    get: (y) => y.sales,
    unit: 'B',
    short: 'Revenue',
    step: 15,
    format: (v) => dol(v, 2) + 'B',
  },
  cash: {
    label: 'Free cash flow',
    get: (y) => y.cash,
    unit: 'B',
    short: 'Free cash flow',
    step: 10,
    format: (v) => dol(v, 2) + 'B',
  },
  ai: {
    label: 'AI flash orders',
    get: ai,
    unit: 'EB',
    short: 'AI orders',
    step: 1500,
    format: (v) => num(v) + ' EB',
  },
  growth: {
    label: 'Cloud expansion',
    get: (y) => y.growth,
    unit: 'B',
    short: 'Cloud expansion',
    step: 1000,
    format: (v) => dol(v, 0) + 'B',
  },
  level: { label: 'World GDP', get: (y) => y.level, unit: 'index', step: 15, format: (v) => num(v, 2) },
  gdp: { label: 'GDP growth', get: (y) => y.gdp, unit: '%', step: 3, format: (v) => percent(v, 3) },
}
const longRef = (k) => (k === 'mix' ? runs.liveBase : runs.base)
const longColor = (n) => (Math.abs(n) < 0.00001 ? quiet : n < 0 ? '#ff876f' : '#68ebbf')
const longChange = (id, v, b) => (id === 'cash' || id === 'gdp' ? v - b : 100 * (v / b - 1))
const longGap = (k, id, i) =>
  longChange(id, longMeasures[id].get(runs[k].y[i]), longMeasures[id].get(longRef(k).y[i]))
const signedMoney = (n, dec = 1) => (n > 0 ? '+' : '') + dol(n, dec) + 'B'
function longDelta(id, n) {
  if (Math.abs(n) < 0.00001) n = 0
  const dec = id === 'gdp' ? 3 : id === 'level' || id === 'cash' ? 2 : 1
  if (n && Math.abs(n) < 0.5 * 10 ** -dec) {
    if (id === 'cash') return signedMoney(n, Math.min(4, Math.ceil(-Math.log10(Math.abs(n)))))
    return (
      (n > 0 ? '+' : '−') +
      Math.abs(n).toFixed(Math.min(5, Math.ceil(-Math.log10(Math.abs(n))))) +
      (id === 'gdp' ? ' pp' : '%')
    )
  }
  if (id === 'cash') return signedMoney(n, 2)
  if (id === 'gdp') return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(3) + ' pp'
  return percent(n, dec)
}
let longMetric = 'sales',
  longStamp = '',
  longMix = null
const tabOrder = [0, 4, 1, 2, 3]
function selectView(next) {
  if (next === 4) {
    year = 11
    playing = false
  }
  tab = next
  hover = ''
  hot.length = 0
  if (tall.matches) window.scrollTo(0, 0)
}
function seeLong(id = 'sales') {
  longMetric = id
  selectView(4)
}
function toggleTimeline() {
  if (!playing && year === 11) year = 0
  playing = !playing
  timeshift = performance.now()
}
function showYear(i) {
  year = Math.max(0, Math.min(11, i))
  playing = false
}
function updateOutlook() {
  const panel = $('outlook'),
    active = tab === 4
  if (panel.hidden === active) {
    panel.hidden = !active
    $('stage').classList.toggle('outlook-active', active)
  }
  if (!active || tour.active || filmStart !== null) return
  const stamp = [run, year, longMetric, playing, tall.matches].join()
  if (longStamp === stamp && runs.mix === longMix) return
  longStamp = stamp
  longMix = runs.mix
  const id = longMetric,
    m = longMeasures[id],
    b = longRef(run),
    r = runs[run],
    x = year + 2027
  const selected = r.y.map(m.get),
    base = b.y.map(m.get),
    gap = longGap(run, id, year)
  const isBase = run === 'base',
    matched = run === 'mix'
  const list = longMix ? [...longRuns, 'mix'] : longRuns
  for (const button of $('otMetrics').children)
    button.setAttribute('aria-pressed', button.dataset.metric === id)
  $('otPlay').textContent = playing ? 'Ⅱ  Pause' : year === 11 ? '▶  Replay years' : '▶  Play years'
  $('otEnd').disabled = year === 11
  $('otSeries').textContent =
    names[run] +
    '   /   ' +
    x +
    '   ·   ' +
    (id === 'level'
      ? 'Real GDP · 2026 = 100'
      : id === 'gdp'
        ? 'World GDP growth'
        : id === 'cash'
          ? 'SanDisk cash flow'
          : m.label)
  $('otValue').textContent = m.format(selected[year])
  $('otDiff').textContent = isBase ? '' : longDelta(id, gap)
  $('otDiff').style.color = longColor(gap)
  $('otBase').textContent = isBase
    ? 'Base case'
    : 'vs ' + m.format(base[year]) + (matched ? ' live base' : ' base')
  $('otLegend').innerHTML =
    '<span><i></i>' +
    names[run] +
    '</span>' +
    (isBase
      ? '<span><i style="border:0;background:#255572;height:.64em"></i>Range of saved scenarios</span>'
      : '<span><i class="ot-base"></i>' + (matched ? '128K live base' : 'Base case') + '</span>')
  $('otYear').textContent = String(x)
  const series = longRuns.map((k) => runs[k].y.map(m.get))
  drawLongPlot(id, selected, base, series)
  // Fixed scenario order makes it possible to track a single row during playback.
  const rows = $('otRows')
  if (rows.children.length !== list.length) {
    rows.replaceChildren(
      ...list.map((k) => {
        const btn = document.createElement('button')
        btn.dataset.case = k
        btn.innerHTML =
          '<span>' +
          (k === 'mix' ? 'Custom · 128K' : names[k]) +
          '</span><span></span><span class="ot-bar" aria-hidden="true"><i></i></span><span></span>'
        btn.onclick = () => {
          if (k === 'mix') {
            run = k
            playing = false
            flash = 0
            replayTable = false
          } else pick(k)
        }
        return btn
      }),
    )
  }
  const gaps = list.map((k) => longGap(k, id, year))
  const max = Math.max(...gaps.map(Math.abs), 0.00001)
  const unit = 10 ** Math.floor(Math.log10(max))
  const span = Math.ceil(max / unit) * unit
  $('otScale').textContent =
    '±' +
    (id === 'cash'
      ? dol(span, 0) + 'B'
      : num(span, span >= 1 ? 0 : span >= 0.1 ? 1 : 2) + (id === 'gdp' ? ' pp' : '%'))
  ;[...rows.children].forEach((button, i) => {
    const k = list[i],
      v = m.get(runs[k].y[year]),
      gap = gaps[i],
      pct = (gap / span) * 50
    button.setAttribute('aria-pressed', k === run)
    const [, score, bar, delta] = button.children
    score.textContent = m.format(v)
    delta.textContent = k === 'base' ? 'Base' : longDelta(id, gap)
    delta.style.color = longColor(gap)
    Object.assign(bar.firstChild.style, {
      left: 50 + Math.min(0, pct) + '%',
      width: Math.abs(pct) + '%',
      background: longColor(gap),
    })
    button.title =
      names[k] +
      ' · ' +
      x +
      ' · ' +
      score.textContent +
      (k === 'base'
        ? ''
        : ' vs ' +
          m.format(m.get(longRef(k).y[year])) +
          (k === 'mix' ? ' live base (128,000 paths)' : ' base'))
  })
  describeLong(id, selected, base)
}
function describeLong(id, a, b) {
  const base = run === 'base',
    m = longMeasures[id],
    end = 11
  const total = (arr) => arr.reduce((v, s) => v + s, 0)
  const diff = total(a) - total(b)
  const fmtTotal = (n) => (id === 'ai' ? num(n) + ' EB' : dol(n, 1) + 'B')
  const describe = {
    base: 'Pick a scenario to trace its 12 years against this line.',
    crash: 'The 2008 shocks stop in 2028. The output gap lasts through 2038.',
    grid: 'A tighter grid slows cloud expansion. The 107 inputs stay the same.',
    train: 'Revenue trails the base through 2033, then overtakes it in 2034.',
    compress: 'Compression cuts storage demand while GDP stays on its base path.',
    boom: 'By 2038, cloud expansion is almost double the base case.',
    freeze: 'GDP matches base. SanDisk’s free cash flow turns negative in 2031.',
    dotcom: 'The 2000 shocks end in 2028. SanDisk revenue stays below base.',
    pandemic: 'Revenue starts below base and moves ahead of it in 2029.',
    inflation: 'World GDP ends above base, even as SanDisk revenue falls short.',
    rebound: 'The AI boom lifts revenue above base in 2033. GDP stays below it.',
    mix: 'The custom row uses its own 128,000-path base for every comparison.',
  }
  let summary
  if (id === 'level' || id === 'gdp') {
    const y = runs[run].y[end],
      g = longGap(run, 'gdp', end),
      l = longGap(run, 'level', end)
    summary = base
      ? '2038  ·  GDP index ' + num(y.level, 2) + ' at ' + percent(y.gdp, 2) + ' annual growth'
      : '2038 vs base  ·  GDP ' + longDelta('level', l) + '  /  growth ' + longDelta('gdp', g)
  } else {
    summary =
      '2027–38  ·  ' +
      m.short +
      ' ' +
      (base
        ? fmtTotal(total(a)) + ' in total'
        : Math.abs(diff) < 0.0001
          ? 'matches base'
          : fmtTotal(Math.abs(diff)) + (diff < 0 ? ' below' : ' above') + ' base')
  }
  $('otTotal').textContent = summary
  $('otInsight').textContent = describe[run]
}
function drawLongPlot(id, values, base, series) {
  const plot = $('otPlot'),
    m = longMeasures[id],
    isBase = run === 'base'
  const all = series.flat().concat(values, base)
  const step = m.step,
    min = id === 'level' ? Math.min(...all) : Math.min(...all, 0)
  const floor = step * Math.floor(min / step),
    ceil = step * Math.ceil(Math.max(...all) / step)
  const left = tall.matches && m.unit === 'B' && ceil >= 1000 ? 102 : 73
  const X = (i) => left + ((638 - left) * i) / 11,
    Y = (v) => 12 + (196 * (ceil - v)) / (ceil - floor)
  plot.dataset.left = left
  const point = (v, i) => X(i).toFixed(2) + ',' + Y(v).toFixed(2)
  const trace = (arr) => arr.map(point).join(' ')
  const band = (arr) => arr.map(point).reverse().join(' ')
  const top = values.map((v, i) => Math.max(...series.map((a) => a[i]))),
    bottom = values.map((v, i) => Math.min(...series.map((a) => a[i])))
  const tick = (v) => (m.unit === 'B' ? dol(v, 0) + 'B' : m.unit === '%' ? v + '%' : num(v))
  let svg = ''
  for (let v = floor; v <= ceil; v += step) {
    svg +=
      '<line x1="' +
      left +
      '" y1="' +
      Y(v) +
      '" x2="638" y2="' +
      Y(v) +
      '" stroke="' +
      (v ? '#233449' : '#597186') +
      '"/><text text-anchor="end" x="' +
      (left - 12) +
      '" y="' +
      (Y(v) + 5) +
      '" fill="#9cb2c8">' +
      tick(v) +
      '</text>'
  }
  const ticks = [0, 2, 4, 6, 8, 11]
    .filter((i) => Math.abs(i - year) > 1)
    .concat(year)
    .sort((a, b) => a - b)
  for (const i of ticks)
    svg +=
      '<text text-anchor="middle" x="' +
      X(i) +
      '" y="237" fill="' +
      (i === year ? ice : '#9cb2c8') +
      '">' +
      (i + 2027) +
      '</text>'
  svg +=
    '<polygon points="' +
    (isBase ? trace(top) + ' ' + band(bottom) : trace(values) + ' ' + band(base)) +
    '" fill="#45bfea" fill-opacity=".15" fill-rule="evenodd"/>'
  if (!isBase)
    svg +=
      '<polyline points="' +
      trace(base) +
      '" fill="none" stroke="#afc0d3" stroke-dasharray="6 5" stroke-width="2.2"/><circle cx="' +
      X(year) +
      '" cy="' +
      Y(base[year]) +
      '" r="4.5" fill="#d7deeb"/>'
  svg +=
    '<polyline points="' +
    trace(values) +
    '" stroke="' +
    ice +
    '" fill="none" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>'
  svg +=
    '<line x1="' +
    X(year) +
    '" x2="' +
    X(year) +
    '" y1="7" y2="212" stroke="#8fe7ff" stroke-dasharray="3,5" opacity=".72"/>'
  for (let i = 0; i < 12; i++)
    svg +=
      '<circle cx="' +
      X(i) +
      '" cy="' +
      Y(values[i]) +
      '" r="' +
      (i === year ? 6.6 : 3.1) +
      '" fill="' +
      ice +
      '" stroke="#092337" stroke-width="1.5"><title>' +
      (i + 2027) +
      ' · ' +
      m.format(values[i]) +
      (isBase ? '' : ' vs ' + m.format(base[i]) + ' base') +
      '</title></circle>'
  plot.innerHTML = svg
  plot.setAttribute('aria-valuenow', year + 2027)
  plot.setAttribute('aria-valuetext', year + 2027 + ' ' + m.label + ' ' + m.format(values[year]))
}
for (const [id, m] of Object.entries(longMeasures)) {
  const button = document.createElement('button')
  button.textContent = m.label
  button.dataset.metric = id
  button.onclick = () => {
    longMetric = id
  }
  $('otMetrics').append(button)
}
function plotYear(e) {
  const rect = $('otPlot').getBoundingClientRect(),
    left = +$('otPlot').dataset.left
  showYear(Math.round(((((e.clientX - rect.left) * 668) / rect.width - left) * 11) / (638 - left)))
}
$('otPlot').onpointerdown = (e) => {
  e.currentTarget.setPointerCapture(e.pointerId)
  plotYear(e)
}
$('otPlot').onpointermove = (e) => {
  if (e.currentTarget.hasPointerCapture(e.pointerId)) plotYear(e)
}
$('otPlot').onkeydown = (e) => {
  if (['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) {
    e.stopPropagation()
    e.preventDefault()
    showYear(e.key === 'Home' ? 0 : e.key === 'End' ? 11 : year + (e.key === 'ArrowRight' ? 1 : -1))
  }
}
$('otBack').onclick = () => selectView(0)
$('otHelp').onclick = () => $('notes').showModal()
$('otEnd').onclick = () => showYear(11)
$('otPlay').onclick = toggleTimeline
