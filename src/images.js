// Pixels are decoded and analysed locally. Only the resulting outline, colour and dimensions persist.
export async function readPicture(file, max = 660) {
  if (!file || !file.type.startsWith('image/')) throw Error('请选择图片文件')
  if (file.size > 24e6) throw Error('请选择小于 24 MB 的图片')
  const url = URL.createObjectURL(file),
    img = new Image()
  try {
    img.src = url
    await img.decode()
    const k = max / Math.max(img.width, img.height)
    const cv = document.createElement('canvas')
    cv.width = Math.max(1, Math.round(img.width * Math.min(1, k)))
    cv.height = Math.max(1, Math.round(img.height * Math.min(1, k)))
    const c = cv.getContext('2d', { willReadFrequently: true })
    c.fillStyle = 'white'
    c.fillRect(0, 0, cv.width, cv.height)
    c.drawImage(img, 0, 0, cv.width, cv.height)
    return cv
  } finally {
    URL.revokeObjectURL(url)
  }
}
export function silhouette(cv) {
  const w = cv.width,
    h = cv.height,
    d = cv.getContext('2d').getImageData(0, 0, w, h).data,
    edge = [[], [], []]
  for (let x = 0; x < w; x += 3)
    for (const y of [0, h - 1]) for (let k = 0; k < 3; k++) edge[k].push(d[(y * w + x) * 4 + k])
  for (let y = 0; y < h; y += 3)
    for (const x of [0, w - 1]) for (let k = 0; k < 3; k++) edge[k].push(d[(y * w + x) * 4 + k])
  const bg = edge.map((a) => a.sort((a, b) => a - b)[a.length >> 1])
  const rows = [],
    cols = [[], [], []]
  let lo = w,
    hi = 0,
    top = h,
    bot = 0
  for (let y = 0; y < h; y++) {
    let left = w,
      right = -1
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      const delta = Math.hypot(d[i] - bg[0], d[i + 1] - bg[1], d[i + 2] - bg[2])
      if (delta < 55) continue
      left = Math.min(left, x)
      right = x
      if ((x + y) % 13 === 0) for (let k = 0; k < 3; k++) cols[k].push(d[i + k])
    }
    if (right - left >= 2) {
      lo = Math.min(lo, left)
      hi = Math.max(hi, right)
      top = Math.min(top, y)
      bot = y
      rows.push([y, left, right])
    }
  }
  if (rows.length < 4 || hi - lo < 4 || !cols[0].length)
    throw Error('轮廓不清楚，请使用背景单纯、边缘清楚的正面照片')
  const selected = rows.filter(
    (r, i) => i % Math.max(1, Math.ceil(rows.length / 38)) === 0 || i === rows.length - 1
  )
  const point = (r, k) =>
    [(r[k] - lo) / (hi - lo), (r[0] - top) / (bot - top)].map((v) => +v.toFixed(3))
  const profile = [
    ...selected.map((r) => point(r, 1)),
    ...selected.reverse().map((r) => point(r, 2)),
  ]
  const color =
    '#' +
    cols
      .map((a) =>
        a
          .sort((a, b) => a - b)
          [a.length >> 1].toString(16)
          .padStart(2, '0')
      )
      .join('')
  return { profile, color, aspect: (hi - lo) / (bot - top) }
}
export function detectRooms(cv) {
  const w = cv.width,
    h = cv.height,
    d = cv.getContext('2d').getImageData(0, 0, w, h).data
  const sum = new Int32Array((w + 1) * (h + 1)),
    stride = w + 1
  for (let y = 0; y < h; y++) {
    let row = 0
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      row += Math.min(d[i], d[i + 1], d[i + 2]) < 145 ? 1 : 0
      sum[(y + 1) * stride + x + 1] = sum[y * stride + x + 1] + row
    }
  }
  const mask = new Uint8Array(w * h),
    rad = Math.max(1, Math.round(Math.min(w, h) * 0.008))
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const a = Math.max(0, x - rad),
        b = Math.max(0, y - rad),
        c = Math.min(w, x + rad + 1),
        e = Math.min(h, y + rad + 1)
      mask[y * w + x] =
        sum[e * stride + c] - sum[b * stride + c] - sum[e * stride + a] + sum[b * stride + a] > 0
    }
  const queue = new Int32Array(w * h),
    rects = []
  for (let start = 0; start < mask.length; start++) {
    if (mask[start]) continue
    let head = 0,
      tail = 1
    queue[0] = start
    mask[start] = 1
    let l = w,
      r = 0,
      n = h,
      s = 0,
      touch = false
    while (head < tail) {
      const p = queue[head++],
        x = p % w,
        y = (p / w) | 0
      l = Math.min(l, x)
      r = Math.max(r, x)
      n = Math.min(n, y)
      s = Math.max(s, y)
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) touch = true
      for (const next of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w])
        if (next >= 0 && next < w * h && !mask[next]) {
          queue[tail++] = next
          mask[next] = 1
        }
    }
    if (
      !touch &&
      tail > w * h * 0.009 &&
      r - l > w * 0.06 &&
      s - n > h * 0.06 &&
      tail / ((r - l + 1) * (s - n + 1)) > 0.73
    )
      rects.push({ l, r, n, s, name: '房间 ' + (rects.length + 1) })
  }
  return rects.slice(0, 48)
}
