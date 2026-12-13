const { chromium } = require('playwright'),
  path = require('path'),
  { pathToFileURL } = require('url'),
  assert = require('node:assert/strict'),
  fs = require('fs')
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
    headless: true,
    args: [
      '--enable-unsafe-swiftshader',
      '--disable-renderer-backgrounding',
      '--disable-background-timer-throttling',
      '--disable-backgrounding-occluded-windows',
    ],
  })
  try {
    const p = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      offline: true,
      acceptDownloads: true,
    })
    p.setDefaultTimeout(5000)
    const errors = [],
      network = []
    p.on('pageerror', (e) => {
      errors.push(e)
      console.error(e)
    })
    p.on('request', (q) => {
      if (q.url().startsWith('http')) network.push(q.url())
    })
    await p.goto(pathToFileURL(path.resolve(process.argv[2] || 'docs/index.html')).href)
    const wait = (str) => p.waitForFunction(str),
      state = (expr) => p.evaluate(expr)
    const press = (key) => p.keyboard.press(key),
      click = (id) => p.locator('#' + id).click()
    const shot = (name) => p.screenshot({ path: 'test-results/' + name + '.png', fullPage: true })
    await wait('window.ready')
    await click('momentLink')
    await wait('tour.active && tour.index<0')
    await p.waitForTimeout(700)
    await shot('overview-final')
    const qs = await state('stories.map(o=>o.ask)')
    assert.equal(qs.length, 9)
    assert.equal(await p.locator('.mom-card').count(), 9)
    const file = async (suffix) => {
      const dl = p.waitForEvent('download')
      await click('momSave')
      const d = await dl
      assert.ok(d.suggestedFilename().endsWith(suffix + '.png'))
      const data = fs.readFileSync(await d.path())
      assert.equal(data.readUInt32BE(16), 1440)
      assert.equal(data.readUInt32BE(20), 1800)
      console.log('Exported', d.suggestedFilename(), data.length)
    }
    await click('momStart')
    await wait('tour.index===0 && !tour.shown')
    await file('Question')
    await press('Space')
    await wait('tour.shown')
    await file('Result')
    await press('0')
    for (let i = 0; i < 9; i++) {
      await p.locator('.mom-card').nth(i).click()
      await wait('tour.index===' + i + '&&tour.shown')
      assert.equal(
        await p.locator('#momCopy .mom-hero').innerText(),
        await state('stories[tour.index].result'),
      )
      assert.ok(!(await p.locator('#momStage').innerText()).match(/NaN|undefined|Infinity/))
      await click('momMath')
      await wait("$('momCalc').open")
      assert((await p.locator('#calcBody').innerText()).includes('2026'))
      if (i === 0) await shot('how')
      await press('Escape')
      await click('momExplore')
      await wait('!tour.active')
      assert.ok(await state('stories[tour.back].link.join().startsWith([run,tab,year].join())'))
      if (i === 5) {
        const hit = async (id) => {
          await p.waitForFunction((id) => hot.some((a) => a.id === id), id)
          const pair = await p.evaluate((id) => {
            const { x, y, w, h } = hot.find((k) => k.id === id),
              q = c.getBoundingClientRect()
            return [q.x + ((x + w / 2) * q.width) / 1600, q.y + ((y + h / 2) * q.height) / 900]
          }, id)
          await p.mouse.click(...pair)
        }
        await p.waitForTimeout(190)
        await shot('four-replays')
        await hit('valuecrash')
        await wait("run==='crash'&&replayTable")
        await hit('valuedotcom')
        await wait("run==='dotcom'&&replayTable")
        await hit('compare0')
        await wait('!replayTable')
        await hit('valueboom')
        await hit('compare1')
        await wait('replayTable')
        await hit('valuepandemic')
        await wait("run==='pandemic'&&replayTable")
      }
      await click('momentCue')
      await wait('tour.active&&tour.shown&&tour.index===' + i)
      await click('momIndex')
    }
    console.log('All nine index, detail, math and explore links OK')
    await click('momStart')
    await press('Escape')
    await wait('!tour.active')
    await press('Shift+k')
    await wait('tour.index===0&&!tour.shown')
    await press('5')
    await wait('tour.index===4&&!tour.shown')
    await press('ArrowLeft')
    await wait('tour.index===3&&!tour.shown')
    await press('0')
    await click('momPlay')
    for (let j = 0; j < 9; j++) {
      await wait('tour.index===' + j + '&&!tour.shown')
      await state('tour.started=performance.now()-60000')
      await wait('tour.shown')
      await state('tour.started=performance.now()-60000')
    }
    await wait('!tour.auto&&tour.index===8&&tour.shown')
    console.log('Autoplay through final reveal OK')
    await click('momClose')
    await p.setViewportSize({ width: 390, height: 844 })
    await wait('c.height===1200')
    await click('mobilemoments')
    await wait('tour.active&&tour.index===-1')
    await click('momStart')
    await click('momReveal')
    await p.waitForTimeout(770)
    await shot('phone-final')
    await file('Result')
    for (let i = 1; i < 10; i++) {
      await press('' + i)
      for (const r of [false, true]) {
        if ((await state('tour.shown')) !== r) await press('Space')
        assert.ok(
          await p.evaluate(() =>
            [...document.querySelectorAll('.mom-tools button')].every(
              (b) => b.scrollWidth <= b.clientWidth + 1 && b.getBoundingClientRect().right <= innerWidth + 1,
            ),
          ),
        )
      }
    }
    await press('1')
    await wait('tour.shown===false')
    await click('momReveal')
    await click('momNext')
    await click('momReveal')
    await click('momExplore')
    await wait("!tour.active && run==='base' && year===1")
    await click('mobilemoments')
    await wait('tour.index===1')
    await click('momClose')
    await wait('!tour.active')
    await p.setViewportSize({ width: 1312, height: 822 })
    await press('k')
    await click('momExpand')
    await wait('document.fullscreenElement!==null')
    await press('f')
    await wait('!document.fullscreenElement')
    await press('Escape')
    await wait('!tour.active')
    assert.equal(errors.length + network.length, 0)
    console.log('Mobile, fullscreen, offline, page error checks OK')
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
