// Orthographic globe. The shader and the line layer use the same rotating basis.
const rad = Math.PI / 180,
  pi = Math.PI,
  tau = 2 * pi
const sat = (x) => Math.min(1, Math.max(0, x)),
  lerp = (x, y, t) => x + (y - x) * t,
  ease = (t) => {
    t = sat(t)
    return t * t * (3 - 2 * t)
  }
const c = document.getElementById('screen'),
  ctx = c.getContext('2d', { alpha: false }),
  off = document.createElement('canvas')
const gl = off.getContext('webgl2', {
  alpha: true,
  premultipliedAlpha: false,
  antialias: false,
  depth: false,
  preserveDrawingBuffer: true,
})
const bg = '#03070e',
  paper = '#f6f9ff',
  quiet = '#99abc0',
  ice = '#66e5ff',
  amber = '#ffbb62',
  bad = '#ff7258',
  mint = '#64efc1'
const rgb = (a, alpha) =>
  a +
  Math.round(sat(alpha) * 255)
    .toString(16)
    .padStart(2, '0')
const dol = (n, d = 2) =>
    (n < 0 ? '−' : '') +
    '$' +
    Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }),
  percent = (x, d = 2) => (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x).toFixed(d) + '%',
  num = (n, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
const text = (
  s,
  x,
  y,
  size,
  color = paper,
  weight = 550,
  align = 'left',
  font = 'Inter',
  spacing = -0.035,
) => {
  ctx.fillStyle = color
  ctx.font = weight + ' ' + size + 'px ' + font
  ctx.textAlign = align
  ctx.textBaseline = 'alphabetic'
  ctx.letterSpacing = size * spacing + 'px'
  ctx.fillText(s, x, y)
}
const mono = (s, x, y, size, color = quiet, align = 'left', spacing = 0.06) =>
  text(s, x, y, size, color, 500, align, 'Plex', spacing)
function dot(x, y, r, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, r, 0, tau)
  ctx.fill()
}
function ring(x, y, r, col, lw = 0.9) {
  ctx.strokeStyle = col
  ctx.lineWidth = lw
  ctx.beginPath()
  ctx.arc(x, y, r, 0, tau)
  ctx.stroke()
}
function line(x, y, a, b, col, lw = 1) {
  ctx.strokeStyle = col
  ctx.lineWidth = lw
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(a, b)
  ctx.stroke()
}
function rr(x, y, w, h, r, fill, stroke) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill()
  }
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = 1
    ctx.stroke()
  }
}
function haze(x, y, r, col, opacity) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, rgb(col, opacity))
  g.addColorStop(0.28, rgb(col, opacity * 0.46))
  g.addColorStop(1, rgb(col, 0))
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
}
function random(seed) {
  let n = seed
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return n / 4294967296
  }
}
const rand = random(7739),
  stars = Array.from({ length: 2900 }, () => [rand() * 1600, rand() * 900, rand(), rand()])
function sky(t) {
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 1600, 900)
  haze(805, 358, 900, '#102746', 0.45)
  ctx.fillStyle = '#a8d0ff'
  for (let [x, y, r, q] of stars) {
    ctx.globalAlpha = 0.15 + r * r * (0.22 + 0.13 * Math.sin(t * q * 2 + q * 60))
    const a = 0.45 + r * r * 1.15
    ctx.fillRect(x, y, a, a)
  }
  ctx.globalAlpha = 1
}
const night = new Image()
night.src = 'data:image/jpeg;base64,__NIGHT__'

const makeCoasts = () => {
  const a = document.createElement('canvas')
  a.width = 4096
  a.height = 2048
  const p = a.getContext('2d')
  p.fillStyle = 'black'
  p.fillRect(0, 0, 4096, 2048)
  p.scale(4096 / 360, -2048 / 180)
  p.translate(180, -90)
  p.fillStyle = 'rgb(235,0,0)'
  p.strokeStyle = 'rgb(235,225,0)'
  p.lineWidth = 0.145
  for (const poly of land) {
    p.beginPath()
    for (const ring of poly) {
      ring.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)))
      p.closePath()
    }
    p.fill('evenodd')
    p.stroke()
  }
  return a
}
let prog,
  uniform = {}
async function initGl() {
  await Promise.all([
    night.decode(),
    document.fonts.load('500 19px Plex'),
    document.fonts.load('630 34px Inter'),
  ])
  if (!gl) return
  prog = gl.createProgram()
  function shader(type, source) {
    const s = gl.createShader(type)
    gl.shaderSource(s, source)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(prog, s)
  }
  shader(
    gl.VERTEX_SHADER,
    `#version 300 es
 out vec2 v;
 void main(){v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(v,0.,1.);}`,
  )
  shader(
    gl.FRAGMENT_SHADER,
    `#version 300 es
 precision highp float;
 in vec2 v;
 out vec4 pixel;
 uniform sampler2D lights;
 uniform sampler2D land;
 uniform vec2 spin;
 uniform vec3 tint;
 const float pi=3.14159265;
 float hash(vec2 p){return fract(sin(dot(p,vec2(17.27,73.68)))*43823.56);}
 void main(){
 vec2 p=v*1.32;
 float d=length(p);float h=d-1.;
 float light=clamp(0.55-0.36*p.x+0.56*p.y,0.,1.);
 vec3 space=vec3(0.012,0.0275,0.055);
 vec3 atmosphere=mix(vec3(.085,.26,.69),tint,.18);
 float bloom=exp(-abs(h)*14.)*(.42+.43*light);
 if(d>=1.){
  vec3 b=atmosphere*bloom*.62;
  b+=vec3(.18,.52,1.)*exp(-h*85.)*(.65+.49*light);
  b+=vec3(.8,1.,1.)*exp(-h*380.)*(.26+.65*light);
  float alpha=exp(-h*9.)*(1.-smoothstep(.14,.32,h)); pixel=vec4(b/max(.001,alpha),alpha);return;
 }
 vec3 n=vec3(p,sqrt(max(.0,1.-dot(p,p))));
 float ca=cos(spin.y),sa=sin(spin.y);
 float lat=asin(clamp(n.y*ca+n.z*sa,-1.,1.));
 float lon=atan(n.x,n.z*ca-n.y*sa)+spin.x;
 vec2 uv=vec2(fract(lon/(2.*pi)+.5),.5-lat/pi);
 vec3 terrain=texture(lights,uv).rgb;
 vec2 tc=texture(land,uv).rg;
 float city=smoothstep(.15,.94,terrain.r*.70+max(0.,terrain.r-.10)*.48+max(0.,terrain.r-terrain.b)*.62);
 float ambient=smoothstep(.027,.32,terrain.r);
 float relief=clamp(terrain.b*2.+terrain.r-.12,0.,.68);
 float thin=pow(1.-n.z,2.);
 vec3 ocean=vec3(.008,.035,.080)+vec3(.018,.061,.105)*(.3+light);
 vec3 earth=vec3(.043,.118,.191)+vec3(.084,.162,.21)*(relief+.23*light);
 vec3 col=mix(ocean,earth,tc.r)+vec3(.078,.184,.267)*tc.g;
 col*=.68+.32*light+.14*n.z;
 vec2 grid=abs(fract(uv*vec2(36.,18.)+.5)-.5);
 float wire=1.-smoothstep(.002,.011,min(grid.x,grid.y));
 col+=vec3(.03,.105,.2)*wire*(1.-tc.r*.44)*n.z;
 col+=vec3(1.,.57,.16)*pow(ambient,1.6)*.29;
 col+=mix(vec3(.91,.43,.095),vec3(1.,.87,.53),city)*pow(city,.65)*1.28;
 col+=vec3(.15,.37,.66)*pow(1.-n.z,2.4)*(.6+.43*light);
 col+=vec3(.55,.84,1.)*exp(140.*h)*(.55+.48*light);
 col+=atmosphere*bloom*.1;
 col+=(hash(gl_FragCoord.xy)-.5)*.017;
 pixel=vec4(col,1.);
 }`,
  )
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog))
  gl.useProgram(prog)
  function texture(src, id, name) {
    const tex = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + id)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.uniform1i(gl.getUniformLocation(prog, name), id)
  }
  texture(night, 0, 'lights')
  texture(makeCoasts(), 1, 'land')
  for (const u of ['spin', 'tint']) uniform[u] = gl.getUniformLocation(prog, u)
}
const regions = ['United States', 'China', 'Euro area', 'Japan', 'South Korea', 'India', 'Rest of world']
const hubs = [
  [
    [-74, 40.7],
    [-122.4, 37.7],
    [-118.2, 34.1],
    [-87.6, 41.9],
    [-95.37, 29.76],
    [-77, 38.9],
    [-80, 25.8],
  ],
  [
    [121.47, 31.2],
    [116.4, 39.9],
    [114.06, 22.5],
    [104.07, 30.7],
    [113.26, 23.12],
  ],
  [
    [8.68, 50.11],
    [2.3, 48.85],
    [4.48, 51.92],
    [12.49, 41.9],
    [-3.7, 40.4],
    [9.19, 45.46],
  ],
  [
    [139.65, 35.68],
    [135.5, 34.7],
  ],
  [
    [126.98, 37.57],
    [129.07, 35.1],
  ],
  [
    [72.88, 19.07],
    [77.2, 28.6],
    [77.6, 12.96],
    [88.36, 22.57],
  ],
  [
    [-46.6, -23.5],
    [-0.1, 51.5],
    [-99.14, 19.43],
    [-79.4, 43.6],
    [55.27, 25.2],
    [103.85, 1.28],
    [151.2, -33.9],
    [28, -26.2],
    [3.38, 6.5],
    [31.24, 30],
    [106.8, -6.2],
    [-70.66, -33.4],
    [100.5, 13.75],
    [18.42, -33.92],
    [36.82, -1.28],
  ],
]

const unit = ([lo, la]) => [
  Math.sin(lo * rad) * Math.cos(la * rad),
  Math.sin(la * rad),
  Math.cos(lo * rad) * Math.cos(la * rad),
]
const streams = []
for (let i = 0; i < 7; i++)
  for (let j = 0; j < 7; j++) {
    if (i === j) continue
    let intensity = Math.sqrt(values[i][j] / 1857614),
      count = 1 + Math.round(intensity * 6)
    for (let k = 0; k < count; k++) {
      const one = unit(hubs[i][k === 0 && i !== 6 ? 0 : Math.floor(rand() * hubs[i].length)]),
        two = unit(hubs[j][k === 0 && j !== 6 ? 0 : Math.floor(rand() * hubs[j].length)])
      const sep = Math.acos(
        Math.min(
          0.999,
          one.reduce((a, q, z) => a + q * two[z], 0),
        ),
      )
      const arch = Math.min(0.36, sep * (0.083 + rand() * 0.16)),
        xyz = []
      for (let ix = 0; ix <= 64; ix++) {
        const t = ix / 64,
          r = (1 + Math.sin(t * pi) * arch) / Math.sin(sep),
          a = Math.sin(sep * (1 - t)) * r,
          b = Math.sin(sep * t) * r
        xyz.push([one[0] * a + two[0] * b, one[1] * a + two[1] * b, one[2] * a + two[2] * b])
      }
      streams.push({ i, j, xyz, phase: rand(), speed: 0.09 + 0.14 * rand(), intensity, k })
    }
  }
let places = []
function globe(time, X, Y, R, lon, lat, accent, focus = -1, labels = true, amount = 1, burst = -1) {
  const ca = Math.cos(lat * rad),
    sa = Math.sin(lat * rad),
    co = Math.cos(lon * rad),
    so = Math.sin(lon * rad)
  function project(p) {
    const x = p[0] * co - p[2] * so,
      z = p[0] * so + p[2] * co,
      y = p[1] * ca - z * sa,
      depth = p[1] * sa + z * ca
    return [X + R * x, Y - R * y, depth, depth >= 0 || x * x + y * y >= 1.001]
  }
  ctx.save()
  ctx.globalCompositeOperation = 'source-over'
  if (gl) {
    const pixels = Math.max(760, Math.min(2304, Math.ceil((R * 2.64 * c.width) / 1600 / 160) * 160))
    if (off.width !== pixels) {
      off.width = off.height = pixels
      gl.viewport(0, 0, pixels, pixels)
    }
    gl.uniform2f(uniform.spin, lon * rad, lat * rad)
    gl.uniform3f(uniform.tint, ...[1, 3, 5].map((i) => parseInt(accent.slice(i, i + 2), 16) / 255))
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    ctx.save()
    ctx.beginPath()
    ctx.arc(X, Y, R * 1.318, 0, tau)
    ctx.clip()
    ctx.drawImage(off, X - R * 1.32, Y - R * 1.32, R * 2.64, R * 2.64)
    ctx.restore()
  } else {
    dot(X, Y, R, '#052244')
    for (const poly of land) {
      for (const path of poly) {
        ctx.beginPath()
        let active = false
        for (const point of path) {
          let [x, y, z] = project(unit(point))
          if (z < 0) {
            active = false
            continue
          }
          if (active) ctx.lineTo(x, y)
          else ctx.moveTo(x, y)
          active = true
        }
        ctx.strokeStyle = '#70caff'
        ctx.lineWidth = 1
        ctx.stroke()
      }
    }
  }
  ctx.globalCompositeOperation = 'source-over'
  ring(X, Y, R * 1.001, '#c9edff9c', 0.85)
  ctx.save()
  ctx.globalAlpha *= amount
  ctx.globalCompositeOperation = 'lighter'
  for (const e of streams) {
    const hot = focus < 0 || e.i === focus || e.j === focus
    const weight = hot ? 1 : 0.12
    const color = accent === bad ? (e.k % 2 ? '#ff5931' : '#ff9272') : e.k % 3 === 2 ? '#8aabff' : accent
    const row = e.xyz.map(project),
      q = ((time * e.speed + e.phase) % 1) * 64
    ctx.beginPath()
    let pen = false
    for (const [x, y, z, ok] of row) {
      if (ok) {
        if (!pen) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      pen = ok
    }
    ctx.lineWidth = hot ? 0.63 + 0.65 * e.intensity : 0.6
    ctx.strokeStyle = rgb(color, weight * (0.2 + e.intensity * 0.21))
    ctx.stroke()
    if (!hot) continue
    const idx = Math.floor(q),
      a = row[idx],
      b = row[idx + 1],
      x = lerp(a[0], b[0], q - idx),
      y = lerp(a[1], b[1], q - idx)
    if (!a[3] || !b[3]) continue
    const tail = Math.max(0, idx - 6),
      tr = row[tail],
      g = ctx.createLinearGradient(tr[0], tr[1], x, y)
    g.addColorStop(0, rgb(color, 0))
    g.addColorStop(1, rgb(color, 0.98))
    ctx.strokeStyle = g
    ctx.lineWidth = 1.48
    ctx.beginPath()
    ctx.moveTo(x, y)
    for (let pos = idx; pos >= tail && row[pos][3]; pos--) ctx.lineTo(row[pos][0], row[pos][1])
    ctx.stroke()
    haze(x, y, 6, color, 0.56)
    dot(x, y, 1.4, '#e6fbff')
  }
  places = []
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < hubs[i].length; j++) {
      const [x, y, depth] = project(unit(hubs[i][j]))
      if (depth < 0.04) continue
      const prime = j === 0 && (i !== 6 || focus === 6),
        selected = focus === i
      const col = selected ? amber : accent
      if (prime || selected) places.push({ i, x, y, z: depth })
      haze(x, y, prime ? 20 : 10, col, prime ? 0.78 : 0.54)
      dot(x, y, prime ? 3.6 : 1.8, '#f3ffff')
      if (prime || selected) {
        ring(x, y, 7, col, 1.2)
        let f = (time * 0.58 + i * 0.17) % 1
        ring(x, y, 8 + f * 23, rgb(col, (1 - f) * 0.72), 1.4)
      }
    }
  if (burst >= 0 && burst < 1) {
    ring(X, Y, R * (0.05 + burst * 1.17), rgb(accent, 1 - burst), 2)
    ring(X, Y, R * (0.048 + burst * 1.13), rgb(accent, (1 - burst) * 0.5), 10)
  }
  ctx.restore()
  if (labels) drawGlobeLabels(X, Y, R, accent, focus)
  ctx.restore()
}
