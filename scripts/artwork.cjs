// Render the repository screenshot and social card with the simulator's camera, fonts and globe.
const { chromium } = require('playwright')
const { pathToFileURL } = require('node:url')
const path = require('node:path')
const fs = require('node:fs')

async function artwork() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
    args: ['--enable-unsafe-swiftshader'],
  })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 810 }, offline: true })
    await page.goto(pathToFileURL(path.resolve('docs/index.html')).href + '#test')
    await page.waitForFunction('window.ready')
    await page.screenshot({ path: 'docs/dashboard.png' })
    const png = await page.evaluate(() => {
      c.width = 1200
      c.height = 630
      ctx.setTransform(0.75, 0, 0, 0.75, 0, 0)
      sky(3)
      globe(3, 1260, 424, 406, 37, 28, ice, -1, false, 1)
      filmWash(1170)
      atlasBrand(109, 104, 1.24)
      text('World Economy', 74, 341, 103, paper, 600, 'left', 'Inter', -0.061)
      amberTitle('Simulator', 74, 454, 121)
      text('What’s one share of SanDisk worth?', 80, 555, 45, '#e3efff', 480, 'left', 'Inter', -0.038)
      line(80, 674, 795, 674, '#405975')
      mono('7 REGIONS   /   107 INDICATORS   /   2027–38', 80, 732, 24, ice)
      return c.toDataURL('image/png').split(',')[1]
    })
    fs.writeFileSync('docs/preview.png', Buffer.from(png, 'base64'))
  } finally {
    await browser.close()
  }
}
artwork().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
