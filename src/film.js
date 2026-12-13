// Deterministic 32-second cut. Every readout uses an actual model output.
function withAlpha(a, fn) {
  ctx.save()
  ctx.globalAlpha *= sat(a)
  fn()
  ctx.restore()
}
function rise(t, start, fn, duration = 0.55) {
  const f = 1 - Math.pow(1 - sat((t - start) / duration), 4)
  if (f > 0) {
    ctx.save()
    ctx.translate(0, (1 - f) * 25)
    ctx.globalAlpha *= f
    fn(f)
    ctx.restore()
  }
}
function filmWash(width = 950) {
  const g = ctx.createLinearGradient(0, 0, width, 0)
  g.addColorStop(0, '#020610fc')
  g.addColorStop(0.49, '#020610ee')
  g.addColorStop(0.75, '#02061094')
  g.addColorStop(1, '#02061000')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, width, 1200)
}
function tag(s, x, y, color = ice) {
  spot(x + 6, y - 7, 5, color)
  mono(s, x + 27, y, 21, color, 'left', 0.08)
}
function filmHeader(label, col = ice) {
  brand(103, 82, 1.23)
  line(348, 60, 348, 106, '#70879e7f')
  mono(label, 378, 91, 21, col, 'left', 0.11)
}
function amberTitle(s, x, y, font) {
  const g = ctx.createLinearGradient(x, 0, x + 640, 0)
  g.addColorStop(0, '#e7fcff')
  g.addColorStop(0.5, '#81e6ff')
  g.addColorStop(1, '#58b5ff')
  text(s, x, y, font, g, 635, 'left', 'Inter', -0.061)
}
function film(t) {
  sky(t)
  const base = runs.base,
    crisis = runs.crash,
    flat = runs.freeze
  const by = base.y[1],
    cy = crisis.y[1],
    fy = flat.y[1]
  const cx = 78
  if (t < 4.4) {
    const s = t,
      cam = ease(t / 4.4)
    globe(t, 1290 - 60 * cam, 456 + 22 * cam, 566 - 118 * cam, -19 + t * 13.3, 31, ice, -1, false, 1)
    filmWash(1090)
    filmHeader('WORLD MODEL')
    text('I simulated the', cx, 330 - 10 * cam, 92, paper, 565, 'left', 'Inter', -0.063)
    amberTitle('world economy.', cx, 430 - 10 * cam, 97)
    rise(s, 1.04, () =>
      text('To price one share of SanDisk.', cx + 3, 535, 47, '#d7e2ef', 480, 'left', 'Inter', -0.041),
    )
    rise(s, 0.19, () => {
      line(cx + 6, 670, cx + 582, 670, '#57759180')
      mono('7 REGIONS    /    107 INDICATORS', cx + 6, 721, 23, ice)
      mono('2027 – 2038', cx + 6, 765, 20, quiet)
    })
  } else if (t < 8.55) {
    const s = t - 4.4
    globe(t, 1409, 492, 525 + s * 12, 44 + 7 * s, 28, ice, -1, false, 0.74)
    filmWash(1200)
    filmHeader('INSIDE THE MODEL')
    const p = base.macro
    const left = 88,
      top = 497
    ctx.save()
    ctx.beginPath()
    ctx.rect(left, top, 938 * ease(s / 1.95), 255)
    ctx.clip()
    for (let i = 118; i < 146; i++) {
      const x0 = left,
        y0 = top + 120
      ctx.lineWidth = i % 4 === 0 ? 2.2 : 1.38
      ctx.strokeStyle = i % 4 === 0 ? '#81edffb0' : '#69a9ff6c'
      ctx.beginPath()
      for (let k = 0; k < 48; k++) {
        let x = x0 + k * 19.8,
          y = y0 - (p[k][i] - 3) * 14.5
        if (k === 0) ctx.moveTo(x0, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
    ctx.restore()
    rise(s, 0.0, () => {
      text('62,500 economic paths', cx, 233, 61, paper, 540)
    })
    rise(s, 0.46, () => text('× 160 flash price scenarios', cx, 320, 56, '#c9d9e9', 480))
    rise(s, 1.17, () => amberTitle('10,000,000 paths', cx, 457, 94))
    mono('SAMPLE  /  WORLD GDP GROWTH', 87, 785, 18, quiet)
    mono('2027', 88, 748, 17)
    mono('2038', 1016, 744, 17, quiet, 'right')
  } else if (t < 11.65) {
    const s = t - 8.55
    globe(t, 1126, 454, 367 + 5 * s, 81 + s * 5, 34, ice, -1, false)
    filmWash(843)
    filmHeader('BASE CASE')
    text('SanDisk', cx, 317, 75, paper, 580)
    rise(s, 0.23, () => {
      text(dol(base.price), cx - 6, 495, 162, ice, 610, 'left', 'Inter', -0.075)
      text('Estimated value per share', cx + 3, 576, 41, paper, 450)
    })
    mono('12 DEC 2026    /    SPLIT-ADJUSTED USD', cx + 6, 767, 19, quiet)
  } else if (t < 14.4) {
    const s = t - 11.65,
      q = ease(s / 1.95)
    globe(t, 808, 595, 440 - 74 * q, -60 - s * 11, 33, bad, -1, false, 1, s / 1.6)
    const gr = ctx.createLinearGradient(0, 0, 0, 710)
    gr.addColorStop(0, '#020610fc')
    gr.addColorStop(0.36, '#020610c9')
    gr.addColorStop(1, '#02061000')
    ctx.fillStyle = gr
    ctx.fillRect(0, 0, 1600, 900)
    filmHeader('STRESS TEST   /   01', bad)
    rise(s, 0, () => {
      text('Bring back 2008.', 800, 310, 102, paper, 640, 'center', 'Inter', -0.065)
      text('Replay two years of crisis shocks in 2027–28.', 800, 385, 40, '#ffd5ce', 480, 'center')
    })
  } else if (t < 19.2) {
    const s = t - 14.4
    globe(t, 1340, 479, 388 + s * 7, -88 + s * 10.2, 34, bad, -1, false)
    filmWash(1310)
    filmHeader('2008 REPLAY', bad)
    text('Inside the shock', cx, 216, 70, paper, 605)
    mono('2028 MODEL OUTPUT', cx + 4, 299, 19, quiet)
    mono('BASE', 612, 299, 19, quiet, 'right')
    mono('CRISIS', 907, 299, 19, bad, 'right')
    const list = [
      ['World growth', percent(by.gdp), percent(cy.gdp)],
      ['US business loans', percent(by.loans, 1), percent(cy.loans, 1)],
      ['Cloud expansion', dol(by.growth, 0) + 'B', dol(cy.growth, 0) + 'B'],
      ['AI flash orders', num(ai(by)) + ' EB', num(ai(cy)) + ' EB'],
    ]
    list.forEach(([caption, old, v], i) => {
      const y = 381 + i * 114
      rise(s, 0.07 + i * 0.78, () => {
        line(cx + 3, y - 57, 910, y - 57, '#9dbcdf40')
        text(caption, cx + 4, y, 35, paper, 490)
        text(old, 612, y, 37, '#b7c3d4', 540, 'right')
        text('→', 670, y, 35, quiet, 430)
        text(v, 907, y, 46, bad, 640, 'right')
      })
    })
    rise(s, 0.64, () =>
      text('Lending uses annual log change. EB = billion gigabytes.', cx + 4, 824, 22, quiet, 475),
    )
  } else if (t < 22.6) {
    const s = t - 19.2
    globe(t, 1232, 433, 441 - 24 * s, 10 + s * 6, 34, bad, -1, false)
    filmWash(920)
    filmHeader('2008 REPLAY', bad)
    text('SanDisk', cx, 287, 67, paper, 565)
    text(dol(crisis.price), cx - 6, 472, 160, bad, 615, 'left', 'Inter', -0.076)
    rise(s, 0.35, () => {
      text(
        'Down ' + percent((1 - crisis.price / base.price) * 100, 1).slice(1) + ' from ' + dol(base.price),
        cx + 5,
        558,
        43,
        paper,
        505,
      )
    })
    text('One other test hit harder.', cx + 4, 741, 42, '#f8bcac', 490)
  } else if (t < 27.8) {
    const s = t - 22.6
    globe(t, 1224, 443, 406 + s * 7, 89 + s * 8.2, 29, amber, -1, false, 1, s / 1.7)
    filmWash(1100)
    filmHeader('STRESS TEST   /   02', amber)
    text('AI keeps running.', cx, 282, 78, paper, 585, 'left', 'Inter', -0.055)
    rise(s, 0.38, () => {
      text('Storage orders', cx, 374, 78, amber, 595, 'left', 'Inter', -0.055)
      text('stop growing.', cx, 463, 78, amber, 595, 'left', 'Inter', -0.055)
    })
    rise(s, 1.46, () => {
      text('Hold AI flash orders at the 2026 pace', cx + 3, 581, 36, paper, 490)
      text('for 12 years, before market shocks.', cx + 3, 631, 36, paper, 490)
    })
    rise(s, 2.65, () => tag('2028 WORLD GROWTH    ' + percent(fy.gdp), cx + 4, 777, mint))
  } else {
    const s = t - 27.8
    globe(t, 1504, 510, 492 + 6 * s, 154 + s * 5, 34, ice, -1, false, 0.65)
    filmWash(1410)
    filmHeader('SANDISK   /   USD PER SHARE')
    text('One share, three estimates', cx, 228, 68, paper, 570, 'left', 'Inter', -0.057)
    ;[
      ['Base case', base, ice],
      ['2008 replay', crisis, bad],
      ['Flat AI storage', flat, amber],
    ].forEach(([title, r, col], j) => {
      const y = 356 + j * 127
      rise(s, j * 0.23, (p) => {
        text(title, 82, y, 36, paper, 500)
        rr(370, y - 34, 470 * (r.price / base.price) * p, 36, 5, col)
        text(dol(r.price), 1018, y + 2, 46, col, 630, 'right')
      })
    })
    mono('12 DEC 2026    /    MODEL ESTIMATES', 84, 744, 21, quiet)
    text('The crisis shocks last two years. Flat orders last twelve.', 83, 801, 29, '#dbe7ee', 480)
  }
  // Small, fast light changes between beats. No data interpolation.
  for (const boundary of [4.4, 8.55, 11.65, 14.4, 19.2, 22.6, 27.8]) {
    const a = 1 - sat((t - boundary) / 0.36)
    if (t >= boundary && a > 0) haze(1285, 376, 1350, boundary === 11.65 ? bad : ice, 0.26 * a * a)
  }
}
