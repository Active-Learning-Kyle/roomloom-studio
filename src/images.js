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
    let hits = 0, left = w,
      right = -1
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      const delta = Math.hypot(d[i] - bg[0], d[i + 1] - bg[1], d[i + 2] - bg[2])
      if (delta < 55) continue
      hits++
      left = Math.min(left, x)
      right = x
      if ((x + y) % 13 === 0) for (let k = 0; k < 3; k++) cols[k].push(d[i + k])
    }
    if (right - left >= 2) {
      lo = Math.min(lo, left)
      hi = Math.max(hi, right)
      top = Math.min(top, y)
      bot = y
      rows.push([y, left, right, hits])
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
  // A front-facing table typically has a continuous slab above two narrow bands of legs.
  const start = rows.findIndex(r => r[3] >= .74 * (hi - lo))
  let end = start
  while (end >= 0 && end < rows.length && rows[end][3] >= .68 * (hi - lo)) end++
  const fraction = start < 0 ? 0 : (rows[end - 1][0] - rows[start][0] + 1) / (bot - top + 1)
  const topThickness = start >= 0 && start < rows.length * .12 && fraction >= .025 && fraction <= .19
    ? +fraction.toFixed(3) : .075
  return { profile, color, topThickness }
}
