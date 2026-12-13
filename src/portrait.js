const tall = matchMedia('(max-aspect-ratio:1/1)')
function veil(y, yy, opacity = 1) {
  const g = ctx.createLinearGradient(0, y, 0, yy)
  g.addColorStop(0, rgb('#03070e', opacity))
  g.addColorStop(0.55, rgb('#03070e', 0.86 * opacity))
  g.addColorStop(1, '#03070e00')
  ctx.fillStyle = g
  ctx.fillRect(0, Math.min(y, yy), 960, Math.abs(yy - y))
}
function phoneHeader(label, color = ice) {
  brand(76, 77, 1.32)
  line(339, 53, 339, 105, '#465970')
  mono(label, 373, 87, 23, color, 'left', 0.07)
}
function portraitSky(t) {
  ctx.fillStyle = '#03070e'
  ctx.fillRect(0, 0, 960, 1200)
  ctx.save()
  ctx.scale(0.95, 1.4)
  sky(t)
  ctx.restore()
}
function mobileGlobe(t) {
  const accent = palettes[run],
    i = focus < 0 ? 7 : focus,
    v = annualRegions(runs[run], i)[year]
  portraitSky(t)
  globe(t, 480, 452, 307 * scale, yaw, tilt, accent, focus, true, 1, flash)
  veil(0, 172)
  veil(900, 734)
  atlasBrand(64, 70, 1.97)
  hit('method', 817, 16, 116, 108, () => $('notes').showModal())
  ring(876, 69, 32, quiet, 2.8)
  text('i', 876, 82, 40, paper, 575, 'center')
  text(focus < 0 ? 'World GDP growth' : regions[focus] + ' GDP growth', 45, 854, 34, paper, 530)
  text(percent(v), 912, 858, 56, tone(v), 595, 'right')
}
function portraitFilm(t) {
  const base = runs.base,
    crisis = runs.crash,
    flat = runs.freeze,
    by = base.y[1],
    cy = crisis.y[1],
    fy = flat.y[1]
  portraitSky(t)
  const x = 53
  if (t < 4.4) {
    const d = ease(t / 4.4)
    globe(t, 492, 960 - 121 * d, 477 - 122 * d, -15 + 14 * t, 33, ice, -1, false)
    veil(0, 656)
    veil(1200, 1002, 0.94)
    phoneHeader('WORLD MODEL')
    text('I simulated the', x, 230, 95, paper, 570, 'left', 'Inter', -0.066)
    amberTitle('world economy.', x, 337, 103)
    rise(t, 0.83, () =>
      text('To price one share of SanDisk.', x + 4, 425, 50, paper, 470, 'left', 'Inter', -0.045),
    )
    mono('7 REGIONS   /   107 INDICATORS   /   2027–38', 480, 1135, 23, ice, 'center', 0.052)
  } else if (t < 8.55) {
    const s = t - 4.4
    globe(t, 581, 1230, 651 + s * 10, 38 + s * 5, 43, ice, -1, false, 0.59)
    veil(0, 1230, 1)
    phoneHeader('INSIDE THE MODEL')
    rise(s, 0.0, () => text('62,500 economic paths', x, 253, 68, paper, 545))
    rise(s, 0.46, () => text('× 160 flash price scenarios', x, 342, 59, '#ccdae7', 460))
    rise(s, 1.17, () => amberTitle('10,000,000 paths', x, 500, 100))
    const top = 626,
      left = 63,
      w = 833
    let g = base.macro
    ctx.save()
    ctx.beginPath()
    ctx.rect(left, top, w * ease(s / 2.2), 350)
    ctx.clip()
    for (let j = 0; j < 5; j++) line(left, top + 27 + j * 75, left + w, top + 27 + j * 75, '#64839e44')
    for (let i = 118; i < 146; i++) {
      ctx.strokeStyle = i % 4 === 0 ? '#8ef3ffce' : '#70bbff99'
      ctx.lineWidth = i % 4 === 0 ? 2.6 : 1.6
      ctx.beginPath()
      for (let k = 0; k < 48; k++) {
        const px = left + (w * k) / 47,
          py = top + 163 - (g[k][i] - 3) * 19.6
        if (!k) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
    }
    ctx.restore()
    mono('2027', left, 995, 24)
    mono('2038', left + w, 995, 24, quiet, 'right')
    mono('SAMPLE PATHS   /   WORLD GDP GROWTH', left, 1117, 23, ice)
  } else if (t < 11.65) {
    const s = t - 8.55
    globe(t, 480, 819, 298 + s * 8, 85 + 7 * s, 27, ice, -1, false)
    veil(0, 714)
    veil(1200, 1031, 0.94)
    phoneHeader('BASE CASE')
    text('SanDisk', x, 226, 69, paper, 555)
    rise(s, 0.23, () => {
      text(dol(base.price), x - 6, 391, 177, ice, 615, 'left', 'Inter', -0.08)
      text('Estimated value per share', x + 4, 466, 43, paper, 480)
    })
    mono('12 DEC 2026    /    SPLIT-ADJUSTED USD', 480, 1141, 22, '#cad3e0', 'center')
  } else if (t < 14.4) {
    const s = t - 11.65
    globe(t, 488, 735, 401 - 54 * ease(s / 1.9), -69 - 5 * s, 33, bad, -1, false, 1, s / 1.55)
    veil(0, 483)
    veil(1200, 1001, 0.96)
    phoneHeader('STRESS TEST   /   01', bad)
    rise(s, 0, () => {
      text('Bring back 2008.', x, 242, 100, paper, 610, 'left', 'Inter', -0.065)
      text('Replay two years of crisis shocks in 2027–28.', x + 3, 323, 39, '#ffd4cb', 465)
    })
    rise(s, 0.47, () => {
      mono('2028  /  WORLD GDP GROWTH', x + 6, 1143, 24, paper)
      text(percent(cy.gdp), 906, 1144, 56, bad, 600, 'right')
    })
  } else if (t < 19.2) {
    const s = t - 14.4
    globe(t, 1015, 149, 438 + 5 * s, -95 + s * 7, 34, bad, -1, false, 0.52)
    filmWash(1200)
    veil(776, 172, 0.91)
    phoneHeader('2008 REPLAY', bad)
    text('Inside the shock', x, 234, 83, paper, 590, 'left', 'Inter', -0.055)
    mono('2028 MODEL OUTPUT', x + 4, 327, 22, quiet)
    mono('BASE', 613, 327, 22, quiet, 'right')
    mono('CRISIS', 900, 327, 22, bad, 'right')
    const rows = [
      ['World growth', percent(by.gdp), percent(cy.gdp)],
      ['US business loans', percent(by.loans, 1), percent(cy.loans, 1)],
      ['Cloud expansion', dol(by.growth, 0) + 'B', dol(cy.growth, 0) + 'B'],
      ['AI flash orders', num(ai(by)) + ' EB', num(ai(cy)) + ' EB'],
    ]
    rows.forEach(([heading, old, v], i) => {
      const y = 418 + i * 108
      rise(s, 0.07 + i * 0.78, () => {
        line(x + 3, y - 62, 905, y - 62, '#a4b8ca55')
        text(heading, x + 3, y, 38, paper, 500)
        text(old, 617, y, 40, '#b8c7db', 505, 'right')
        text('→', 657, y, 39, quiet, 400)
        text(v, 902, y, 48, bad, 640, 'right')
      })
    })
    const m = crisis.macro
    ctx.save()
    ctx.beginPath()
    ctx.rect(50, 787, ease(s / 2.1) * 865, 240)
    ctx.clip()
    for (let n = 0; n < 107; n++) {
      const k = 56 + (n % 18) * 47.5,
        l = 798 + Math.floor(n / 18) * 36,
        arr = m.map((a) => a[n]),
        v = arr[7],
        color = v >= 0 ? ice : bad
      rr(k, l, 43, 31, 3, rgb(color, 0.07 + 0.24 * sat(Math.abs(v))))
      chart(arr, k + 2, l + 3, 39, 24, color, -1, null, false)
    }
    ctx.restore()
    mono('107 INDICATORS    /    48 QUARTERS', 58, 1068, 22, quiet)
    text('Lending uses annual log change. EB = billion gigabytes.', 58, 1132, 26, '#c4d0df', 455)
  } else if (t < 22.6) {
    const s = t - 19.2
    globe(t, 491, 887, 356 - 12 * s, -16 + s * 11, 32, bad, -1, false)
    veil(0, 726)
    veil(1200, 939)
    phoneHeader('2008 REPLAY', bad)
    text('SanDisk', x, 226, 69, paper, 550)
    text(dol(crisis.price), x - 6, 395, 178, bad, 615, 'left', 'Inter', -0.077)
    rise(s, 0.35, () =>
      text(
        'Down ' + percent((1 - crisis.price / base.price) * 100, 1).slice(1) + ' from ' + dol(base.price),
        x + 4,
        480,
        50,
        paper,
        490,
      ),
    )
    text('One other test hit harder.', x + 4, 1130, 50, '#ffe4dc', 505)
  } else if (t < 27.8) {
    const s = t - 22.6
    globe(t, 510, 1007, 343 + 3 * s, 99 + s * 9.5, 31, amber, -1, false, 1, s / 1.68)
    veil(0, 854)
    veil(1200, 1010)
    phoneHeader('STRESS TEST   /   02', amber)
    text('AI keeps running.', x, 234, 91, paper, 565, 'left', 'Inter', -0.06)
    rise(s, 0.38, () => {
      text('Storage orders', x, 327, 91, amber, 600, 'left', 'Inter', -0.06)
      text('stop growing.', x, 422, 91, amber, 600, 'left', 'Inter', -0.06)
    })
    rise(s, 1.46, () => {
      text('Hold AI flash orders at the 2026 pace', x + 4, 534, 42, paper, 485)
      text('for 12 years, before market shocks.', x + 4, 593, 42, paper, 485)
    })
    rise(s, 2.65, () => {
      mono('2028  /  WORLD GDP GROWTH', x + 6, 1141, 24, paper)
      text(percent(fy.gdp), 901, 1145, 56, mint, 600, 'right')
    })
  } else {
    const s = t - 27.8
    globe(t, 824, 952, 538 + 11 * s, 114 + s * 8, 44, ice, -1, false, 0.51)
    veil(0, 1100, 1)
    filmWash(1130)
    veil(1200, 726)
    phoneHeader('SANDISK   /   USD PER SHARE')
    text('One share, three estimates', x, 231, 66, paper, 585, 'left', 'Inter', -0.059)
    ;[
      ['Base case', base, ice],
      ['2008 replay', crisis, bad],
      ['Flat AI storage', flat, amber],
    ].forEach(([title, r, col], j) => {
      const y = 376 + j * 183
      rise(s, j * 0.23, (p) => {
        text(title, 60, y, 44, paper, 490)
        text(dol(r.price), 895, y, 64, col, 605, 'right')
        rr(61, y + 31, 833, 25, 6, '#172332')
        rr(61, y + 31, ((833 * r.price) / base.price) * p, 25, 6, col)
      })
    })
    mono('12 DEC 2026   /   MODEL ESTIMATES', 61, 937, 24, quiet)
    text('The crisis shocks last two years.', 58, 1047, 45, paper, 480)
    text('Flat orders last twelve.', 58, 1107, 45, paper, 480)
  }
  for (const b of [4.4, 8.55, 11.65, 14.4, 19.2, 22.6, 27.8]) {
    let a = 1 - sat((t - b) / 0.4)
    if (t >= b && a > 0) haze(703, 673, 1073, b === 11.65 ? bad : ice, 0.21 * a * a)
  }
}
