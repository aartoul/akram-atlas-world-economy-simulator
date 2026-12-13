// All displayed results are derived from saved runs.
const pctShare = (v, d = 1) => num(100 * v, d) + '%',
  diffPct = (v, b) => percent(100 * (v / b - 1), 1)
const bn = (v, d = 1) => dol(v, d) + 'B'
const runDelta = (k) => diffPct(runs[k].price, runs.base.price)
const surplus = (y) => y.output - y.orders
const changePV = (key, begin, end) =>
  runs[key].y.slice(begin, end).reduce((s, y, j) => s + y.pv - runs.base.y[begin + j].pv, 0)
const aiComponents = ['context', 'shared', 'local', 'train']
const demandDelta = (key) => runs.base.y[1][key] - runs.base.y[0][key]
function findings() {
  const { base, crash, compress, train, pandemic, rebound, freeze, boom } = runs
  const [a, b] = base.y,
    c = crash.y[1],
    d = distribution
  const more = ai(b) - ai(a),
    inf = more - demandDelta('train'),
    fraction = pctShare(inf / more)
  const gap = surplus(c),
    multiple = num(gap / surplus(b), 1) + '×'
  const regionGrowth = regions.map((r, i) => [r, annualRegions(crash, i)[1]]).sort((u, v) => v[1] - u[1])
  const pos = regionGrowth.filter((r) => r[1] > 0)
  const early = changePV('pandemic', 0, 2),
    late = changePV('pandemic', 2, 12)
  const baseAmt = dol(base.price)
  return [
    {
      id: 'sales',
      short: 'Sales',
      topic: 'The sales puzzle',
      era: 'Base case  /  2027 to 2028',
      color: bad,
      summary:
        'SanDisk ships ' +
        diffPct(b.volume, a.volume).slice(1) +
        ' more flash, but its revenue falls in 2028.',
      ask: 'SanDisk ships more. Do sales go up?',
      lead: diffPct(b.volume, a.volume),
      leadUnit: 'SanDisk shipment volume',
      setup:
        'AI customers request <b>' +
        diffPct(ai(b), ai(a)).slice(1) +
        ' more storage</b> in one year. SanDisk ships more too. What would you expect to happen to revenue?',
      reveal: 'Show revenue',
      title: 'More flash sold. Less money in.',
      result: bn(b.sales - a.sales, 2),
      unit: 'change in annual SanDisk revenue',
      why:
        'Sales fall from <b>' +
        bn(a.sales, 1) +
        ' to ' +
        bn(b.sales, 1) +
        '</b>. The market price of flash drops ' +
        diffPct(b.price, a.price).slice(1) +
        '. Even a ' +
        diffPct(b.volume, a.volume).slice(1) +
        ' rise in shipments can’t make up the difference.',
      rule:
        bn(b.sales, 3) +
        ' − ' +
        bn(a.sales, 3) +
        ' ≈ ' +
        bn(b.sales - a.sales, 2) +
        '\nRevenue change     ' +
        diffPct(b.sales, a.sales) +
        '\nIndustry price     ' +
        diffPct(b.price, a.price),
      explain:
        'These are changes in calendar-year averages. The market index measures flash prices across the industry. SanDisk has its own product mix and contracts, so multiplying the two indices would give the wrong revenue. Over the full twelve years, ' +
        pctShare(d.priceFall) +
        ' of weighted base paths contain at least one stretch where the flash price index falls more than 53% in four quarters.',
      source:
        'Base case · 2027–28 annual sales, quantity and market price indices, plus a path-by-path comparison.',
      link: ['base', 2, 1, 'Supply chain'],
    },
    {
      id: 'inference',
      short: 'AI demand',
      topic: 'Training or everyday use?',
      era: 'AI flash orders  /  2027 to 2028',
      color: ice,
      summary: 'Running AI models drives nearly all the growth in AI storage orders.',
      ask: 'What needs all that extra storage?',
      lead: '+' + num(more, 1) + ' EB',
      leadUnit: 'additional AI flash orders in one year',
      setup:
        'Every exabyte is a billion gigabytes. How much of that increase comes from <b>training new models</b>, and how much comes from <b>using them</b>?',
      reveal: 'Split the orders',
      title: 'Using AI drives the growth.',
      result: fraction,
      unit: 'of the increase comes from running AI',
      why:
        'Training adds <b>' +
        num(demandDelta('train'), 1) +
        ' EB</b>. Saving context alone adds <b>' +
        num(demandDelta('context'), 1) +
        ' EB</b>. That’s almost ten times as much, before counting servers and shared storage.',
      rule:
        num(more, 1) +
        ' EB extra AI orders\n' +
        num(inf, 1) +
        ' EB for running models\n' +
        num(inf, 1) +
        ' ÷ ' +
        num(more, 1) +
        ' ≈ ' +
        fraction,
      explain:
        'Running a model is called inference. This total combines storage on servers, shared storage and saved context. The share measures growth between 2027 and 2028, not all storage in use. Each category measures requests before orders are matched. The model uses industry forecasts to size the market.',
      source:
        'Base case · change in orders for training, local inference, shared inference and context. Totals use unrounded figures.',
      link: ['base', 2, 1, 'Supply chain'],
    },
    {
      id: 'efficiency',
      short: 'Three tests',
      topic: 'The efficiency test',
      era: 'Three separate tests  /  vs. base',
      color: '#ff9cdb',
      summary:
        'Compression costs ' +
        dol(base.price - compress.price) +
        ' per share. Holding training flat costs ' +
        dol(base.price - train.price) +
        '.',
      ask: 'Which change hurts SanDisk most?',
      lead: baseAmt,
      leadUnit: 'estimated value per share before each test',
      setup:
        'Hold the training workload flat, cut new grid capacity by a quarter, or compress saved context <b>sixfold by 2030</b>. Pick one before you reveal the results.',
      reveal: 'Compare tests',
      title: 'Compression hits hardest.',
      result: runDelta('compress'),
      unit: 'change in estimated value per share',
      why:
        'At the same level of AI use, context orders in 2030 shrink from <b>' +
        num(base.y[3].context) +
        ' to ' +
        num(compress.y[3].context) +
        ' EB</b>. Holding training flat moves the valuation just ' +
        runDelta('train').slice(1) +
        '.',
      rule:
        baseAmt +
        ' → ' +
        dol(compress.price) +
        ' per share\n' +
        dol(compress.price - base.price) +
        ' per share   /   ' +
        runDelta('compress') +
        '\n2030 tokens served index   ' +
        num(base.y[3].served, 2) +
        ' → ' +
        num(compress.y[3].served, 2),
      explain:
        'In the compression test the model gradually reduces the bytes needed for new context writes. It still serves the same number of tokens. Sixfold compression is an extreme assumption. The training test holds workload at late 2026 levels, while the grid test trims new additions by 25%. The three changes differ in size and are applied separately.',
      source:
        'Three matched runs · flat training, grid squeeze and 6× compression. Values are discounted estimates per share.',
      link: ['compress', 2, 3, '2030 orders'],
    },
    {
      id: 'regions',
      short: 'World shock',
      topic: 'A divided world',
      era: '2008 replay  /  2028 GDP growth',
      color: mint,
      summary: 'India and China keep growing as world output contracts in the 2008 replay.',
      ask: 'Does every economy shrink together?',
      lead: percent(c.gdp),
      leadUnit: 'world growth in year two of the replay',
      setup:
        'Take the 2008–09 shocks and apply them in 2027–28. The simulation links seven economic regions through trade. <b>Which ones still grow?</b>',
      reveal: 'Show regions',
      title: 'Two regions keep growing.',
      result: pos.length + ' of ' + regions.length,
      unit: 'regions have positive real GDP growth',
      why:
        '<b>' +
        pos[0][0] +
        ' grows ' +
        percent(pos[0][1]).slice(1) +
        '</b> and ' +
        pos[1][0] +
        ' grows ' +
        percent(pos[1][1]).slice(1) +
        '. Japan sees the steepest drop at ' +
        percent(regionGrowth.at(-1)[1]) +
        '. World growth hides a gap of ' +
        num(pos[0][1] - regionGrowth.at(-1)[1], 1) +
        ' percentage points.',
      rule:
        'Base world growth    ' +
        percent(b.gdp) +
        '\n2008 replay          ' +
        percent(c.gdp) +
        '\nIndia minus Japan    ' +
        num(pos[0][1] - regionGrowth.at(-1)[1], 2) +
        ' pp',
      explain:
        'The replay inserts eight quarters of historical economic shocks into a new starting point. Each region combines a baseline trend with its modeled growth shock. World growth uses the model’s region weights. These are averages for 2028 in a counterfactual replay, not the historical GDP figures for 2008.',
      source: '2008 replay · 62,500 economic paths, four quarters of regional real growth averaged for 2028.',
      link: ['crash', 0, 1, 'Replay globe'],
    },
    {
      id: 'glut',
      short: 'Flash glut',
      topic: 'The flash surplus',
      era: 'All flash markets  /  2028',
      color: amber,
      summary:
        'The 2008 replay widens the flash surplus from ' +
        num(surplus(b)) +
        ' to ' +
        num(gap) +
        ' billion gigabytes.',
      ask: 'Can factories slow down fast enough?',
      lead: diffPct(c.orders, b.orders),
      leadUnit: 'change in global flash orders vs. base',
      setup:
        'The crisis hits. Orders across the whole flash market fall from <b>' +
        num(b.orders) +
        ' to ' +
        num(c.orders) +
        ' EB</b>. What happens if the factories keep producing?',
      reveal: 'Show the gap',
      title: 'The surplus jumps almost twentyfold.',
      result: multiple,
      unit: 'the base gap between output and orders',
      why:
        'Orders fall ' +
        diffPct(c.orders, b.orders).slice(1) +
        ', but factories cut output by just ' +
        diffPct(c.output, b.output).slice(1) +
        '. That leaves <b>' +
        num(gap) +
        ' billion gigabytes</b> more flash produced than ordered in one year.',
      rule:
        'Base    ' +
        num(b.output, 1) +
        ' − ' +
        num(b.orders, 1) +
        ' = ' +
        num(surplus(b), 1) +
        ' EB\nReplay  ' +
        num(c.output, 1) +
        ' − ' +
        num(c.orders, 1) +
        ' = ' +
        num(gap, 1) +
        ' EB\nRatio   ' +
        multiple +
        ' the base surplus',
      explain:
        'Both totals cover the global NAND flash market, including PCs and phones. Subtract annual orders from annual production to measure the supply gap. This is not a count of unsold inventory. The model also allows for delayed orders, cancellations and stock carried into the next year.',
      source:
        'Base case and 2008 replay · 2028 production and demand in exabytes. One EB equals one billion GB. Ratio uses unrounded gaps.',
      link: ['crash', 2, 1, 'Flash supply'],
    },
    {
      id: 'history',
      short: 'Four crises',
      topic: 'Four historical shocks',
      era: 'Eight quarters each  /  applied in 2027–28',
      color: mint,
      summary: 'Only the 2020 replay lifts the estimate above the base case.',
      ask: 'Which crisis leaves SanDisk worth more?',
      lead: '1 of 4',
      leadUnit: 'Only one replay beats the base case.',
      setup:
        'Start in 2027 and replay two years of shocks from <b>2000, 2008, 2020 or 2022</b>. Which one pushes the estimated value above ' +
        baseAmt +
        '?',
      reveal: 'Reveal the year',
      title: 'The 2020 replay finishes ahead.',
      result: runDelta('pandemic'),
      unit: 'above the base valuation',
      why:
        'World growth swings from <b>' +
        percent(pandemic.y[0].gdp) +
        ' to ' +
        percent(pandemic.y[1].gdp) +
        '</b>. SanDisk loses ' +
        bn(-early) +
        ' in discounted cash flow over two years, then gains ' +
        bn(late) +
        ' over the next ten, relative to base.',
      rule:
        '2027–28 cash flow     ' +
        bn(early, 2) +
        '\n2029–38 cash flow     +' +
        bn(late, 2) +
        '\nAfter 2038            +' +
        bn(pandemic.tail - base.tail, 2) +
        '\nNet per share         +' +
        dol(pandemic.price - base.price),
      explain:
        'All four tests use the same 2026 starting assumptions. Each one applies eight quarters of historical deviations, including the recovery when it occurs within those quarters. The 2020 replay has a strong rebound. The discounted cash flow differences include later effects of that shock. Divide the total by 1.208 billion diluted shares.',
      source:
        'Full replays starting in 2000 Q4, 2008 Q1, 2020 Q1 and 2022 Q1 · 10 million paths each. Past company performance is not being measured.',
      link: ['pandemic', 3, 1, 'Compare replays'],
    },
    {
      id: 'boom',
      short: 'AI + 2008',
      topic: 'Two shocks at once',
      era: '2008 replay  /  persistent AI growth',
      color: '#a8a8ff',
      summary: 'An AI boom lifts the 2008 replay above the ' + baseAmt + ' base estimate.',
      ask: 'Can an AI boom outweigh 2008?',
      lead: dol(crash.price),
      leadUnit: 'per share in the crisis replay alone',
      setup:
        'Keep the financial crisis. Now take away the usual slowdown in <b>AI usage growth per customer</b>. Does the combined run beat the original ' +
        baseAmt +
        ' estimate?',
      reveal: 'Combine both',
      title: 'The crisis stays. The result flips.',
      result: dol(rebound.price),
      unit: 'per share with both assumptions',
      why:
        'Revenue in 2028 barely moves versus the crisis alone. By 2038 it reaches <b>' +
        bn(rebound.y[11].sales) +
        ' instead of ' +
        bn(crash.y[11].sales) +
        '</b>. The combined value beats the original base by ' +
        runDelta('rebound').slice(1) +
        '.',
      rule:
        '2008 alone        ' +
        dol(crash.price) +
        '\nAI boom alone     ' +
        dol(boom.price) +
        '\nTogether          ' +
        dol(rebound.price) +
        '\nBase case         ' +
        baseAmt,
      explain:
        'The model recalculates both changes together. Stronger long-run usage raises demand for storage. Valuation includes discounted cash flows after 2038, which also rise in this test. This is a strong demand assumption, with no assigned probability. To try it yourself, use Mix inputs with Financial crisis and AI boom. That uses a smaller sample with its own base.',
      source:
        'Combined replay and AI boom run · 2027–38 sales, discounted cash flows and value after 2038. The separate effects do not add up.',
      link: ['rebound', 0, 11, '2038 globe'],
    },
    {
      id: 'freeze',
      short: 'Flat orders',
      topic: 'The bigger hit',
      era: 'Flat AI orders  /  2027–38',
      color: amber,
      summary: 'Flat AI storage orders hurt the estimate more than a two-year credit crisis.',
      ask: 'What hurts more than a crash?',
      lead: percent(b.gdp),
      leadUnit: 'world growth in 2028 without the crisis',
      setup:
        'Undo 2008. Let AI usage keep growing, but hold AI flash orders at their <b>2026 pace for twelve years</b> before market shocks. How much is one share worth now?',
      reveal: 'See the value',
      title: 'The economy grows. Orders stall.',
      result: dol(freeze.price),
      unit: 'per share with flat AI storage orders',
      why:
        'The two-year crisis puts the estimate at <b>' +
        dol(crash.price) +
        '</b>. Holding underlying orders flat for twelve years cuts it by <b>' +
        runDelta('freeze').slice(1) +
        ' versus base</b>. The length of the shock matters.',
      rule:
        'Base case          ' +
        baseAmt +
        '\n2008 replay        ' +
        dol(crash.price) +
        '    ' +
        runDelta('crash') +
        '\nFlat AI orders     ' +
        dol(freeze.price) +
        '    ' +
        runDelta('freeze'),
      explain:
        'The test fixes the underlying pace of AI flash orders before market shocks. Actual simulated orders can still fluctuate. Other demand can change and the economy continues to grow. The 2008 replay imposes shocks for two years and the flat-order test lasts twelve. These are different experiments, not a ranking of equally likely events.',
      source: 'Base case, 2008 replay and flat AI storage · share values as of 12 December 2026.',
      link: ['freeze', 3, 1, 'Valuation'],
    },
    {
      id: 'distribution',
      short: 'Behind $88',
      topic: 'Behind the average',
      era: 'Base case  /  10 million weighted paths',
      color: ice,
      summary: 'The median sits below the ' + baseAmt + ' average. The top tenth pulls it up.',
      ask: 'Is the average a typical result?',
      lead: baseAmt,
      leadUnit: 'weighted average value per share',
      setup:
        'Put the ten million results in order from lowest to highest and keep their model weights. <b>Where does the halfway point land?</b>',
      reveal: 'Show the median',
      title: 'High values pull up the average.',
      result: dol(d.p50),
      unit: 'weighted median value per share',
      why:
        '<b>' +
        pctShare(d.below) +
        ' of the weighted outcomes</b> fall below ' +
        baseAmt +
        '. The highest tenth contributes ' +
        pctShare(d.topTenthContribution) +
        ' of the average. The middle 80% spans ' +
        dol(d.p10) +
        ' to ' +
        dol(d.p90) +
        '.',
      rule:
        '10th percentile      ' +
        dol(d.p10) +
        '\nMedian               ' +
        dol(d.p50) +
        '\nAverage              ' +
        baseAmt +
        '\n90th percentile      ' +
        dol(d.p90),
      explain:
        'The engine simulates 62,500 economic paths and 160 flash price variations for each. Each economy has equal weight. Price variations get different weights within that economy. The median splits that weight in half. The distribution describes the range of simulated present values. The last bar groups all values of $250 or more.',
      source:
        'Base case · all 10 million individual outcomes, weighted as in the original model. The weighted average reproduces the supplied estimate.',
      link: ['base', 3, 1, 'Valuation'],
    },
  ]
}
const stories = findings()
