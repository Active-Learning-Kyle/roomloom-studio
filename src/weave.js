import * as T from 'three'

// A repeatable woven check, drawn locally from thread colours. No photograph is embedded.
let texture
export function rugFinish(mesh, tint) {
  const pos = mesh.geometry.getAttribute('position')
  if (!mesh.geometry.getAttribute('uv')) {
    const uv = new Float32Array(pos.count * 2)
    for (let k = 0; k < pos.count; k++) {
      uv[k * 2] = pos.getX(k) / 0.124
      uv[k * 2 + 1] = pos.getZ(k) / 0.124
    }
    mesh.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2))
  }
  mesh.geometry.computeBoundingBox()
  if (mesh.geometry.boundingBox.min.y > 0.006) {
    mesh.material.color.set(tint || '#c3baab')
    return
  }
  if (!texture) {
    const cv = document.createElement('canvas')
    cv.width = cv.height = 128
    const c = cv.getContext('2d')
    c.fillStyle = '#e4dfd4'
    c.fillRect(0, 0, 128, 128)
    for (let y = 0; y < 128; y += 4)
      for (let x = 0; x < 128; x += 4) {
        const dark = ((x >> 3) + (y >> 3)) % 2 === 0,
          warp = ((x + y) >> 2) % 2 === 0
        c.fillStyle = dark ? (warp ? '#aea79b' : '#c4bbac') : warp ? '#d1c9bb' : '#eae5d9'
        c.fillRect(x, y, warp ? 3 : 4, warp ? 4 : 3)
      }
    c.fillStyle = '#998f80'
    for (const p of [0, 3, 64]) {
      c.fillRect(p, 0, 1.5, 128)
      c.fillRect(0, p, 128, 1.5)
    }
    texture = new T.CanvasTexture(cv)
    texture.colorSpace = T.SRGBColorSpace
    texture.wrapS = texture.wrapT = T.RepeatWrapping
    texture.anisotropy = 4
  }
  mesh.material.map = texture
  mesh.material.color.set(tint || '#ffffff')
  mesh.material.roughness = 0.97
}
