let worker, workerURL
function displayInputs() {
  for (const [id, out, unit] of [
    ['grid', 'og', '%'],
    ['supply', 'os', '%'],
    ['rate', 'or', ' pp'],
  ]) {
    const v = +$(id).value
    $(out).textContent = (v > 0 ? '+' : '') + v + unit
  }
}
$('settings').addEventListener('input', displayInputs)
function resetStatus() {
  $('status').textContent =
    'The 128,000-path base is ' +
    dol(runs.liveBase.price) +
    ' per share. It uses fewer paths than the presets.'
  $('bar').style.width = '0%'
}
function openMixer() {
  if (!$('mixer') || $('mixer').open) return
  displayInputs()
  resetStatus()
  $('mixer').showModal()
}
$('defaults').onclick = () => {
  for (const id of ['replay', 'policy', 'grid', 'supply', 'rate']) $(id).value = '0'
  displayInputs()
  resetStatus()
}
function cancelRun() {
  if (worker) {
    worker.terminate()
    worker = undefined
  }
  if (workerURL) {
    URL.revokeObjectURL(workerURL)
    workerURL = null
  }
  $('settings').disabled = false
  $('defaults').disabled = false
  $('run').textContent = 'Run simulation'
}
function work() {
  self.onmessage = async (e) => {
    try {
      const data = Uint8Array.from(atob(e.data.binary), (chr) => chr.charCodeAt(0))
      const m = (await WebAssembly.instantiate(data, {})).instance.exports
      m._initialize()
      m.reset(...e.data.args)
      for (let i = 0; i < 100; i++) {
        let n = m.advance(8)
        if (n < 0) throw new Error('Model accounting check failed.')
        self.postMessage({ n })
      }
      const y = Array.from({ length: 12 }, (_, j) =>
        Object.fromEntries(Object.entries(e.data.columns).map(([k, col]) => [k, m.annual(j, col)])),
      )
      y.forEach((row, i) => (row.level = m.output_index(i)))
      const macro = Array.from({ length: 48 }, (_, t) =>
        Array.from({ length: 118 }, (_, j) => m.series(t, j)),
      )
      const out = {
        macro,
        price: m.result(0),
        eq: m.result(2),
        start: m.result(3),
        flows: m.result(4),
        tail: m.result(5),
        shares: m.result(20),
        se: m.sampling_error(),
        y,
      }
      if (!Number.isFinite(out.price) || Math.abs(out.price * out.shares - out.eq) > 0.0001)
        throw new Error('Unexpected share calculation.')
      self.postMessage({ out })
    } catch (err) {
      self.postMessage({ error: err.message })
    }
  }
}
function fail(msg) {
  cancelRun()
  $('status').textContent = 'Run stopped. ' + msg + ' Try the saved scenarios or reopen this file in Chrome.'
}
function live() {
  if (worker) {
    cancelRun()
    resetStatus()
    return
  }
  const args = ['replay', 'policy', 'grid', 'supply', 'rate'].map((id) => Number($(id).value))
  const descriptions = [
    ['Base economy', '2000 replay', '2008 replay', '2020 replay', '2022 replay'][args[0]],
    {
      0: 'base AI',
      39: 'flat training',
      40: '6× compression',
      44: 'AI boom',
      48: 'flat AI storage',
      36: 'flat paid adoption',
    }[args[1]],
    'grid ' + $('og').textContent,
    'supply ' + $('os').textContent,
    'rate ' + $('or').textContent,
  ]
  $('settings').disabled = true
  $('defaults').disabled = true
  $('run').textContent = 'Cancel run'
  $('status').textContent = 'Loading the model on this device…'
  try {
    workerURL = URL.createObjectURL(new Blob(['(' + work.toString() + ')()'], { type: 'text/javascript' }))
    worker = new Worker(workerURL)
    worker.onerror = () => fail('The browser could not start the simulation.')
    worker.onmessage = ({ data }) => {
      if (data.error) {
        fail(data.error)
        return
      }
      if (data.n) {
        $('bar').style.width = data.n / 1280 + '%'
        $('status').textContent = num(data.n, 0) + ' of 128,000 paths completed.'
        return
      }
      if (data.out) {
        cancelRun()
        $('mixer').close()
        acceptRun(data.out, descriptions)
      }
    }
    worker.postMessage({ binary: $('wasm').textContent.trim(), args, columns: fields })
  } catch (e) {
    fail(e.message)
  }
}
$('run').onclick = live
$('mixer').addEventListener('close', cancelRun)
for (const x of document.querySelectorAll('[data-close]')) x.onclick = () => x.closest('dialog').close()
