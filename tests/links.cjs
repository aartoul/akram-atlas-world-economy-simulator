const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const path = require('node:path')

;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
  })
  try {
    const offline = await browser.newContext({ offline: true })
    const file = pathToFileURL(path.resolve('docs/index.html')).href
    const errors = []
    for (const viewport of [
      { width: 1440, height: 810 },
      { width: 390, height: 844 },
    ]) {
      const tab = await offline.newPage()
      tab.setDefaultTimeout(8000)
      tab.on('pageerror', (e) => errors.push(e.message))
      tab.on('request', (r) => {
        if (r.url().startsWith('http')) errors.push(r.url())
      })
      await tab.setViewportSize(viewport)
      await tab.goto(file + '#rebound')
      await tab.waitForFunction("window.ready && tab===4 && year===11 && run==='rebound'")
      assert.equal(await tab.innerText('#otDiff'), '+94.9%')
      await tab.locator('[data-metric=level]').click()
      await tab.waitForFunction("document.querySelector('#otDiff').textContent==='−5.96%'")
      await tab.goto(file + '#moments')
      await tab.waitForFunction('tour.active && tour.index===-1')
      await tab.goto(file + '#freeze')
      await tab.waitForFunction("!tour.active && tab===4 && year===11 && run==='freeze'")
      await tab.waitForFunction("document.querySelector('#otDiff').textContent==='−70.4%'")
      await tab.goto(file + '#globe')
      await tab.waitForFunction('tab===0&&!tour.active')
      assert.equal(await tab.evaluate('typeof openPrompter'), 'undefined')
      assert.ok(await tab.evaluate('stories.every(s=>!s.tip&&!s.cue&&!s.line)'))
      await tab.close()
    }
    assert.deepEqual(errors, [])
    console.log('Scenario and key moment links passed on desktop and mobile.')
  } finally {
    await browser.close()
  }
})().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
