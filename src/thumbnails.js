import * as T from 'three'

// Both previews borrow the room renderer without moving its camera or allocating another WebGL context.
export function studioPreview(renderer, environment, width, height, {balanced=false}={}) {
  const studio = new T.Scene()
  studio.environment = environment
  studio.background = new T.Color(balanced?'#e5dfd5':'#f0efe6')
  studio.environmentIntensity=balanced?.45:1
  studio.add(new T.HemisphereLight(0xfffaf1, 0xc2b5a3, balanced?.72:1.9))
  const key = new T.DirectionalLight(0xfff4dc, balanced?1.1:2.4)
  key.position.set(-3, 6, 4)
  studio.add(key)
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.001, 200)
  const target = new T.WebGLRenderTarget(width, height, {samples: 2})
  target.texture.colorSpace = T.SRGBColorSpace
  const pixels = new Uint8Array(width * height * 4)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  const image = ctx.createImageData(width, height)
  function draw(object, yaw = -.54, pitch = .38) {
    studio.add(object)
    const box = new T.Box3().setFromObject(object)
    const center = box.getCenter(new T.Vector3())
    const radius = Math.max(.001, box.getSize(new T.Vector3()).length() / 2)
    const direction = new T.Vector3(Math.sin(yaw)*Math.cos(pitch), Math.sin(pitch), Math.cos(yaw)*Math.cos(pitch))
    camera.position.copy(center).addScaledVector(direction, radius * 3 + .03)
    camera.lookAt(center)
    camera.top = radius * 1.04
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
    } finally {
      renderer.shadowMap.needsUpdate = shadowDirty
      renderer.setRenderTarget(previous)
      renderer.clippingPlanes = planes
      object.removeFromParent()
    }
  }
  return { canvas, draw, dispose: () => target.dispose() }
}
export function thumbnailRenderer(renderer, environment) {
  const preview = studioPreview(renderer, environment, 112, 76)
  return source => {
    if (!source) return ''
    const object = source.clone(true)
    object.position.set(0, 0, 0)
    object.rotation.set(0, 0, 0)
    object.visible = true
    preview.draw(object)
    return preview.canvas.toDataURL()
  }
}
