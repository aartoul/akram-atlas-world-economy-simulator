const { chromium } = require('playwright'),
  path = require('path'),
  { pathToFileURL } = require('url'),
  assert = require('node:assert/strict')
;(async () => {
  const file = process.argv[2] || 'docs/index.html'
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
    const errors = [],
      network = []
    const p = await browser.newPage({ viewport: { width: 1440, height: 920 }, offline: true })
    p.on('pageerror', (e) => {
      errors.push(e)
      console.error(e)
    })
    p.on('request', (q) => {
      if (q.url().startsWith('http')) network.push(q.url())
    })
    await p.goto(pathToFileURL(path.resolve(file)).href)
    await p.waitForFunction(() => window.ready === true)
    const key = (k) => p.keyboard.press(k)
    const shot = (name) => p.screenshot({ path: 'test-results/' + name + '.png', fullPage: true })
    const match = (exp, timeout = 5000) => p.waitForFunction(exp, null, { timeout })
    const hit = async (id) => {
      await p.waitForFunction((id) => hot.some((a) => a.id === id), id, { timeout: 5000 })
      let pt = await p.evaluate((id) => {
        let { x, y, w, h } = hot.find((a) => a.id === id)
        let b = c.getBoundingClientRect()
        return [b.x + ((x + w / 2) * b.width) / 1600, b.y + ((y + h / 2) * b.height) / 900]
      }, id)
      await p.mouse.click(...pt)
    }
    const layout = async () => {
      const result = await p.evaluate(() => [
        innerWidth,
        innerHeight,
        document.documentElement.scrollWidth,
        document.documentElement.scrollHeight,
        c.clientWidth,
        c.clientHeight,
      ])
      console.log(result)
      assert.ok(result[2] <= result[0] + 1)
    }
    await layout()
    await shot('desk')
    await hit('country0')
    await match('focus===0')
    await hit('year5')
    await match('year===5')
    await key('ArrowLeft')
    await match('year===4')
    await key('Escape')
    await match('focus===-1')
    await hit('year1')
    await hit('crash')
    await match("run==='crash'")
    await hit('tab1')
    await hit('sig5')
    await match('sig===5')
    await hit('tab2')
    await match('tab===2')
    await hit('tab3')
    await hit('valueboom')
    await match("run==='boom'")
    await hit('tab0')
    await key('h')
    await match('mask')
    await hit('price')
    await match('!mask')
    await key('Escape')
    await hit('movie')
    await match('filmStart!==null')
    await key('Escape')
    await match('filmStart===null')
    await hit('method')
    await match("$('notes').open")
    await key('Escape')
    await hit('mix')
    await match("$('mixer').open")
    await p.selectOption('#policy', '44')
    await p.selectOption('#replay', '2')
    await shot('mixer')
    await p.click('#run')
    await match("run==='mix'||$('status').textContent.includes('stopped')", 35000)
    console.log(await p.evaluate(() => [run, $('status').textContent, runs.mix?.price]))
    assert.ok(await p.evaluate(() => Math.abs(runs.mix.price - 101.4278063) < 1e-6))
    assert.ok(
      await p.evaluate(() =>
        runs.mix.y.every(
          (a, i) =>
            Math.abs(a.gdp - annualRegions(runs.mix, 7)[i]) < 1e-5 &&
            Math.abs(a.growth - runs.mix.macro.slice(4 * i, 4 * i + 4).reduce((s, b) => s + b[117], 0)) <
              1e-5,
        ),
      ),
    )
    console.log('keys', await p.evaluate(() => [keys.length, sNames.length]))
    assert.equal(await p.evaluate(() => sNames.length), 107)
    console.log(
      'totals',
      await p.evaluate(() =>
        Object.values(runs).map((r) => [
          Math.max(...r.y.map((y) => Math.abs(y.amzn + y.goog + y.msft + y.meta - y.cashPpe))),
          Math.max(...r.y.map((y) => Math.abs(y.rivals + y.joint + y.sk + y.micron + y.ymtc - y.output))),
        ]),
      ),
    )
    await shot('live')
    await key('m')
    await p.click('#defaults')
    assert.equal(await p.inputValue('#policy'), '0')
    await key('Escape')
    await key('0')
    await hit('play')
    await match('year===2')
    await key('Space')
    await match('!playing')
    await p.setViewportSize({ width: 390, height: 844 })
    await match('c.height===1200')
    await layout()
    await p.click('#mobank button:nth-child(2)')
    await match("run==='crash'")
    await shot('phone')
    await p.click('#mobileplay')
    await match('filmStart!==null')
    await p.click('#mobileplay')
    await match('filmStart===null')
    await p.setViewportSize({ width: 1280, height: 720 })
    await match('c.height===c.width*9/16')
    await layout()
    await hit('fullscreen')
    await match('document.fullscreenElement!==null')
    await key('f')
    await match('!document.fullscreenElement')
    console.log('Network', network.length, 'Errors', errors.length)
    assert.equal(network.length + errors.length, 0)
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
