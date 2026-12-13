const { chromium } = require('playwright')
const path = require('node:path'),
  { pathToFileURL } = require('node:url'),
  assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
    headless: true,
    args: [
      '--enable-unsafe-swiftshader',
      '--disable-renderer-backgrounding',
      '--disable-background-timer-throttling',
    ],
  })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 940 }, offline: true }),
      errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('request', (q) => {
      if (q.url().startsWith('http')) errors.push(q.url())
    })
    const file = process.argv[2] || 'docs/index.html'
    await page.goto(pathToFileURL(path.resolve(file)).href)
    const check = (exp, timeout = 5000) => page.waitForFunction(exp, null, { timeout })
    const state = (exp) => page.evaluate(exp)
    const key = (k) => page.keyboard.press(k)
    const click = (sel) => page.locator(sel).click({ timeout: 5000 })
    const shot = (n) => page.screenshot({ path: 'test-results/long-' + n + '.png', fullPage: true })
    async function hit(id) {
      await page.waitForFunction((id) => hot.some((z) => z.id === id), id, { timeout: 5000 })
      const p = await page.evaluate((id) => {
        let h = hot.find((z) => z.id === id),
          r = c.getBoundingClientRect()
        return [r.x + ((h.x + h.w / 2) * r.width) / 1600, r.y + ((h.y + h.h / 2) * r.height) / 900]
      }, id)
      await page.mouse.click(...p)
    }
    await check('window.ready')
    await key('6')
    await check("run==='freeze'")
    await hit('long')
    await check("tab===4&&!$('outlook').hidden&&year===11&&longMetric==='sales'")
    assert.equal(await page.innerText('#otValue'), '$8.03B')
    assert.equal(await page.innerText('#otDiff'), '−70.4%')
    assert.match(await page.innerText('#otTotal'), /182.1B below base/)
    await shot('freeze')
    await click('[data-metric=cash]')
    await check("$('otValue').textContent==='−$5.00B'")
    await click('[data-case=rebound]')
    await click('[data-metric=level]')
    await check("$('otDiff').textContent==='−5.96%'")
    await click('[data-metric=sales]')
    await check("$('otDiff').textContent==='+94.9%'")
    await hit('year1')
    await check("year===1&&$('otYear').textContent==='2028'")
    await key('5')
    await check("run==='boom'&&$('otDiff').textContent==='+1.0%'")
    await click('#otEnd')
    await check("$('otDiff').textContent==='+55.6%'")
    const chart = await page.locator('#otPlot').boundingBox()
    await page.mouse.click(chart.x + (chart.width * 73) / 668, chart.y + chart.height / 2)
    await check('year===0')
    await key('ArrowRight')
    await check('year===1')
    await hit('year10')
    await click('#otPlay')
    await check('year===11&&!playing', 4500)
    await key('Space')
    await check('year===0&&playing')
    await key('Space')
    await check('!playing')
    await key('k')
    await check("tour.active&&getComputedStyle($('outlook')).display==='none'")
    await key('Escape')
    await check('tab===4&&!tour.active')
    await key('v')
    await check("filmStart!==null&&getComputedStyle($('outlook')).display==='none'")
    await key('v')
    await check('filmStart===null&&tab===4')
    await key('l')
    await check("tab===0&&$('outlook').hidden")
    await hit('tab4')
    await check('tab===4&&year===11')
    const count = await page.evaluate(() => {
      let count = 0
      for (const [id, m] of Object.entries(longMeasures))
        for (let i = 0; i < 12; i++) {
          longMetric = id
          year = i
          updateOutlook()
          for (const button of $('otRows').children) {
            const k = button.dataset.case,
              r = runs[k].y[i],
              b = runs.base.y[i]
            const get = (row) => (id === 'ai' ? row.train + row.local + row.shared + row.context : row[id])
            const d = id === 'cash' || id === 'gdp' ? get(r) - get(b) : (100 * (get(r) - get(b))) / get(b)
            if (
              !Number.isFinite(d) ||
              Math.abs(d - longGap(k, id, i)) > 1e-8 ||
              button.children[1].textContent !== m.format(get(r)) ||
              button.children[3].textContent !== (k === 'base' ? 'Base' : longDelta(id, d))
            )
              throw Error([id, i, k, d])
            count++
          }
        }
      return count
    })
    assert.equal(count, 792)
    console.log(count, 'annual comparisons checked')
    await hit('mix')
    await click('#defaults')
    await click('#run')
    await check("run==='mix'&&$('otRows').children.length===12", 35000)
    const maxDelta = await state(
      "Math.max(...Object.keys(longMeasures).flatMap(id=>runs.mix.y.map((_,i)=>Math.abs(longGap('mix',id,i)))))",
    )
    console.log('Default mixer maximum absolute gap vs 128K base', maxDelta)
    assert.ok(maxDelta < 0.0001)
    await click('[data-metric=level]')
    await shot('custom')
    await click('[data-case=crash]')
    await click('[data-case=mix]')
    await check("run==='mix'&&!$('mixer').open")
    await key('Escape')
    await key('4')
    await check('tab===0&&year===11')
    await shot('globe')
    await page.setViewportSize({ width: 390, height: 844 })
    await check('tall.matches')
    await click('#mobileLong')
    await check("tab===4&&year===11&&$('otValue').textContent==='$19.72B'")
    await click('[data-metric=growth]')
    await shot('mobile')
    await click('[data-case=freeze]')
    await click('[data-metric=cash]')
    await check("$('otValue').textContent==='−$5.00B'")
    await click('#otBack')
    await check('tab===0')
    await key('l')
    await check('tab===4')
    for (const [width, height] of [
      [320, 700],
      [390, 844],
      [1024, 768],
      [1280, 720],
      [1600, 900],
    ]) {
      await page.setViewportSize({ width, height })
      await check('innerWidth===' + width)
      const issues = await page.evaluate(() => {
        let issues = new Set()
        for (const id of Object.keys(longMeasures))
          for (const k of [...longRuns, 'mix']) {
            longMetric = id
            run = k
            year = 11
            updateOutlook()
            for (const n of document.querySelectorAll(
              '#outlook .ot-number,#otRows button span,#otSeries,#otTotal,#otInsight,.ot-tools',
            )) {
              if (n.scrollWidth > n.clientWidth + 2)
                issues.add(
                  [n.id || n.className, n.textContent.slice(0, 30), n.clientWidth, n.scrollWidth].join('/'),
                )
            }
            if (
              !tall.matches &&
              $('otInsight').getBoundingClientRect().bottom > $('outlook').getBoundingClientRect().bottom + 1
            )
              issues.add('bottom overflow ' + k + ' ' + id)
            if (document.documentElement.scrollWidth > innerWidth + 1) issues.add('viewport overflow')
          }
        return [...issues]
      })
      console.log('Layout', width, issues.length, issues.slice(0, 3))
      assert.ok(!issues.length)
    }
    assert.deepEqual(errors, [])
    console.log('Long term, timeline, mixer, return controls and mobile passed offline')
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
