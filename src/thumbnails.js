import * as T from 'three'

// Reuse the scene's renderer and meshes. The preview has its own lights and never moves the room camera.
export function thumbnailRenderer(renderer, environment) {
  const width = 112, height = 76
  const studio = new T.Scene()
  studio.environment = environment
  studio.background = new T.Color('#f0efe6')
  studio.add(new T.HemisphereLight(0xfffaf1, 0xc2b5a3, 1.9))
  const key = new T.DirectionalLight(0xfff4dc, 2.4)
  key.position.set(-3, 6, 4)
  studio.add(key)
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 200)
  const target = new T.WebGLRenderTarget(width, height, {samples: 2})
  target.texture.colorSpace = T.SRGBColorSpace
  const pixels = new Uint8Array(width * height * 4)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  const image = ctx.createImageData(width, height)
  return source => {
    if (!source) return ''
    const object = source.clone(true)
    object.position.set(0, 0, 0)
    object.rotation.set(0, 0, 0)
    object.visible = true
    studio.add(object)
    const box = new T.Box3().setFromObject(object)
    const center = box.getCenter(new T.Vector3())
    const radius = Math.max(0.05, box.getSize(new T.Vector3()).length() / 2)
    camera.position.copy(center).addScaledVector(new T.Vector3(-0.8, 0.58, 1.35), radius * 2.4)
    camera.lookAt(center)
    camera.top = radius * 0.92
    camera.bottom = -camera.top
    camera.right = camera.top * width / height
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    const previous = renderer.getRenderTarget(), planes = renderer.clippingPlanes
    const shadowDirty = renderer.shadowMap.needsUpdate
    try {
      renderer.clippingPlanes = []
      renderer.setRenderTarget(target)
      renderer.render(studio, camera)
      renderer.readRenderTargetPixels(target, 0, 0, width, height, pixels)
      const stride = width * 4
      for (let y = 0; y < height; y++)
        image.data.set(pixels.subarray(y * stride, (y + 1) * stride), (height - y - 1) * stride)
      ctx.putImageData(image, 0, 0)
      return canvas.toDataURL()
    } finally {
      renderer.shadowMap.needsUpdate = shadowDirty
      renderer.setRenderTarget(previous)
      renderer.clippingPlanes = planes
      object.removeFromParent()
    }
  }
}
