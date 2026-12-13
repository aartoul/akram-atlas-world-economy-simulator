// Export the actual chart, typography and globe locally. No remote image service.
async function posterImage(i, r) {
  const s = stories[i],
    col = r ? s.color : ice
  const poster = document.createElement('canvas')
  poster.width = 1440
  poster.height = 1800
  const g = poster.getContext('2d', { alpha: false })
  g.scale(1.5, 1.5)
  g.fillStyle = bg
  g.fillRect(0, 0, 960, 1200)
  const landscape = c.width / c.height > 1.1
  if (landscape) g.drawImage(c, c.width * 0.33, 0, c.width * 0.67, c.height, 0, 0, 961, 806)
  else g.drawImage(c, 0, 0, 960, 900)
  const scrim = g.createLinearGradient(0, 0, 960, 0)
  scrim.addColorStop(0, '#030913ff')
  scrim.addColorStop(0.37, '#030913e9')
  scrim.addColorStop(1, '#03091373')
  g.fillStyle = scrim
  g.fillRect(0, 0, 960, 1200)
  const fade = g.createLinearGradient(0, 0, 0, 825)
  fade.addColorStop(0, '#030913be')
  fade.addColorStop(0.25, '#03091373')
  fade.addColorStop(0.44, '#030913a1')
  fade.addColorStop(0.7, '#030913f3')
  fade.addColorStop(0.96, '#030913')
  g.fillStyle = fade
  g.fillRect(0, 0, 960, 1200)
  function put(str, x, y, size, weight, color, align = 'left', mono = false) {
    g.font = weight + ' ' + size + 'px ' + (mono ? 'Plex' : 'Inter')
    g.letterSpacing = size * (mono ? 0.038 : size >= 50 ? -0.056 : -0.022) + 'px'
    g.fillStyle = color
    g.textAlign = align
    g.fillText(str, x, y)
  }
  function lines(str, size, bold, max) {
    g.font = bold + ' ' + size + 'px Inter'
    g.letterSpacing = size * (size >= 50 ? -0.056 : -0.022) + 'px'
    let rows = ['']
    for (const w of str.split(' ')) {
      const test = (rows.at(-1) + ' ' + w).trim()
      if (g.measureText(test).width > max) rows.push(w)
      else rows[rows.length - 1] = test
    }
    return rows
  }
  g.save()
  g.translate(68, 62)
  g.scale(1.16, 1.16)
  for (let j = 0; j < 12; j++) {
    g.rotate(pi / 6)
    g.fillStyle = j % 3 === 0 ? paper : ice
    g.beginPath()
    g.moveTo(-2.5, -3)
    g.lineTo(0, -(j % 3 === 0 ? 23 : 16))
    g.lineTo(2.5, -3)
    g.fill()
  }
  g.restore()
  put('Akram’s', 107, 76, 39, 655, paper)
  put('Atlas', 259, 76, 39, 590, ice)
  put('ASTRA 6.3   /   SANDISK     ' + twoDigits(i + 1) + ' ⁄ 09', 911, 70, 20, 500, '#cae2f7', 'right', true)
  g.fillStyle = '#39526a'
  g.fillRect(48, 107, 864, 1)
  put(s.era.toUpperCase(), 49, 152, 20, 500, col, 'left', true)
  const title = r ? s.title : s.ask
  let size = 58,
    t = lines(title, size, 600, 852)
  while (t.length > 2) {
    size--
    t = lines(title, size, 600, 852)
  }
  if (t.length === 2) {
    let balance = t
    for (let width = 840; width > 340; width -= 12) {
      const candidate = lines(title, size, 600, width)
      if (candidate.length > 2) break
      if (
        Math.abs(candidate[0].length - candidate[1].length) < Math.abs(balance[0].length - balance[1].length)
      )
        balance = candidate
    }
    t = balance
  }
  t.forEach((str, j) => put(str, 46, 218 + j * 61, size, 600, paper))
  const baseline = t.length === 2 ? 377 : 332
  const hero = r ? s.result : s.lead,
    unit = r ? s.unit : s.leadUnit
  let amount = 99
  g.font = '610 ' + amount + 'px Inter'
  g.letterSpacing = '-4px'
  while (g.measureText(hero).width > 844) {
    amount--
    g.font = '610 ' + amount + 'px Inter'
  }
  put(hero, 42, baseline, amount, 610, col)
  put(unit, 50, baseline + 45, 31, 515, paper)
  const plain = (r ? s.why : s.setup).replace(/<\/?b>/g, '')
  let fs = 28,
    para = lines(plain, fs, 455, 857)
  while (para.length > (t.length === 2 ? 3 : 4)) {
    fs -= 0.5
    para = lines(plain, fs, 455, 857)
  }
  para.forEach((l, j) => put(l, 50, baseline + 95 + fs * 1.26 * j, fs, 455, '#c3d5e6'))
  const markup = momentFigure(s, r)
  const fonts = Array.from(document.styleSheets[0].cssRules)
    .filter((q) => q.type === CSSRule.FONT_FACE_RULE)
    .map((q) => q.cssText)
    .join('\n')
  const svg = markup
    .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1326" height="870" ')
    .replace(/(<svg[^>]*>)/, '$1<style>' + fonts + 'text{font-family:Inter,Arial,sans-serif}</style>')
  const link = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const fig = new Image()
    fig.src = link
    await fig.decode()
    g.fillStyle = '#091729'
    g.strokeStyle = '#274560'
    g.lineWidth = 1.5
    g.beginPath()
    g.roundRect(46, 567, 868, 570, 20)
    g.fill()
    g.stroke()
    g.drawImage(fig, 46, 567, 868, 570)
  } finally {
    URL.revokeObjectURL(link)
  }
  put('MODEL ESTIMATES    /    12 DEC 2026', 49, 1177, 18, 500, '#afc8df', 'left', true)
  put('10M PATHS PER RUN', 912, 1177, 18, 500, ice, 'right', true)
  return new Promise((ok, bad) =>
    poster.toBlob((b) => (b ? ok(b) : bad(new Error('PNG encoding failed'))), 'image/png'),
  )
}
$('momSave').onclick = async () => {
  const b = $('momSave'),
    i = tour.index,
    r = tour.shown
  stopMoments()
  b.disabled = true
  b.textContent = 'Preparing…'
  try {
    const file = await posterImage(i, r)
    const link = document.createElement('a')
    link.href = URL.createObjectURL(file)
    link.download =
      'Akram Atlas - ' +
      twoDigits(i + 1) +
      ' ' +
      stories[i].short.replaceAll('/', '-') +
      ' - ' +
      (r ? 'Result' : 'Question') +
      '.png'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 15000)
    if (i === tour.index && r === tour.shown) b.textContent = 'PNG ready ✓'
  } catch (err) {
    console.error(err)
    b.textContent = 'Retry PNG ↓'
  } finally {
    b.disabled = false
    setTimeout(() => {
      if (!b.disabled) b.textContent = 'Save PNG ↓'
    }, 1900)
  }
}
