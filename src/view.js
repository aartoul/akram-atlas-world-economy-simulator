const presets = ['base', 'crash', 'grid', 'train', 'compress', 'boom', 'freeze', 'mix']
const names = {
  base: 'Base case',
  crash: 'Replay 2008',
  grid: 'Grid squeeze',
  train: 'Flat training',
  compress: '6× compression',
  boom: 'AI boom',
  freeze: 'Flat AI storage',
  mix: 'Custom run',
}
const notes = {
  base: 'Original assumptions',
  crash: '2008–09 shocks applied in 2027–28',
  grid: '25% less new grid capacity',
  train: 'Training held at late-2026 levels',
  compress: 'Saved context shrinks 6× by 2030',
  boom: 'No slowdown in AI use per customer',
  freeze: '2026 AI orders held flat before shocks',
  mix: '128,000 paths calculated locally',
}
const palettes = {
  base: ice,
  crash: bad,
  grid: amber,
  train: '#b496ff',
  compress: '#ff95c3',
  boom: mint,
  freeze: '#ffb352',
  mix: '#c79aff',
}
const historyRuns = ['dotcom', 'crash', 'pandemic', 'inflation']
Object.assign(names, {
  dotcom: 'Replay 2000',
  pandemic: 'Replay 2020',
  inflation: 'Replay 2022',
  rebound: '2008 + AI boom',
})
Object.assign(notes, {
  dotcom: 'Late 2000 shocks applied in 2027–28',
  pandemic: '2020–21 shocks applied in 2027–28',
  inflation: '2022–23 shocks applied in 2027–28',
  rebound: '2008 replay with no slowdown in AI usage growth',
})
Object.assign(palettes, { dotcom: '#ff9975', pandemic: mint, inflation: '#efbb74', rebound: '#95dcff' })
const fonts = { mono: 'Plex', sans: 'Inter' }
const ai = (y) => y.train + y.local + y.shared + y.context
const metrics = [
  ['US business lending', (y) => y.loans, (x) => percent(x, 1), 'US annual log change'],
  ['Cloud expansion', (y) => y.growth, (x) => dol(x, 0) + 'B', 'Four modeled operators'],
  ['AI flash orders', ai, (x) => num(x) + ' EB', 'Global requests before matching'],
  ['SanDisk revenue', (y) => y.sales, (x) => dol(x, 1) + 'B', 'Calendar-year sales'],
]
let run = 'base',
  year = 1,
  focus = -1,
  tab = 0,
  hover = '',
  timeshift = 0,
  playing = false,
  filmStart = null,
  flash = 0,
  rotate = true,
  yaw = 23,
  tilt = 31,
  targetYaw = yaw,
  targetTilt = tilt,
  scale = 1,
  targetScale = 1,
  mask = false,
  lastNow = 0,
  metric = 0
const hot = [],
  signalNames = keys
function tone(v) {
  return v < 0 ? bad : mint
}
function compass() {
  ctx.save()
  for (let i = 0; i < 12; i++) {
    ctx.rotate(pi / 6)
    ctx.fillStyle = i % 3 === 0 ? paper : ice
    ctx.beginPath()
    ctx.moveTo(-2.45, -3)
    ctx.lineTo(0, -(i % 3 === 0 ? 23 : 16))
    ctx.lineTo(2.45, -3)
    ctx.fill()
  }
  ctx.restore()
}
function atlasBrand(x, y, factor = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(factor, factor)
  compass()
  text('Akram’s', 34, 10, 30, paper, 630)
  text('Atlas', 151, 10, 30, ice, 610)
  line(242, -19, 242, 19, '#50637a86')
  text('Astra 6.3', 261, 7, 20, quiet, 550)
  ctx.restore()
}
function brand(x, y, factor = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(factor, factor)
  compass()
  text('Astra', 34, 11, 33, paper, 635)
  text('6.3', 124, 11, 33, ice, 540)
  ctx.restore()
}
function hit(id, x, y, w, h, fn, label = id) {
  hot.push({ id, x, y, w, h, fn, label })
  return hover === id
}
function dotline(x, y, w) {
  line(x, y, x + w, y, '#92abc636')
}
function smallButton(id, label, x, y, w, selected = false) {
  rr(
    x,
    y,
    w,
    41,
    10,
    selected ? '#e2f6ff' : hover === id ? '#25384a' : '#0b1421',
    selected ? null : '#334455',
  )
  text(label, x + w / 2, y + 26.5, 16.5, selected ? '#03111d' : paper, 570, 'center', 'Inter', -0.018)
}
function spot(x, y, r = 5, col = ice) {
  haze(x, y, r * 4, col, 0.35)
  dot(x, y, r, col)
}
function chart(arr, x, y, w, h, col, mark = -1, base = null, fill = true, pad = 0.11) {
  const domain = base ? arr.concat(base) : arr,
    lo = Math.min(...domain),
    hi = Math.max(...domain)
  function coords(i, z) {
    return [
      x + (i * w) / (arr.length - 1),
      y + h - h * (pad + (hi === lo ? 0.5 : (z - lo) / (hi - lo)) * (1 - 2 * pad)),
    ]
  }
  if (lo < 0 && hi > 0) {
    let sy = coords(0, 0)[1]
    line(x, sy, x + w, sy, '#8195a544')
  }
  const trace = (a) => {
    ctx.beginPath()
    a.forEach((v, i) => {
      const p = coords(i, v)
      if (!i) ctx.moveTo(...p)
      else ctx.lineTo(...p)
    })
  }
  if (base) {
    ctx.save()
    ctx.setLineDash([4, 4])
    ctx.lineWidth = 1.4
    ctx.strokeStyle = '#aabecea6'
    trace(base)
    ctx.stroke()
    ctx.restore()
  }
  if (fill) {
    trace(arr)
    ctx.lineTo(x + w, y + h)
    ctx.lineTo(x, y + h)
    ctx.closePath()
    const g = ctx.createLinearGradient(x, y, x, y + h)
    g.addColorStop(0, rgb(col, 0.28))
    g.addColorStop(1, rgb(col, 0))
    ctx.fillStyle = g
    ctx.fill()
  }
  trace(arr)
  ctx.strokeStyle = col
  ctx.lineWidth = w > 200 ? 2.3 : 1.7
  ctx.lineJoin = 'round'
  ctx.stroke()
  if (mark >= 0) {
    const [mx, my] = coords(mark, arr[mark])
    if (w > 170) {
      ctx.setLineDash([3, 4])
      line(mx, y, mx, y + h, '#aabbca77')
      ctx.setLineDash([])
    }
    spot(mx, my, w > 175 ? 4 : 3, col)
  }
}
function header() {
  ctx.fillStyle = '#03070ef2'
  ctx.fillRect(0, 0, 1600, 98)
  atlasBrand(63, 53)
  let xx = 436
  for (const j of tabOrder) {
    const n = ['Globe', '107 indicators', 'Supply chain', 'Valuation', 'Long term'][j]
    const w = [78, 140, 127, 104, 114][j],
      id = 'tab' + j
    hit(id, xx, 24, w, 55, () => selectView(j), n)
    text(
      n,
      xx + w / 2,
      60,
      17.5,
      tab === j || hover === id ? paper : j === 4 ? ice : quiet,
      tab === j ? 635 : 490,
      'center',
      'Inter',
      -0.025,
    )
    if (tab === j) line(xx + 15, 81, xx + w - 15, 81, ice, 2.3)
    xx += w
  }
  hit(
    'method',
    1185,
    22,
    85,
    64,
    () => {
      $('notes').showModal()
    },
    'Model notes',
  )
  text('Method', 1227, 60, 17, hover === 'method' ? paper : quiet, 525, 'center')
  hit('movie', 1278, 27, 190, 49, startFilm, 'Watch the film')
  rr(1278, 27, 190, 49, 26, hover === 'movie' ? ice : '#eef8ff')
  text('▶', 1302, 58, 16, '#06111c', 620)
  text('Watch  32s', 1336, 59, 19, '#07101c', 620)
  hit('fullscreen', 1498, 24, 68, 58, fullScreen, 'Full screen')
  const fc = hover === 'fullscreen' ? ice : paper
  for (let a of [-1, 1])
    for (let b of [-1, 1]) {
      line(1531 + 11 * a, 52 + 11 * b, 1531 + 4 * a, 52 + 11 * b, fc, 2)
      line(1531 + 11 * a, 52 + 11 * b, 1531 + 11 * a, 52 + 4 * b, fc, 2)
    }
  dotline(42, 98, 1516)
}
function drawGlobeLabels(X, Y, R, accent, f) {
  const used = []
  const rows = runs[run].macro
  const centers = places.slice().sort((a, b) => b.z - a.z)
  for (const p of centers) {
    if (p.z < 0.22 || used.some((v) => v.i === p.i) || (f >= 0 && f !== p.i) || (p.i === 6 && f !== 6))
      continue
    const value = annualRegions(runs[run], p.i)[year],
      caption = percent(value)
    const phone = X === 480,
      size = phone ? 25 : 16,
      h = phone ? 56 : 34
    ctx.font = '530 ' + size + 'px Inter'
    ctx.letterSpacing = '0px'
    let width = ctx.measureText(regions[p.i]).width + (phone ? 131 : 96)
    let dx = p.x < X ? -1 : 1
    let x = p.x + dx * 61,
      y = p.y + (p.y < Y ? -46 : 46)
    if (X === 480) {
      x = Math.max(24 + width / 2, Math.min(936 - width / 2, x))
      y = Math.max(164, Math.min(730, y))
    } else {
      x = Math.max(380 + width / 2, Math.min(1213 - width / 2, x))
      y = Math.max(158, Math.min(636, y))
    }
    if (used.some((v) => Math.abs(v.x - x) < (v.w + width) / 2 + 6 && Math.abs(v.y - y) < h + 10)) continue
    if (Math.abs(x - p.x) > 99 || Math.abs(y - p.y) > 70) continue
    used.push({ x, y, w: width, i: p.i })
    line(p.x, p.y, x, y, '#baddf5b5', 0.95)
    rr(x - width / 2, y - h / 2, width, h, 7, '#061322df', '#7795ae72')
    text(regions[p.i], x - width / 2 + 13, y + size * 0.35, size, paper, 510, 'left', 'Inter', -0.012)
    mono(caption, x + width / 2 - 12, y + size * 0.33, size - 1, tone(value), 'right', 0)
    hit('loc' + p.i, x - width / 2, y - h / 2, width, h, () => lookAt(p.i), regions[p.i])
  }
}
function lookAt(i) {
  focus = focus === i ? -1 : i
  let coords = focus === -1 ? [23, 31] : hubs[focus][0]
  targetYaw = yaw + ((((coords[0] - yaw + 540) % 360) + 360) % 360) - 180
  targetTilt = coords[1]
  rotate = focus === -1
  targetScale = 1
}
const annualRegions = (r, i) =>
  Array.from({ length: 12 }, (_, y) =>
    r.macro.slice(y * 4, y * 4 + 4).reduce((v, row) => v + 0.25 * row[i + 107], 0),
  )
function maskEdge() {
  for (const [a, b] of [
    [0, 435],
    [1600, 1165],
  ]) {
    const fg = ctx.createLinearGradient(a, 0, b, 0)
    fg.addColorStop(0, '#03070efb')
    fg.addColorStop(0.73, '#03070eee')
    fg.addColorStop(1, '#03070e00')
    ctx.fillStyle = fg
    ctx.fillRect(Math.min(a, b), 88, Math.abs(a - b), 602)
  }
}
function overview(t) {
  const r = runs[run],
    b = run === 'mix' ? runs.liveBase : runs.base,
    y = r.y[year],
    isBase = run === 'base',
    accent = palettes[run]
  globe(t, 794, 397, 278 * scale, yaw, tilt, accent, focus, true, 1, flash)
  maskEdge()
  const title = focus < 0 ? 'World' : regions[focus],
    which = focus < 0 ? 7 : focus,
    values = annualRegions(r, which),
    ref = b.macro ? annualRegions(b, which) : null
  const x = 51,
    blue = tone(values[year])
  mono('REAL GDP GROWTH    /    ' + (2027 + year), x, 139, 15, quiet)
  text(title, x, 189, 39, paper, 575)
  text(percent(values[year]), x - 3, 267, 74, blue, 585, 'left', 'Inter', -0.069)
  chart(values, x, 289, 287, 73, blue, year, isBase ? null : ref)
  mono('2027', x, 380, 13)
  mono('2038', x + 286, 380, 13, quiet, 'right')
  if (focus < 0) {
    const gap = longGap(run, 'level', year)
    const on = hit('level', x + 42, 361, 203, 39, () => seeLong('level'), 'Compare world GDP in 2038')
    text(
      isBase ? 'Compare GDP →' : 'GDP ' + longDelta('level', gap) + ' vs base',
      x + 143,
      381,
      14.5,
      on ? paper : isBase ? ice : longColor(gap),
      510,
      'center',
      'Inter',
      -0.01,
    )
  }
  dotline(x, 406, 287)
  mono('ECONOMIC REGIONS', x, 435, 14, quiet)
  for (let i = 0; i < 7; i++) {
    const cy = 471 + i * 33,
      id = 'country' + i
    const on = hit(id, x - 9, cy - 22, 305, 32, () => lookAt(i), regions[i] + ' growth')
    const a = annualRegions(r, i),
      value = a[year]
    if (on || focus === i) rr(x - 9, cy - 22, 305, 32, 6, '#213348')
    text(regions[i], x, cy, 18, focus === i ? ice : '#e0e8f2', 490, 'left', 'Inter', -0.012)
    chart(a, x + 149, cy - 16, 48, 17, tone(value), -1, null, false)
    mono(percent(value), x + 287, cy, 16, tone(value), 'right', 0)
  }
  const right = 1251
  mono('ECONOMIC CHANNELS', right, 139, 15, quiet)
  for (let i = 0; i < 4; i++) {
    const [label, get, print] = metrics[i],
      v = get(y),
      z = 178 + i * 85,
      id = 'met' + i
    if (
      hit(
        id,
        right - 10,
        z - 25,
        316,
        79,
        () => {
          if (i === 3) {
            seeLong()
            return
          }
          tab = i === 0 ? 1 : 2
          if (i === 0) sig = 31
        },
        label,
      )
    )
      rr(right - 10, z - 25, 316, 79, 9, '#13263a')
    text(label, right, z, 17.5, '#d9e4f1', 500, 'left', 'Inter', -0.015)
    text(print(v), right, z + 38, 32, paper, 555)
    const previous = get(b.y[year]),
      gap = i === 0 ? v - previous : longChange('sales', v, previous)
    if (!isBase)
      text(
        Math.abs(gap) < 0.00001
          ? 'Same as base'
          : (i === 0 ? percent(gap, 1).slice(0, -1) + ' pp' : longDelta('sales', gap)) + ' vs base',
        right + 291,
        z + 39,
        14.5,
        longColor(gap),
        505,
        'right',
        'Inter',
        -0.016,
      )
    chart(
      r.y.map(get),
      right + 171,
      isBase ? z - 2 : z - 14,
      118,
      isBase ? 42 : 33,
      accent,
      year,
      isBase ? null : b.y.map(get),
    )
    if (i < 3) dotline(right, z + 56, 292)
  }
  const far = longGap(run, 'sales', 11),
    atEnd = year === 11 && !isBase
  const total = atEnd ? r.y.reduce((sum, row, i) => sum + row.sales - b.y[i].sales, 0) : 0
  const link = hit('long', right - 5, 486, 303, 50, () => seeLong(), 'Compare long-term revenue')
  rr(right - 5, 491, 303, 40, 8, link ? '#16354a' : '#0a1a28', '#2c5368')
  text(
    isBase ? 'Compare 2038 revenue' : atEnd ? '12-yr revenue vs base' : '2038 revenue',
    right + 8,
    517,
    16,
    ice,
    535,
    'left',
    'Inter',
    -0.009,
  )
  if (!isBase)
    text(
      atEnd ? signedMoney(Math.abs(total) < 0.05 ? 0 : total) : longDelta('sales', far) + ' vs base',
      right + 259,
      517,
      15.5,
      longColor(atEnd ? total : far),
      560,
      'right',
      'Inter',
      -0.02,
    )
  text('→', right + 278, 518, 19, ice, 535, 'center')
  const delta = (r.price / b.price - 1) * 100
  hit(
    'price',
    right - 10,
    544,
    317,
    138,
    () => {
      if (mask) mask = false
      else tab = 3
    },
    'SanDisk valuation',
  )
  mono('SNDK VALUE   /   DEC 2026', right, 568, 15, quiet)
  text(mask ? '$ —' : dol(r.price), right - 2, 633, 61, paper, 605, 'left', 'Inter', -0.059)
  text(
    mask
      ? 'Click to reveal'
      : isBase
        ? 'Per share  ·  12 Dec 2026'
        : percent(delta, 1) + ' vs ' + (run === 'mix' ? 'live' : 'original') + ' base per share',
    right,
    664,
    17,
    isBase ? quiet : tone(delta),
    500,
  )
  const actions = [
    ['minus', '−', () => (targetScale = Math.max(0.7, targetScale - 0.15))],
    [
      'spin',
      rotate ? 'Ⅱ' : '▶',
      () => {
        rotate = !rotate
        focus = -1
        targetYaw = yaw
      },
    ],
    ['plus', '+', () => (targetScale = Math.min(1.42, targetScale + 0.15))],
  ]
  for (let [i, [id, token, action]] of actions.entries()) {
    const mx = 794 + (i - 1) * 48,
      my = 656
    const on = hit(id, mx - 21, my - 20, 42, 40, action, id)
    dot(mx, my, 18, on ? '#224969' : '#0a1927ee')
    ring(mx, my, 18, '#5b819a94')
    text(token, mx, my + (i === 1 ? 4.6 : 6), i === 1 ? 13 : 21, paper, 480, 'center')
  }
}
function footer() {
  const col = palettes[run]
  let grad = ctx.createLinearGradient(0, 660, 0, 900)
  grad.addColorStop(0, '#03070e00')
  grad.addColorStop(0.19, '#050b14f7')
  grad.addColorStop(1, '#060c15')
  ctx.fillStyle = grad
  ctx.fillRect(0, 660, 1600, 240)
  dotline(42, 696, 1516)
  hit('play', 42, 701, 105, 58, toggleTimeline, year === 11 ? 'Replay years' : 'Play timeline')
  text(playing ? 'Ⅱ' : '▶', 52, 739, 17, paper, 580)
  mono('' + (year + 2027), 93, 741, 23, paper, 'left', 0)
  for (let i = 0; i < 12; i++) {
    let x = 220 + i * 117.4
    const on = hit(
      'year' + i,
      x - 55,
      702,
      110,
      57,
      () => {
        year = i
        playing = false
      },
      'Year ' + (2027 + i),
    )
    if (year === i) rr(x - 43, 710, 86, 43, 8, '#192c40', '#344c60')
    mono(String(2027 + i), x, 738, 17, year === i ? ice : on ? paper : quiet, 'center', 0)
  }
  let x = 46
  const ww = [156, 197, 185, 178, 210, 157, 201, 154]
  presets.forEach((k, i) => {
    let w = ww[i],
      on = hit(k, x, 772, w, 55, () => pick(k), names[k]),
      active = run === k,
      a = palettes[k]
    rr(
      x,
      772,
      w,
      55,
      10,
      active ? rgb(a, 0.15) : on ? '#1c2c3c' : '#101a27',
      active ? rgb(a, 0.82) : '#293644',
    )
    if (i !== 7) mono(String(i), x + 16, 805, 15, active ? a : '#7d91a7')
    else text('+', x + 13, 805, 20, ice, 510)
    text(i === 7 ? 'Mix inputs' : names[k], x + 41, 806, 17, active ? a : paper, 540, 'left', 'Inter', -0.02)
    x += w + 10
  })
  spot(55, 863, 4, col)
  text(notes[run], 72, 869, 16, '#b1bfd1', 500, 'left', 'Inter', -0.012)
  mono(run === 'mix' ? '128,000 LIVE PATHS' : '10,000,000 SAVED PATHS', 1545, 869, 15, col, 'right')
}
let sig = 31
const sNames =
  'World GDP|US GDP|Consumption|Private investment|Government spending|Exports|Imports|Income per person|Productivity|Compensation|GDP deflator|Technology investment|Residential investment|Durable goods|Business investment|Services|Computers|Lending standards|Industrial production|Payrolls|Capacity utilization|Unemployment|Consumer prices|Federal funds rate|Two-year yield|Ten-year yield|Japanese yen|Brent oil|Chip production|Construction jobs|Money supply|US business loans|Bank deposits|Bank loans|Real estate loans|Revolving credit|Business debt|Prime rate|Baa spread|Aaa spread|Late business loans|Late consumer loans|Delinquent loans|Business charge-offs|Consumer charge-offs|Total charge-offs|Insurer bond flows|Insurer mortgages|Financial risk|Credit conditions|P&C premiums|Commercial premiums|US credit ratio|China credit ratio|Euro credit ratio|Japan credit ratio|Korea credit ratio|India credit ratio|World credit ratio|Advanced economies|US bank credit|China bank credit|Euro bank credit|Japan bank credit|Korea bank credit|World bank credit|US annual GDP|China GDP|Euro area GDP|Japan GDP|South Korea GDP|India GDP|Federal balance|Government balance|Tax receipts|Federal spending|Public interest costs|Government debt|Household interest|Corporate interest|Disposable income|Savings rate|Debt service|Household wealth|Household debt|Mortgages|Property values|Household equities|Corporate value|Home price index|Business power price|Industrial power price|Gas prices|Copper prices|Import prices|Export prices|Rail prices|Producer prices|Electricity output|Computer prices|Chip prices|Chinese yuan|Korean won|Taiwan dollar|Malaysian ringgit|Singapore dollar|Thai baht'.split(
    '|',
  )
function signals(t) {
  const r = runs[run],
    m = r.macro
  let choose = sig
  text('107 economic indicators', 51, 161, 37, paper, 590)
  mono('48 QUARTERS    /    ' + names[run].toUpperCase(), 1060, 155, 15, palettes[run], 'right')
  for (let n = 0; n < 107; n++) {
    const x = 50 + (n % 12) * 85,
      y = 193 + Math.floor(n / 12) * 53
    const id = 'sig' + n,
      over = hit(
        id,
        x,
        y,
        81,
        49,
        () => {
          sig = n
        },
        sNames[n],
      )
    if (over) choose = n
    const arr = m.map((a) => a[n]),
      v = arr[year * 4 + 3],
      col = v >= 0 ? ice : bad,
      sel = over || n === sig
    rr(x, y, 81, 49, 5, rgb(col, 0.055 + 0.23 * Math.min(1, Math.abs(v))), sel ? paper : '#243347')
    mono(keys[n], x + 5, y + 15, keys[n].length > 10 ? 9.5 : 11, sel ? paper : '#c9d8e5', 'left', 0)
    chart(arr, x + 5, y + 20, 71, 24, col, year * 4 + 3, null, false, 0.16)
  }
  const arr = m.map((a) => a[choose]),
    v = arr[year * 4 + 3],
    color = v >= 0 ? ice : bad
  const x = 1126
  mono('INDICATOR ' + String(choose + 1).padStart(3, '0') + '   /   ' + keys[choose], x, 205, 16, quiet)
  text(sNames[choose], x, 263, Math.min(36, 765 / sNames[choose].length), paper, 580)
  text((v > 0 ? '+' : '') + v.toFixed(2) + 'σ', x, 338, 56, color, 570)
  mono('Q4 ' + (2027 + year), 1540, 330, 17, quiet, 'right')
  chart(arr, x, 369, 408, 139, color, year * 4 + 3)
  mono('2027', x, 535, 14)
  mono('2038', 1537, 535, 14, quiet, 'right')
  text('Quarterly averages, in standard deviations', x, 587, 18, paper, 450)
  text('from the model’s reference level.', x, 614, 18, paper, 450)
  const fixed = ['grid', 'train', 'compress', 'boom', 'freeze'].includes(run)
  if (fixed) {
    const on = hit('fixedInputs', x - 5, 630, 425, 43, () => seeLong(), 'See long-term effects')
    text(
      'Same 107 inputs as base. See long-term effects →',
      x,
      658,
      16,
      on ? paper : ice,
      500,
      'left',
      'Inter',
      -0.013,
    )
  } else text('Select a signal to inspect its history.', x, 658, 16, quiet, 455)
}
function pipes(x1, y1, x2, y2, color, bold, t, rate = 0.16) {
  let mid = (x1 + x2) * 0.5
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.bezierCurveTo(mid, y1, mid, y2, x2, y2)
  ctx.lineWidth = bold
  ctx.strokeStyle = rgb(color, 0.2)
  ctx.stroke()
  ctx.lineWidth = 1.2
  ctx.strokeStyle = rgb(color, 0.62)
  ctx.stroke()
  const a = (t * rate) % 1,
    p = 1 - a,
    x = x1 * p * p * p + 3 * a * p * mid + x2 * a * a * a,
    y = lerp(y1, y2, ease(a))
  spot(x, y, 3.2, color)
}
function chain(t) {
  const r = runs[run],
    y = r.y[year],
    col = palettes[run],
    b = run === 'mix' ? runs.liveBase : runs.base
  const columns = [
    [
      51,
      'Cloud operators',
      'Capital purchases',
      [
        ['Amazon', 'amzn'],
        ['Alphabet', 'goog'],
        ['Meta', 'meta'],
        ['Microsoft', 'msft'],
      ],
      y.cashPpe,
      0,
    ],
    [
      633,
      'AI storage orders',
      'Global demand',
      [
        ['Training', 'train'],
        ['On the server', 'local'],
        ['Shared storage', 'shared'],
        ['Saved context', 'context'],
      ],
      ai(y),
      1,
    ],
    [
      1215,
      'Flash suppliers',
      'All markets',
      [
        ['Samsung', 'rivals'],
        ['Kioxia / SanDisk', 'joint'],
        ['SK hynix', 'sk'],
        ['Micron', 'micron'],
        ['YMTC', 'ymtc'],
      ],
      y.output,
      2,
    ],
  ]
  for (const [x, name, detail, items, total, idx] of columns) {
    const color = [ice, '#adacff', amber][idx]
    mono('0' + (idx + 1) + '   /   ' + detail.toUpperCase(), x, 153, 15, color)
    text(name, x, 201, 32, paper, 575)
    const fmt = (v) => (idx ? num(v, 1) + ' EB' : dol(v, 1) + 'B')
    text(fmt(total), x, 267, 44, color, 585)
    items.forEach(([title, key], i) => {
      const cy = 318 + i * 56
      text(title, x, cy, 18, paper, 465)
      text(fmt(y[key]), x + 318, cy, 18, paper, 570, 'right')
      rr(x, cy + 13, 318, 5, 2, '#213146')
      rr(x, cy + 13, (318 * y[key]) / Math.max(...items.map((a) => y[a[1]])), 5, 2, color)
      if (idx === 0) pipes(x + 335, cy - 6, 501, 404, color, 1 + (y[key] / total) * 20, t + i * 1.7)
      if (idx === 1) {
        pipes(501, 404, x - 21, cy - 6, color, 1 + (y[key] / total) * 20, t + i * 1.7)
        pipes(x + 335, cy - 6, 1083, 404, color, 1 + (y[key] / total) * 20, t + i * 1.7)
      }
      if (idx === 2) pipes(x - 21, cy - 6, 1083, 404, color, 1 + (y[key] / total) * 20, t + i * 1.31)
    })
  }
  for (const [x, name] of [
    [501, 'Demand'],
    [1083, 'Market'],
  ]) {
    ring(x, 404, 40, '#53739277')
    dot(x, 404, 33, '#0d2336')
    ring(x, 404, 33, ice, 1.3)
    for (let i = 0; i < 7; i++)
      dot(x + 24 * Math.cos(t + i * 0.8976), 404 + 24 * Math.sin(t + i * 0.8976), 1.8, ice)
    spot(x, 404, 6, ice)
    text(name, x, 478, 16, '#b8cde4', 480, 'center')
  }
  dotline(50, 588, 1497)
  text('World flash orders', 51, 628, 17, quiet, 480)
  text(num(y.orders) + ' EB', 51, 668, 29, paper, 555)
  text('Output less orders', 357, 628, 17, quiet, 480)
  text((y.output > y.orders ? '+' : '') + num(y.output - y.orders, 1) + ' EB', 357, 668, 29, paper, 555)
  text('SanDisk revenue', 699, 628, 17, quiet, 480)
  text(dol(y.sales, 1) + 'B', 699, 668, 29, paper, 555)
  text('Links show how the three parts of the model interact.', 1031, 632, 17, quiet, 450)
  text('1 EB = 1 billion gigabytes. Each column has its own scale.', 1031, 661, 17, quiet, 450)
}
let replayTable = false
function valuation(t) {
  let x = 52,
    r = runs[run],
    col = palettes[run],
    b = run === 'mix' ? runs.liveBase : runs.base
  text('SanDisk', x, 184, 52, paper, 590)
  mono('MODEL VALUE  /  12 DEC 2026', x, 222, 16, quiet)
  text(mask ? '$ —' : dol(r.price), x - 4, 331, 101, col, 605, 'left', 'Inter', -0.072)
  const change = (r.price / b.price - 1) * 100
  text(
    mask
      ? 'Press H to reveal'
      : run === 'base'
        ? 'Per split-adjusted share'
        : percent(change, 1) + ' vs ' + dol(b.price) + ' base',
    x,
    373,
    22,
    paper,
    495,
  )
  hit(
    'hide',
    44,
    236,
    465,
    146,
    () => {
      mask = !mask
    },
    'Toggle share value',
  )
  const data = [
    ['Opening net funds', r.start],
    ['Cash flows through 2038', r.flows],
    ['Value after 2038', r.tail],
    ['Equity value', r.eq],
  ]
  for (let [i, [s, v]] of data.entries()) {
    const y = 446 + i * 55
    dotline(x, y - 34, 453)
    text(s, x, y, 20, i === 3 ? paper : quiet, 485)
    text(mask ? '—' : dol(v) + 'B', x + 453, y, 22, paper, 565, 'right')
  }
  const on = hit('cashTrend', x - 5, 632, 480, 45, () => seeLong('cash'), 'Compare free cash flow by year')
  text('Valued in Dec 2026. Compare annual cash flow →', x, 660, 17, on ? paper : ice, 470)
  const episodes = replayTable
  text(
    episodes ? 'Historical shocks and the AI boom' : 'Seven simulations of the same company',
    617,
    171,
    32,
    paper,
    565,
  )
  for (const [idx, label] of ['Presets', 'Replays'].entries()) {
    const id = 'compare' + idx,
      left = 1290 + idx * 123
    hit(
      id,
      left,
      139,
      115,
      41,
      () => {
        replayTable = !!idx
      },
      label,
    )
    smallButton(id, label, left, 139, 115, episodes === !!idx)
  }
  mono('USD PER SHARE     /     CHANGE FROM BASE', 617, 212, 15, quiet)
  let keys = (episodes ? [...historyRuns, 'base', 'boom', 'rebound'] : presets.slice(0, 7)).sort(
    (a, b) => runs[b].price - runs[a].price,
  )
  for (let [i, k] of keys.entries()) {
    const y = 268 + 55 * i,
      v = runs[k].price,
      delta = (v / runs.base.price - 1) * 100
    const color = palettes[k],
      id = 'value' + k
    if (hit(id, 606, y - 32, 928, 50, () => pick(k), names[k]) || k === run)
      rr(606, y - 32, 928, 50, 8, '#122435')
    text(names[k], 618, y, 20, k === run ? paper : '#c9d7e7', 530)
    if (!mask) {
      rr(800, y - 17, v * 4.01, 20, 4, color)
      text(dol(v), 1398, y, 23, paper, 600, 'right')
      mono(k === 'base' ? 'BASE' : percent(delta, 1), 1526, y, 18, color, 'right', 0)
    }
  }
  text(
    '10 million paths per preset  ·  1.208 billion diluted shares  ·  Value as of 12 Dec 2026',
    618,
    658,
    18,
    quiet,
    470,
  )
}
