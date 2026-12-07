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
    c.drawImage(img, 0, 0, cv.width, cv.height)
    return cv
  } finally {
    URL.revokeObjectURL(url)
  }
}
// Mark pixels whose colour differs from the sampled background. Transparent images retain their alpha.
// An optional sample helps with studio product photos with an off-white or coloured backdrop.
export function foregroundMask(cv, threshold=55, sample) {
  const {width:w,height:h}=cv, data=cv.getContext('2d').getImageData(0,0,w,h).data
  const boundary=[[],[],[]]
  let transparent=false
  function edge(x,y) {
    const i=(y*w+x)*4
    if(data[i+3]<48){transparent=true;return}
    for(let k=0;k<3;k++)boundary[k].push(data[i+k])
  }
  for(let x=0;x<w;x+=3){edge(x,0);edge(x,h-1)}
  for(let y=0;y<h;y+=3){edge(0,y);edge(w-1,y)}
  const bg=sample || boundary.map(a=>a.sort((a,b)=>a-b)[a.length>>1] ?? 255)
  const mask=new Uint8Array(w*h)
  for(let p=0;p<mask.length;p++){
    const i=p*4
    mask[p]=data[i+3]>=48 && (transparent || Math.hypot(data[i]-bg[0],data[i+1]-bg[1],data[i+2]-bg[2])>=threshold) ? 1:0
  }
  // Isolated foreground specks from JPEG noise are not part of the silhouette.
  const clean=mask.slice()
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=y*w+x
    if(mask[i]&&!mask[i-1]&&!mask[i+1]&&!mask[i-w]&&!mask[i+w])clean[i]=0
  }
  return clean
}
export function removeBackground(cv,threshold=55,sample) {
  const mask=foregroundMask(cv,threshold,sample)
  const out=document.createElement('canvas');out.width=cv.width;out.height=cv.height
  const ctx=out.getContext('2d'),data=cv.getContext('2d').getImageData(0,0,cv.width,cv.height)
  for(let p=0;p<mask.length;p++) if(!mask[p])data.data[p*4+3]=0
  ctx.putImageData(data,0,0)
  return out
}
export function silhouette(cv) {
  const w = cv.width,
    h = cv.height,
    d = cv.getContext('2d').getImageData(0, 0, w, h).data,
    mask = foregroundMask(cv)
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
      if (!mask[y*w+x]) continue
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
  // 32x32 silhouette, including holes between legs; only this binary grid persists.
  let grid=''
  for(let j=0;j<32;j++)for(let block=0;block<8;block++){
    let bits=0
    for(let k=0;k<4;k++){
      const x=Math.min(hi,Math.round(lo+(block*4+k+.5)*(hi-lo+1)/32)), y=Math.min(bot,Math.round(top+(j+.5)*(bot-top+1)/32))
      if(mask[y*w+x])bits|=1<<k
    }
    grid+=bits.toString(16)
  }
  return { profile, color, topThickness, grid }
}
