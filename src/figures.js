// The same SVG viewBox is used for desktop and phone. Data stay in model units.
function momentFigure(story, shown) {
  const W = 780,
    H = 512,
    soft = '#aec5dc',
    gray = '#7d99b2',
    edge = '#253a51',
    violet = '#aaaaff',
    pink = '#ff9cdb'
  let art = ''
  const out = (s) => (art += s)
  function label(s, x, y, n = 22, color = paper, anchor = 'start', weight = 510, mono = false) {
    out(
      '<text x="' +
        x +
        '" y="' +
        y +
        '" font-size="' +
        n +
        '" font-weight="' +
        weight +
        '" fill="' +
        color +
        '" text-anchor="' +
        anchor +
        '" ' +
        (mono
          ? 'style="font-family:Plex,monospace;letter-spacing:.055em"'
          : 'style="letter-spacing:' + (n > 30 ? '-.045em' : '-.018em') + '"') +
        '>' +
        s +
        '</text>',
    )
  }
  function rule(x, y, xx, yy, col = edge, w = 1, dash = '') {
    out(
      '<path d="M' +
        x +
        ' ' +
        y +
        ' L' +
        xx +
        ' ' +
        yy +
        '" stroke="' +
        col +
        '" stroke-width="' +
        w +
        '" ' +
        (dash ? 'stroke-dasharray="' + dash + '"' : '') +
        '/>',
    )
  }
  function circle(x, y, r, col) {
    out('<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + col + '"/>')
  }
  function bar(x, y, w, h, col, delay = 0, cl = 'mom-bar', round = 4) {
    out(
      '<rect class="' +
        cl +
        '" x="' +
        x +
        '" y="' +
        y +
        '" rx="' +
        round +
        '" width="' +
        Math.max(0, w) +
        '" height="' +
        h +
        '" fill="' +
        col +
        '" style="--wait:' +
        delay +
        's"/>',
    )
  }
  function stroke(d, col, w = 4, delay = 0) {
    out(
      '<path d="' +
        d +
        '" stroke="' +
        col +
        '" stroke-width="' +
        w +
        '" stroke-linecap="round" stroke-linejoin="round" fill="none" class="mom-line" pathLength="1" style="--wait:' +
        delay +
        's"/>',
    )
  }
  function note(t, x, y, col = ice) {
    circle(x + 6, y - 6, 5.4, col)
    label(t, x + 21, y, 19, soft)
  }
  function heading(title, unit = '') {
    label(title, 36, 52, 26, paper, 'start', 575)
    label(unit, 744, 51, 16, soft, 'end', 500, true)
    rule(36, 78, 744, 78)
  }
  function foot(caption) {
    rule(36, 442, 744, 442)
    label(caption, 36, 485, 20, soft)
  }
  function trendBox(rows, limit, hiddenLabel) {
    rows.forEach(([title, v, col], i) => {
      const y = 134 + 103 * i
      label(title, 38, y, 23, paper, 'start', 525)
      label(shown ? dol(v) : '?', 740, y, 27, shown ? col : soft, 'end', 605)
      bar(38, y + 20, 702, 19, '#1f3549', 0, '')
      if (shown) bar(38, y + 20, (702 * v) / limit, 19, col, 0.065 * i)
      else rule(41, y + 29, 735, y + 29, '#56708b', 1.5, '6 9')
    })
    foot(hiddenLabel)
  }
  const [a, b] = runs.base.y,
    c = runs.crash.y[1],
    d = distribution
  if (story.id === 'sales') {
    heading('Four numbers, one year', '2027 → 2028')
    const y0 = 257,
      x0 = 114,
      x1 = 426
    rule(x0, 108, x0, 405)
    rule(x1, 108, x1, 405)
    rule(x0 - 7, y0, x1 + 20, y0, '#53728b', 1.7, '5 8')
    label('0%', x0 - 23, y0 + 6, 19, gray, 'end')
    const series = [
      ['AI orders', ai(b) / ai(a), ice],
      ['SanDisk volume', b.volume / a.volume, mint],
      ['SanDisk sales', b.sales / a.sales, bad],
      ['Flash price', b.price / a.price, amber],
    ]
    series.forEach(([title, v, col], i) => {
      const active = shown || i < 2,
        yy = active ? y0 - (v - 1) * 330 : 284 + 76 * (i - 2)
      if (active) {
        stroke('M' + x0 + ' ' + y0 + ' L' + x1 + ' ' + yy, col, 4, 0.08 * i)
        circle(x1, yy, 10, col + '28')
        circle(x1, yy, 5, col)
      } else if (i === 2) bar(448, 256, 302, 130, '#0b1f33', 0, '', 12)
      label(title, 456, yy + 7, 21, active ? paper : gray)
      label(active ? diffPct(v, 1) : '?', 744, yy + 9, 27, active ? col : gray, 'end', 590)
    })
    circle(x0, y0, 6, paper)
    label('2027', x0, 419, 18, soft, 'middle')
    label('2028', x1, 419, 18, soft, 'middle')
    foot(
      shown
        ? 'More volume and less revenue coincide in ' + pctShare(d.both) + ' of weighted paths.'
        : 'Percentage change in annual averages from the base run.',
    )
  } else if (story.id === 'inference') {
    heading('Where the extra storage goes', 'BILLION GB')
    let angle = -Math.PI / 2
    const total = ai(b) - ai(a),
      cx = 205,
      cy = 257,
      r = 128
    function arc(s, e, col, w) {
      const path =
        'M' +
        (cx + r * Math.cos(s)) +
        ' ' +
        (cy + r * Math.sin(s)) +
        ' A' +
        r +
        ' ' +
        r +
        ' 0 ' +
        (e - s > Math.PI ? '1' : '0') +
        ' 1 ' +
        (cx + r * Math.cos(e)) +
        ' ' +
        (cy + r * Math.sin(e))
      out(
        '<path d="' +
          path +
          '" fill="none" stroke="' +
          col +
          '" stroke-width="' +
          w +
          '" class="mom-line" pathLength="1"/>',
      )
    }
    arc(angle, angle + tau - 0.001, edge, 37)
    const parts = [
      ['Saved context', 'context', ice],
      ['Shared storage', 'shared', violet],
      ['On the server', 'local', mint],
      ['Training', 'train', amber],
    ]
    parts.forEach(([title, key, col], i) => {
      const add = demandDelta(key),
        span = (tau * add) / total,
        y = 166 + i * 67
      if (shown) arc(angle + 0.014, angle + span - 0.014, col, 37)
      angle += span
      circle(398, y - 8, 6, shown ? col : gray)
      label(title, 419, y, 22, paper)
      label(shown ? '+' + num(add, 1) : '?', 739, y, 25, shown ? col : gray, 'end', 570)
      if (i < 3) rule(398, y + 25, 739, y + 25)
    })
    label('+' + num(total, 1), cx, 263, 44, paper, 'middle', 590)
    label('TOTAL EB', cx, 299, 16, soft, 'middle', 500, true)
    foot(
      shown
        ? 'Saved context, shared storage and server storage all support inference.'
        : 'One exabyte (EB) equals a billion gigabytes.',
    )
  } else if (story.id === 'efficiency') {
    heading('Change in value per share', 'VS. ' + dol(runs.base.price))
    const rows = [
      ['Training held flat', 'train', violet],
      ['25% less new grid capacity', 'grid', amber],
      ['6× context compression', 'compress', pink],
    ]
    rows.forEach(([title, k, col], i) => {
      const y = 137 + i * 107,
        v = runs[k].price
      label(title, 39, y, 23)
      label(shown ? dol(v) : '?', 740, y, 26, shown ? paper : gray, 'end', 555)
      bar(39, y + 21, 541, 20, edge, 0, '')
      if (shown) bar(39, y + 21, (541 * (1 - v / runs.base.price)) / 0.25, 20, col, 0.05 * i)
      label(shown ? runDelta(k) : '—', 742, y + 42, 29, shown ? col : gray, 'end', 610)
    })
    foot(
      shown
        ? 'Longer bars mean a bigger loss against the same base.'
        : 'Each test starts from the same base and changes one assumption.',
    )
  } else if (story.id === 'regions') {
    heading('Real GDP growth by region', '2008 REPLAY  /  2028')
    const rows = regions.map((r, i) => [r, annualRegions(runs.crash, i)[1]])
    const middle = 487
    rule(middle, 93, middle, 422, '#597591', 1.4)
    rows.forEach(([t, g], i) => {
      const y = 125 + 45.7 * i,
        width = Math.abs(g) * 40,
        edge0 = g >= 0 ? middle : middle - width,
        col = tone(g)
      label(t, 38, y + 5, 21, paper)
      if (shown) {
        out('<g transform="translate(' + middle + ' 0) scale(' + (g < 0 ? -1 : 1) + ' 1)">')
        bar(0, y - 10, width, 16, col, 0.055 * i)
        out('</g>')
      } else rule(214, y - 3, 610, y - 3, '#456177', 1, '4 7')
      label(shown ? percent(g) : '?', 740, y + 5, 23, shown ? col : soft, 'end', 560)
    })
    foot(
      'World growth moves from ' +
        percent(b.gdp) +
        ' in the base case to ' +
        percent(c.gdp) +
        ' in the replay.',
    )
  } else if (story.id === 'glut') {
    heading('Global flash output vs. orders', '2028  /  EB')
    note('Orders', 40, 121, ice)
    note('Output above orders', 217, 121, amber)
    ;[
      ['Base case', b],
      ['2008 replay', c],
    ].forEach(([title, v], i) => {
      const y = 184 + i * 137,
        px = 692 / 1900,
        s = surplus(v),
        isOpen = shown || i === 0
      label(title, 40, y, 22, paper)
      label(isOpen ? '+' + num(s, 1) + ' EB' : '?', 740, y, 26, isOpen ? amber : gray, 'end', 590)
      bar(40, y + 20, px * v.orders, 38, ice, i * 0.06, 'mom-bar', 3)
      if (isOpen) bar(40 + px * v.orders, y + 20, px * s, 38, amber, i * 0.06 + 0.09, 'mom-bar', 2)
      else rule(40 + px * v.orders + 10, y + 39, 736, y + 39, '#597492', 2, '4 6')
      label(num(v.orders) + ' ordered', 40, y + 89, 19, soft)
      label(isOpen ? num(v.output) + ' made' : 'How much gets made?', 740, y + 89, 19, soft, 'end')
    })
    foot(
      shown
        ? 'Factories make ' +
            diffPct(c.output, b.output).slice(1) +
            ' less. The gap widens by ' +
            num(surplus(c) - surplus(b), 1) +
            ' EB.'
        : 'The top bar includes the base surplus of ' + num(surplus(b), 1) + ' EB.',
    )
  } else if (story.id === 'history') {
    heading('Four replays, same starting point', 'USD PER SHARE')
    const ref = runs.base.price,
      px = 4.3,
      baseX = 243 + ref * px
    historyRuns.forEach((k, i) => {
      const y = 139 + i * 79,
        v = runs[k].price,
        col = v > ref ? mint : bad
      label(
        ['2000 · Dot-com', '2008 · Credit', '2020 · Pandemic', '2022 · Inflation'][i],
        38,
        y + 7,
        21,
        paper,
      )
      if (shown) {
        bar(243, y - 12, v * px, 22, col, 0.075 * i)
        label(dol(v), 740, y + 8, 24, col, 'end', 595)
      } else {
        rule(243, y, 655, y, '#456177', 1, '5 7')
        label('?', 740, y + 8, 24, gray, 'end')
      }
    })
    rule(baseX, 96, baseX, 403, '#f3fbffbd', 1.5, '5 5')
    label('Base ' + dol(ref), baseX, 426, 17, paper, 'middle', 565)
    foot(
      shown
        ? 'In the 2020 replay, world GDP rebounds ' +
            percent(runs.pandemic.y[1].gdp).slice(1) +
            ' in the second year.'
        : 'Each replay starts in 2027 and lasts eight quarters.',
    )
  } else if (story.id === 'boom') {
    heading('SanDisk annual revenue', 'USD BILLIONS')
    const x = (i) => 95 + i * 56.6,
      y = (v) => 403 - v * 4.15
    const lines = [
      ['Base case', 'base', ice, 39],
      ['2008 replay', 'crash', bad, 221],
      ['2008 + AI boom', 'rebound', violet, 449],
    ]
    for (let j = 0; j <= 60; j += 15) {
      rule(x(0), y(j), x(11), y(j))
      label('$' + j, x(0) - 18, y(j) + 6, 17, soft, 'end')
    }
    for (let j of [0, 3, 6, 9, 11]) label(j + 2027, x(j), 431, 17, soft, 'middle')
    lines.forEach(([title, k, col, l], i) => {
      const vals = runs[k].y.map((y) => y.sales)
      note(title, l, 119, i === 2 && !shown ? gray : col)
      if (!shown && i === 2) return
      stroke(
        vals.map((n, j) => (j ? 'L' : 'M') + x(j) + ' ' + y(n)).join(' '),
        col,
        i === 2 ? 5 : 3.25,
        0.05 * i,
      )
      circle(x(11), y(vals[11]), 5, col)
    })
    foot(
      shown
        ? '2038 revenue   ·   Combined ' +
            bn(runs.rebound.y[11].sales) +
            '    /    Crisis ' +
            bn(runs.crash.y[11].sales) +
            '    /    Base ' +
            bn(runs.base.y[11].sales)
        : 'The two changes run together in a separate simulation.',
    )
  } else if (story.id === 'freeze') {
    heading('How long does the shock last?', 'USD PER SHARE')
    const rows = [
      ['Base case', 'base', ice, 0],
      ['2008 replay', 'crash', bad, 2],
      ['Flat AI orders', 'freeze', amber, 12],
    ]
    for (let j of [0, 3, 6, 9, 11]) label(j + 2027, 232 + j * 33, 134, 16, soft, 'middle')
    rows.forEach(([title, k, col, dur], i) => {
      const y = 194 + i * 94
      label(title, 38, y + 7, 21, paper)
      for (let j = 0; j < 12; j++)
        bar(218 + j * 33, y - 14, 28, 28, j < dur ? col : '#20364d', 0.04 * j, 'mom-hist', 4)
      const reveal = shown || i < 2
      label(reveal ? dol(runs[k].price) : '?', 742, y + 10, 28, reveal ? col : soft, 'end', 595)
    })
    foot('One square is one year. Color marks when the shock is applied.')
  } else {
    heading('What one share is worth', 'BASE  /  WEIGHTED')
    const bins = d.bins.slice(0, 50).concat(d.bins.slice(50).reduce((x, y) => x + y, 0))
    const x = (n) => 79 + (n / 5) * 12.9,
      y = (v) => 392 - (273 * v) / 0.08
    for (let j = 0; j <= 8; j += 2) {
      rule(x(0), y(j / 100), 740, y(j / 100))
      label(j + '%', x(0) - 12, y(j / 100) + 7, 17, soft, 'end')
    }
    bins.forEach((v, i) => {
      const col = shown && i * d.binWidth < d.p50 ? ice : '#6596ce'
      out(
        '<g><title>' +
          dol(i * 5, 0) +
          (i === 50 ? '+' : ' to ' + dol(i * 5 + 5, 0)) +
          ', ' +
          pctShare(v, 2) +
          '</title>',
      )
      bar(x(i * 5), y(v), 10.2, 392 - y(v), col, i * 0.01, 'mom-hist', 1.6)
      out('</g>')
    })
    for (let j = 0; j <= 250; j += 50)
      label('$' + j + (j === 250 ? '+' : ''), x(j) + 4, 422, 17, soft, 'middle')
    rule(x(d.mean), 114, x(d.mean), 392, amber, 2, '6 4')
    label('Mean  ' + dol(d.mean), x(d.mean) + 23, 142, 21, amber)
    if (shown) {
      rule(x(d.p50), 107, x(d.p50), 392, paper, 2)
      label('Median  ' + dol(d.p50), x(d.mean) + 23, 184, 21, paper)
      rule(x(d.p50), 180, x(d.mean) + 12, 180, paper, 1.3)
    }
    foot('Each bar shows the share of model weight in a $5 range.')
  }
  return (
    '<svg viewBox="0 0 ' +
    W +
    ' ' +
    H +
    '" role="img" aria-label="' +
    (shown ? story.summary : story.ask) +
    '">' +
    art +
    '</svg>'
  )
}
