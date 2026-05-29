import { useState, useMemo, useCallback, useEffect } from 'react'
import { Droplets, Clipboard, Check, Shuffle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const NAMED_COLORS = {
  aliceblue: [240,248,255], antiquewhite: [250,235,215], aqua: [0,255,255],
  aquamarine: [127,255,212], azure: [240,255,255], beige: [245,245,220],
  bisque: [255,228,196], black: [0,0,0], blanchedalmond: [255,235,205],
  blue: [0,0,255], blueviolet: [138,43,226], brown: [165,42,42],
  burlywood: [222,184,135], cadetblue: [95,158,160], chartreuse: [127,255,0],
  chocolate: [210,105,30], coral: [255,127,80], cornflowerblue: [100,149,237],
  cornsilk: [255,248,220], crimson: [220,20,60], cyan: [0,255,255],
  darkblue: [0,0,139], darkcyan: [0,139,139], darkgoldenrod: [184,134,11],
  darkgray: [169,169,169], darkgreen: [0,100,0], darkgrey: [169,169,169],
  darkkhaki: [189,183,107], darkmagenta: [139,0,139], darkolivegreen: [85,107,47],
  darkorange: [255,140,0], darkorchid: [153,50,204], darkred: [139,0,0],
  darksalmon: [233,150,122], darkseagreen: [143,188,143], darkslateblue: [72,61,139],
  darkslategray: [47,79,79], darkslategrey: [47,79,79], darkturquoise: [0,206,209],
  darkviolet: [148,0,211], deeppink: [255,20,147], deepskyblue: [0,191,255],
  dimgray: [105,105,105], dimgrey: [105,105,105], dodgerblue: [30,144,255],
  firebrick: [178,34,34], floralwhite: [255,250,240], forestgreen: [34,139,34],
  fuchsia: [255,0,255], gainsboro: [220,220,220], ghostwhite: [248,248,255],
  gold: [255,215,0], goldenrod: [218,165,32], gray: [128,128,128],
  green: [0,128,0], greenyellow: [173,255,47], grey: [128,128,128],
  honeydew: [240,255,240], hotpink: [255,105,180], indianred: [205,92,92],
  indigo: [75,0,130], ivory: [255,255,240], khaki: [240,230,140],
  lavender: [230,230,250], lavenderblush: [255,240,245], lawngreen: [124,252,0],
  lemonchiffon: [255,250,205], lightblue: [173,216,230], lightcoral: [240,128,128],
  lightcyan: [224,255,255], lightgoldenrodyellow: [250,250,210], lightgray: [211,211,211],
  lightgreen: [144,238,144], lightgrey: [211,211,211], lightpink: [255,182,193],
  lightsalmon: [255,160,122], lightseagreen: [32,178,170], lightskyblue: [135,206,250],
  lightslategray: [119,136,153], lightslategrey: [119,136,153], lightsteelblue: [176,196,222],
  lightyellow: [255,255,224], lime: [0,255,0], limegreen: [50,205,50],
  linen: [250,240,230], magenta: [255,0,255], maroon: [128,0,0],
  mediumaquamarine: [102,205,170], mediumblue: [0,0,205], mediumorchid: [186,85,211],
  mediumpurple: [147,112,219], mediumseagreen: [60,179,113], mediumslateblue: [123,104,238],
  mediumspringgreen: [0,250,154], mediumturquoise: [72,209,204], mediumvioletred: [199,21,133],
  midnightblue: [25,25,112], mintcream: [245,255,250], mistyrose: [255,228,225],
  moccasin: [255,228,181], navajowhite: [255,222,173], navy: [0,0,128],
  oldlace: [253,245,230], olive: [128,128,0], olivedrab: [107,142,35],
  orange: [255,165,0], orangered: [255,69,0], orchid: [218,112,214],
  palegoldenrod: [238,232,170], palegreen: [152,251,152], paleturquoise: [175,238,238],
  palevioletred: [219,112,147],   papayawhip: [255,239,213], peachpuff: [255,218,185],
  peru: [205,133,63], pink: [255,192,203], plum: [221,160,221],
  powderblue: [176,224,230], purple: [128,0,128], rebeccapurple: [102,51,153],
  red: [255,0,0], rosybrown: [188,143,143], royalblue: [65,105,225],
  saddlebrown: [139,69,19], salmon: [250,128,114], sandybrown: [244,164,96],
  seagreen: [46,139,87], seashell: [255,245,238], sienna: [160,82,45],
  silver: [192,192,192], skyblue: [135,206,235], slateblue: [106,90,205],
  slategray: [112,128,144], slategrey: [112,128,144], snow: [255,250,250],
  springgreen: [0,255,127], steelblue: [70,130,180], tan: [210,180,140],
  teal: [0,128,128], thistle: [216,191,216], tomato: [255,99,71],
  turquoise: [64,224,208], violet: [238,130,238], wheat: [245,222,179],
  white: [255,255,255], whitesmoke: [245,245,245], yellow: [255,255,0],
  yellowgreen: [154,205,50],
}

const REVERSE_NAMES = {}
for (const [name, [r, g, b]] of Object.entries(NAMED_COLORS)) {
  const k = `${r},${g},${b}`
  ;(REVERSE_NAMES[k] || (REVERSE_NAMES[k] = [])).push(name)
}

function srgbToLinear(c) {
  c /= 255
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}

function linearToSrgb(c) {
  const v = c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055
  return Math.round(clamp(v, 0, 1) * 255)
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)) }

function matMul3(m, v) {
  return [
    m[0]*v[0] + m[1]*v[1] + m[2]*v[2],
    m[3]*v[0] + m[4]*v[1] + m[5]*v[2],
    m[6]*v[0] + m[7]*v[1] + m[8]*v[2],
  ]
}

function rgbToOklab(r, g, b) {
  const lr = srgbToLinear(r), lg = srgbToLinear(g), lb = srgbToLinear(b)
  const lms = matMul3(
    [0.4122214708, 0.5363325363, 0.0514459929,
     0.2119034982, 0.6806995451, 0.1073969566,
     0.0883024619, 0.2817188376, 0.6299787005],
    [lr, lg, lb]
  )
  const lmsP = lms.map(c => Math.cbrt(c))
  const lab = matMul3(
    [0.2104542553, 0.7936177850, -0.0040720468,
     1.9779984951, -2.4285922050, 0.4505937099,
     0.0259040371, 0.7827717662, -0.8086757660],
    lmsP
  )
  return { L: lab[0], a: lab[1], b: lab[2] }
}

function oklabToRgb(L, a, b) {
  const lmsP = matMul3(
    [1.0, 0.3963377774, 0.2158037573,
     1.0, -0.1055613458, -0.0638541728,
     1.0, -0.0894841775, -1.2914855480],
    [L, a, b]
  )
  const lms = lmsP.map(c => c * c * c)
  const rgb = matMul3(
    [4.0767416621, -3.3077115913, 0.2309699292,
     -1.2684380046, 2.6097574011, -0.3413193965,
     -0.0041960863, -0.7034186147, 1.7076147010],
    lms
  )
  return { r: linearToSrgb(rgb[0]), g: linearToSrgb(rgb[1]), b: linearToSrgb(rgb[2]) }
}

function oklabToOklch(L, a, b) {
  return { L, C: Math.sqrt(a*a + b*b), h: Math.atan2(b, a) * 180 / Math.PI }
}

function oklchToOklab(L, C, h) {
  const hr = h * Math.PI / 180
  return { L, a: C * Math.cos(hr), b: C * Math.sin(hr) }
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b)
  let h = 0, s = 0, l = (mx + mn) / 2
  if (mx !== mn) {
    const d = mx - mn
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn)
    if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6
    else if (mx === g) h = ((b - r) / d + 2) / 6
    else h = ((r - g) / d + 4) / 6
  }
  return { h: h * 360, s: s * 100, l: l * 100 }
}

function hslToRgb(h, s, l) {
  h /= 360; s /= 100; l /= 100
  if (s === 0) { const v = Math.round(l * 255); return { r: v, g: v, b: v } }
  const hue2rgb = (p, q, t) => {
    if (t < 0) t += 1; if (t > 1) t -= 1
    if (t < 1/6) return p + (q - p) * 6 * t
    if (t < 1/2) return q
    if (t < 2/3) return p + (q - p) * (2/3 - t) * 6
    return p
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  return {
    r: Math.round(hue2rgb(p, q, h + 1/3) * 255),
    g: Math.round(hue2rgb(p, q, h) * 255),
    b: Math.round(hue2rgb(p, q, h - 1/3) * 255),
  }
}

function parseHex(s) {
  let h = s.replace(/^#/, '').trim()
  if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2]
  if (h.length === 4) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]
  const v = parseInt(h, 16)
  if (h.length === 6) return { r: (v>>16)&255, g: (v>>8)&255, b: v&255, a: 1 }
  if (h.length === 8) return { r: (v>>24)&255, g: (v>>16)&255, b: (v>>8)&255, a: ((v&255)/255) }
  return null
}

function formatHex(r, g, b, a) {
  if (a < 1) return '#' + [r,g,b,Math.round(a*255)].map(c => c.toString(16).padStart(2,'0')).join('')
  return '#' + [r,g,b].map(c => c.toString(16).padStart(2,'0')).join('')
}

function parseRgb(s) {
  const m = s.match(/rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?\s*\)/i)
  if (!m) return null
  return { r: clamp(+m[1],0,255), g: clamp(+m[2],0,255), b: clamp(+m[3],0,255), a: m[4] !== undefined ? clamp(+m[4],0,1) : 1 }
}

function formatRgb(r, g, b) { return `rgb(${r}, ${g}, ${b})` }

function formatRgba(r, g, b, a) { return `rgba(${r}, ${g}, ${b}, ${a.toFixed(2)})` }

function parseHsl(s) {
  const m = s.match(/hsla?\s*\(\s*([\d.]+)\s*,\s*([\d.]+)%?\s*,\s*([\d.]+)%?\s*(?:,\s*([\d.]+))?\s*\)/i)
  if (!m) return null
  const h = ((+m[1]) % 360 + 360) % 360, s_ = clamp(+m[2], 0, 100), l = clamp(+m[3], 0, 100)
  const a = m[4] !== undefined ? clamp(+m[4], 0, 1) : 1
  const { r, g, b } = hslToRgb(h, s_, l)
  return { r, g, b, a }
}

function formatHsl(h, s, l) { return `hsl(${h.toFixed(1)}, ${s.toFixed(1)}%, ${l.toFixed(1)}%)` }

function formatHsla(h, s, l, a) { return `hsla(${h.toFixed(1)}, ${s.toFixed(1)}%, ${l.toFixed(1)}%, ${a.toFixed(2)})` }

function parseOklch(s) {
  const re = new RegExp('oklch\\s*\\(\\s*([\\d.]+)\\s+([\\d.]+)\\s+([\\d.]+)\\s*(?:\\s*\\/\\s*([\\d.]+))?\\s*\\)', 'i')
  const m = s.match(re)
  if (!m) return null
  const L = clamp(+m[1], 0, 1), C = Math.max(0, +m[2]), h = ((+m[3]) % 360 + 360) % 360
  const a = m[4] !== undefined ? clamp(+m[4], 0, 1) : 1
  const { L:_, a:oa, b:ob } = oklchToOklab(L, C, h)
  const { r, g, b } = oklabToRgb(_, oa, ob)
  return { r: clamp(r,0,255), g: clamp(g,0,255), b: clamp(b,0,255), a }
}

function formatOklch(L, C, h) { return `oklch(${L.toFixed(3)} ${C.toFixed(3)} ${h.toFixed(1)})` }

function parseOklab(s) {
  const re = new RegExp('oklab\\s*\\(\\s*([\\d.]+)\\s+([-.\\d]+)\\s+([-.\\d]+)\\s*(?:\\s*/\\s*([\\d.]+))?\\s*\\)', 'i')
  const m = s.match(re)
  if (!m) return null
  const L = clamp(+m[1], 0, 1), a_ = +m[2], b_ = +m[3]
  const a = m[4] !== undefined ? clamp(+m[4], 0, 1) : 1
  const { r, g, b } = oklabToRgb(L, a_, b_)
  return { r: clamp(r,0,255), g: clamp(g,0,255), b: clamp(b,0,255), a }
}

function formatOklab(L, a, b) { return `oklab(${L.toFixed(3)} ${a.toFixed(3)} ${b.toFixed(3)})` }

function parseNamed(s) {
  const name = s.trim().toLowerCase()
  const c = NAMED_COLORS[name]
  return c ? { r: c[0], g: c[1], b: c[2], a: 1 } : null
}

function autoDetect(s) {
  s = s.trim()
  if (!s) return null
  if (/^#?[0-9a-f]{3,8}$/i.test(s.replace(/^#/, ''))) return parseHex(s)
  if (/^rgba?\s*\(/i.test(s)) return parseRgb(s)
  if (/^hsla?\s*\(/i.test(s)) return parseHsl(s)
  if (/^oklch\s*\(/i.test(s)) return parseOklch(s)
  if (/^oklab\s*\(/i.test(s)) return parseOklab(s)
  return parseNamed(s)
}

function findCssName(r, g, b) {
  const names = REVERSE_NAMES[`${r},${g},${b}`]
  return names ? names[0] : null
}

function formatColor(r, g, b, a) {
  return `rgba(${r}, ${g}, ${b}, ${a})`
}

function clampByte(v) { return Math.round(clamp(v, 0, 255)) }

function randomColor() {
  return { r: Math.floor(Math.random() * 256), g: Math.floor(Math.random() * 256), b: Math.floor(Math.random() * 256), a: 1 }
}

function relativeLuminance(r, g, b) {
  const rr = srgbToLinear(r), gg = srgbToLinear(g), bb = srgbToLinear(b)
  return 0.2126 * rr + 0.7152 * gg + 0.0722 * bb
}

function contrastRatio(r1, g1, b1, r2, g2, b2) {
  const l1 = relativeLuminance(r1, g1, b1), l2 = relativeLuminance(r2, g2, b2)
  const lighter = Math.max(l1, l2), darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

function wcagGrade(ratio) {
  return {
    aaa: ratio >= 7,
    aa: ratio >= 4.5,
    aaLarge: ratio >= 3,
    aaUi: ratio >= 3,
  }
}

function contrastDescriptor(ratio) {
  if (ratio < 3) return { label: 'Very Low', color: '#ff4d4d' }
  if (ratio < 4.5) return { label: 'Low', color: '#ff4d4d' }
  if (ratio < 7) return { label: 'Moderate', color: '#f5a623' }
  if (ratio < 12) return { label: 'High', color: '#7fc8ff' }
  return { label: 'Very High', color: '#4dff91' }
}

function findAAColor(fgR, fgG, fgB, bgR, bgG, bgB) {
  const target = 4.5
  let ratio = contrastRatio(fgR, fgG, fgB, bgR, bgG, bgB)
  if (ratio >= target) return null
  let { h, s, l } = rgbToHsl(fgR, fgG, fgB)
  const bgLum = relativeLuminance(bgR, bgG, bgB)
  const towardWhite = bgLum > 0.5
  let step = towardWhite ? 0.5 : -0.5
  let best = null
  for (let i = 0; i < 200; i++) {
    l = clamp(l + step * 0.02, 0, 100)
    if (l === 0 || l === 100) break
    const { r, g, b } = hslToRgb(h, s, l)
    ratio = contrastRatio(r, g, b, bgR, bgG, bgB)
    if (ratio >= target) { best = { r, g, b }; break }
  }
  return best
}

const FORMAT_CARDS = ['hex', 'rgb', 'rgba', 'hsl', 'hsla', 'oklch', 'oklab', 'name']

export default function ColorFormatConverter() {
  const [hex, setHex] = useState('')
  const [rgb, setRgb] = useState('')
  const [rgba, setRgba] = useState('')
  const [hsl, setHsl] = useState('')
  const [hsla, setHsla] = useState('')
  const [oklch, setOklch] = useState('')
  const [oklab, setOklab] = useState('')
  const [name, setName] = useState('')
  const [opacity, setOpacity] = useState(1)
  const [errors, setErrors] = useState({})
  const [copied, setCopied] = useState('')
  const [quickInput, setQuickInput] = useState('')

  const [r, setR] = useState(100)
  const [g, setG] = useState(149)
  const [b, setB] = useState(237)
  const [a, setA] = useState(1)

  const [fgHex, setFgHex] = useState('#6495ed')
  const [bgHex, setBgHex] = useState('#ffffff')
  const [contrastCopied, setContrastCopied] = useState('')

  const updateColor = useCallback((cr, cg, cb, ca, source) => {
    const rr = clampByte(cr), gg = clampByte(cg), bb = clampByte(cb), aa = ca !== undefined ? clamp(ca, 0, 1) : opacity
    setR(rr); setG(gg); setB(bb); setA(aa)
    if (source !== 'hex') setHex(formatHex(rr, gg, bb, aa))
    if (source !== 'rgb') setRgb(formatRgb(rr, gg, bb))
    if (source !== 'rgba') setRgba(formatRgba(rr, gg, bb, aa))
    const { h, s, l } = rgbToHsl(rr, gg, bb)
    if (source !== 'hsl') setHsl(formatHsl(h, s, l))
    if (source !== 'hsla') setHsla(formatHsla(h, s, l, aa))
    const { L, a: oa, b: ob } = rgbToOklab(rr, gg, bb)
    const { C, h: oh } = oklabToOklch(L, oa, ob)
    if (source !== 'oklch') setOklch(formatOklch(L, C, oh))
    if (source !== 'oklab') setOklab(formatOklab(L, oa, ob))
    const n = findCssName(rr, gg, bb)
    if (source !== 'name') setName(n || '—')
    if (source !== 'quick') setQuickInput('')
  }, [opacity])

  useEffect(() => { updateColor(r, g, b, a, '') }, [])

  useEffect(() => {
    setFgHex(formatHex(r, g, b, 1))
  }, [r, g, b])

  const handleFormatChange = useCallback((fmt, value) => {
    const parsers = {
      hex: parseHex, rgb: parseRgb, rgba: parseRgb,
      hsl: parseHsl, hsla: parseHsl,
      oklch: parseOklch, oklab: parseOklab,
      name: parseNamed,
    }
    const parser = parsers[fmt]
    const result = parser(value)
    if (result) {
      setErrors(p => { const n = { ...p }; delete n[fmt]; return n })
      setOpacity(result.a)
      updateColor(result.r, result.g, result.b, result.a, fmt)
    } else if (value.trim() === '') {
      setErrors(p => { const n = { ...p }; delete n[fmt]; return n })
    } else {
      setErrors(p => ({ ...p, [fmt]: true }))
    }
  }, [updateColor])

  const handleQuickInput = useCallback((value) => {
    setQuickInput(value)
    const result = autoDetect(value)
    if (result) {
      setErrors({})
      setOpacity(result.a)
      updateColor(result.r, result.g, result.b, result.a, 'quick')
    }
  }, [updateColor])

  const handleRandom = useCallback(() => {
    const c = randomColor()
    setOpacity(c.a)
    updateColor(c.r, c.g, c.b, c.a, '')
  }, [updateColor])

  const handleOpacityChange = useCallback((value) => {
    const v = parseFloat(value)
    if (isNaN(v)) return
    const o = clamp(v, 0, 1)
    setOpacity(o)
    setA(o)
    setHex(formatHex(r, g, b, o))
    setRgba(formatRgba(r, g, b, o))
    const hsl = hslFromRgb(); setHsla(formatHsla(hsl.h, hsl.s, hsl.l, o))
  }, [r, g, b])

  const hslFromRgb = useCallback(() => {
    const { h, s, l } = rgbToHsl(r, g, b)
    return { h, s, l }
  }, [r, g, b])

  const handleCopy = useCallback(async (text, id) => {
    await navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(''), 1500)
  }, [])

  const fgParsed = parseHex(fgHex)
  const bgParsed = parseHex(bgHex)
  const fgR = fgParsed ? fgParsed.r : 0, fgG = fgParsed ? fgParsed.g : 0, fgB = fgParsed ? fgParsed.b : 0
  const bgR = bgParsed ? bgParsed.r : 255, bgG = bgParsed ? bgParsed.g : 255, bgB = bgParsed ? bgParsed.b : 255
  const ratio = contrastRatio(fgR, fgG, fgB, bgR, bgG, bgB)
  const grade = wcagGrade(ratio)
  const cdesc = contrastDescriptor(ratio)
  const aaColor = findAAColor(fgR, fgG, fgB, bgR, bgG, bgB)

  const swatchColor = formatColor(r, g, b, a)

  const fields = {
    hex: { label: 'HEX', value: hex, set: v => { setHex(v); handleFormatChange('hex', v) }, placeholder: '#1a2b3c' },
    rgb: { label: 'RGB', value: rgb, set: v => { setRgb(v); handleFormatChange('rgb', v) }, placeholder: 'rgb(26, 43, 60)' },
    rgba: { label: 'RGBA', value: rgba, set: v => { setRgba(v); handleFormatChange('rgba', v) }, placeholder: 'rgba(26, 43, 60, 1.0)' },
    hsl: { label: 'HSL', value: hsl, set: v => { setHsl(v); handleFormatChange('hsl', v) }, placeholder: 'hsl(210, 40%, 17%)' },
    hsla: { label: 'HSLA', value: hsla, set: v => { setHsla(v); handleFormatChange('hsla', v) }, placeholder: 'hsla(210, 40%, 17%, 1.0)' },
    oklch: { label: 'OKLCH', value: oklch, set: v => { setOklch(v); handleFormatChange('oklch', v) }, placeholder: 'oklch(0.32 0.04 230)' },
    oklab: { label: 'OKLAB', value: oklab, set: v => { setOklab(v); handleFormatChange('oklab', v) }, placeholder: 'oklab(0.32 -0.02 -0.03)' },
    name: { label: 'CSS Name', value: name, set: v => { setName(v); handleFormatChange('name', v) }, placeholder: 'midnightblue' },
  }

  return (
    <Card className="border-0 shadow-none bg-transparent">
      <CardHeader className="px-0 pt-0">
        <CardTitle className="flex items-center gap-2 text-xl font-mono">
          <Droplets className="h-5 w-5" style={{ color: '#7fc8ff' }} />
          Color Format Converter
        </CardTitle>
      </CardHeader>
      <CardContent className="px-0 space-y-4">
        {/* Quick input */}
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="text-sm font-mono text-[#666] mb-1.5 block">Paste any color format</label>
            <input
              value={quickInput}
              onChange={e => handleQuickInput(e.target.value)}
              placeholder="e.g. #fff, rgb(255,0,0), oklch(0.7 0.15 180), red"
              className="w-full h-9 rounded-lg border border-[#222] bg-[#111] px-3 font-mono text-sm text-white placeholder-[#444] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={handleRandom}
              className="h-9 px-3 rounded-lg border border-[#222] bg-[#111] text-[#666] hover:text-white hover:border-[#444] font-mono text-xs flex items-center gap-1.5 transition-colors"
            >
              <Shuffle className="h-3.5 w-3.5" />
              Random
            </button>
          </div>
        </div>

        {/* Color swatch */}
        <div className="rounded-xl border border-[#333] overflow-hidden" style={{ background: swatchColor }}>
          <div className="h-32 flex items-center justify-center" style={{ backgroundColor: swatchColor }}>
            <span className="text-sm font-mono text-white/80 drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]">
              {name && name !== '—' ? name : ''}
            </span>
          </div>
        </div>

        {/* Opacity slider */}
        <div>
          <label className="text-sm font-mono text-[#666] mb-1.5 block">Opacity</label>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={a}
              onChange={e => handleOpacityChange(e.target.value)}
              className="flex-1 h-1.5 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, transparent, ${swatchColor})`,
                accentColor: '#666',
              }}
            />
            <span className="text-xs font-mono w-8 text-right" style={{ color: '#7fc8ff' }}>{a.toFixed(2)}</span>
          </div>
        </div>

        {/* Format cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Object.entries(fields).map(([key, f]) => (
            <div
              key={key}
              className={`rounded-lg border bg-[#111] overflow-hidden transition-colors ${
                errors[key] ? 'border-[#ff4d4d]' : 'border-[#222]'
              }`}
            >
              <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#222]">
                <span className="text-xs font-mono text-[#666]">{f.label}</span>
                <button
                  onClick={() => handleCopy(f.value, key)}
                  className="flex items-center justify-center h-6 w-6 rounded text-[#666] hover:text-white hover:bg-white/5 transition-colors"
                  title="Copy"
                >
                  {copied === key ? (
                    <span className="text-xs font-mono" style={{ color: '#7fc8ff' }}>Copied</span>
                  ) : (
                    <Clipboard className="h-3 w-3" />
                  )}
                </button>
              </div>
              <input
                value={f.value}
                onChange={e => f.set(e.target.value)}
                placeholder={f.placeholder}
                className={`w-full px-3 py-2 font-mono text-sm bg-transparent focus-visible:outline-none placeholder-[#444] ${
                  errors[key] ? 'text-[#ff4d4d]' : 'text-white'
                }`}
                spellCheck={false}
              />
            </div>
          ))}
        </div>

        {/* Contrast Level Checker */}
        <div className="border-t border-[#222] pt-6 space-y-4">
          <h3 className="text-sm font-mono text-[#666] font-medium">Contrast Level Checker</h3>

          {/* Foreground / Background slots */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { label: 'Foreground', hex: fgHex, setHex: setFgHex, picker: fgParsed ? formatHex(fgR, fgG, fgB, 1) : '#000000' },
              { label: 'Background', hex: bgHex, setHex: setBgHex, picker: bgParsed ? formatHex(bgR, bgG, bgB, 1) : '#ffffff' },
            ].map((slot) => (
              <div key={slot.label} className="rounded-lg border border-[#222] bg-[#111] p-3">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <input
                      type="color"
                      value={slot.picker}
                      onChange={e => {
                        const val = e.target.value
                        slot.setHex(val)
                      }}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div
                      className="h-8 w-8 rounded border border-[#333] cursor-pointer"
                      style={{ background: slot.picker }}
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-xs font-mono text-[#666] block mb-0.5">{slot.label}</label>
                    <input
                      value={slot.hex}
                      onChange={e => slot.setHex(e.target.value)}
                      placeholder="#000000"
                      className="w-full font-mono text-sm bg-transparent text-white focus-visible:outline-none placeholder-[#444]"
                      spellCheck={false}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Swap button */}
          <div className="flex justify-center -my-2">
            <button
              onClick={() => {
                const tmp = fgHex; setFgHex(bgHex); setBgHex(tmp)
              }}
              className="flex items-center justify-center h-7 w-7 rounded-full border border-[#222] bg-[#111] text-[#666] hover:text-white hover:border-[#444] transition-colors text-sm"
              title="Swap foreground and background"
            >
              ⇄
            </button>
          </div>

          {/* Contrast ratio */}
          <div className="text-center py-4">
            <div className="text-4xl font-mono font-bold" style={{ color: '#7fc8ff' }}>
              {ratio.toFixed(2)}:1
            </div>
            <div className="text-sm font-mono mt-1" style={{ color: cdesc.color }}>{cdesc.label}</div>
          </div>

          {/* WCAG grade cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { label: 'Normal Text', checks: [
                { name: 'AA', pass: grade.aa },
                { name: 'AAA', pass: grade.aaa },
              ]},
              { label: 'Large Text', checks: [
                { name: 'AA', pass: grade.aaLarge },
                { name: 'AAA', pass: grade.aaa },
              ]},
              { label: 'UI Components', checks: [
                { name: 'AA', pass: grade.aaUi },
              ]},
            ].map((card) => (
              <div key={card.label} className="rounded-lg border border-[#222] bg-[#111] p-3">
                <div className="text-xs font-mono text-[#666] mb-2">{card.label}</div>
                <div className="flex gap-1.5">
                  {card.checks.map((chk) => (
                    <span
                      key={chk.name}
                      className="inline-block px-2 py-0.5 rounded text-xs font-mono"
                      style={{
                        color: chk.pass ? '#4dff91' : '#ff4d4d',
                        backgroundColor: chk.pass ? '#4dff9115' : '#ff4d4d15',
                      }}
                    >
                      {chk.name} {chk.pass ? '✓' : '✗'}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Live preview strip */}
          <div className="rounded-lg border border-[#222] overflow-hidden">
            <div className="px-3 py-1.5 border-b border-[#222]">
              <span className="text-xs font-mono text-[#666]">Preview</span>
            </div>
            <div className="flex">
              <div
                className="flex-1 flex items-center justify-center py-6 text-sm font-mono tracking-wider"
                style={{ background: bgParsed ? `rgb(${bgR},${bgG},${bgB})` : '#fff', color: fgParsed ? `rgb(${fgR},${fgG},${fgB})` : '#000' }}
              >
                Aa Bb Cc 123
              </div>
              <div
                className="flex-1 flex items-center justify-center py-6 text-sm font-mono tracking-wider border-l border-[#222]"
                style={{ background: fgParsed ? `rgb(${fgR},${fgG},${fgB})` : '#000', color: bgParsed ? `rgb(${bgR},${bgG},${bgB})` : '#fff' }}
              >
                Aa Bb Cc 123
              </div>
            </div>
          </div>

          {/* Suggestion row */}
          {!grade.aa && aaColor && (
            <div className="rounded-lg border border-[#222] bg-[#111] p-3">
              <div className="text-xs font-mono text-[#666] mb-1.5">Closest AA passing color:</div>
              <div className="flex items-center gap-3">
                <div
                  className="h-6 w-6 rounded border border-[#333] shrink-0"
                  style={{ background: `rgb(${aaColor.r},${aaColor.g},${aaColor.b})` }}
                />
                <span className="font-mono text-sm text-white">#{formatHex(aaColor.r, aaColor.g, aaColor.b, 1).replace(/^#/, '')}</span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(formatHex(aaColor.r, aaColor.g, aaColor.b, 1))
                    setContrastCopied('aa')
                    setTimeout(() => setContrastCopied(''), 1500)
                  }}
                  className="ml-auto flex items-center justify-center h-6 w-6 rounded text-[#666] hover:text-white hover:bg-white/5 transition-colors"
                >
                  {contrastCopied === 'aa' ? (
                    <span className="text-xs font-mono" style={{ color: '#7fc8ff' }}>Copied</span>
                  ) : (
                    <Clipboard className="h-3 w-3" />
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
