import {makeArtModel} from './art-models.js'
import * as T from 'three'
import { foliage } from './plant.js'
import { twoViewGeometry, visualHullGeometry } from './photo-shape.js'
export function model(item) {
  if(item.asset?.startsWith('artwork-')){const art=makeArtModel(item);if(art)return art}
  const g = new T.Group(),
    tone = item.color || '#bb9a77'
  const material = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.68 })
  function solid(geo, c, x, y, z) {
    const o = new T.Mesh(geo, material(c))
    o.position.set(x, y, z)
    g.add(o)
    return o
  }
  const box = (w, h, d, x, y, z, c = tone) => solid(new T.BoxGeometry(w, h, d), c, x, y, z)
  const tube = (top, bot, h, x, y, z, c = tone) =>
    solid(new T.CylinderGeometry(top, bot, h, 28), c, x, y, z)
  const ell = (w, h, d, x, y, z, c) => {
    const o = solid(new T.SphereGeometry(0.5, 20, 14), c, x, y, z)
    o.scale.set(w, h, d)
    return o
  }
  const legs = (y, h = 0.75) => {
    for (const x of [-0.41, 0.41])
      for (const z of [-0.4, 0.4]) box(0.065, h, 0.065, x, y, z, '#786754')
  }
  if(item.fixtureStyle==='practice-round-table'){
    // Low Scandinavian-style coffee table: a softly rounded cream slab
    // and three substantial, rounded oak legs instead of thin tall rods.
    // Lathe profiles remain normalized so the top coincides with the
    // declared support plane at y=1, even after resizing.
    const lathe=(profile,c,x=0,z=0)=>solid(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),64),c,x,0,z)
    lathe([[0,.855],[.433,.855],[.465,.859],[.485,.874],[.497,.9],[.5,.927],[.5,.955],[.493,.978],[.475,.993],[.45,1],[0,1]],tone)
    for(const a of [0,2*Math.PI/3,4*Math.PI/3]){
      const x=Math.sin(a)*.245,z=Math.cos(a)*.245
      lathe([[0,0],[.087,0],[.103,.014],[.111,.042],[.111,.12],[.116,.69],[.123,.81],[.115,.865],[0,.865]],'#b59774',x,z)
    }
  } else if(item.fixtureStyle==='trash-bin') {
    // Slender open-top rectangular waste bin with a dark removable inner liner.
    box(.96,.06,.96,0,.03,0,tone)
    for(const x of [-.46,.46])box(.08,.94,1,x,.51,0,tone)
    for(const z of [-.46,.46])box(.84,.94,.08,0,.51,z,tone)
    for(const x of [-.42,.42])box(.08,.045,.96,x,.9775,0,'#acb1ac')
    for(const z of [-.43,.43])box(.86,.045,.08,0,.9775,z,'#acb1ac')
    box(.78,.012,.78,0,.065,0,'#616862')
  } else if(item.photoShape==='hull'&&item.photoMasks?.front&&item.photoMasks?.side){
    solid(visualHullGeometry(item.photoMasks),tone,0,0,0)
  } else if (item.photoShape === 'multi' && item.profile?.length>=4 && item.sideProfile?.length>=4) {
    solid(twoViewGeometry(item.profile,item.sideProfile),tone,0,0,0)
  } else if(item.photoShape==='roundTable'){
    const slab=item.topThickness||.075
    tube(.5,.5,slab,0,1-slab/2,0)
    tube(.08,.08,1-slab-.05,0,(1-slab+.05)/2,0,'#685748')
    tube(.26,.26,.05,0,.025,0)
  } else if(item.photoShape==='openShelf'){
    for(const x of [-.475,.475])box(.05,1,1,x,.5,0)
    for(const h of [.06,.515,1])box(1,.06,1,0,h-.03,0)
  } else if(item.photoShape==='stool'){
    for(const x of [-.38,.38])for(const z of [-.38,.38])box(.10,.88,.10,x,.44,z)
    box(1,.12,1,0,.94,0)
  } else if (item.photoShape === 'round' && item.profile?.length >= 4) {
    const half = item.profile.length / 2
    const rings = item.profile.slice(0, half).map(([left,y], k) =>
      new T.Vector2(Math.max(.001, (item.profile[item.profile.length-1-k][0]-left)/2), 1-y)).reverse()
    const caps = [new T.Vector2(0, rings[0].y), ...rings, new T.Vector2(0, rings.at(-1).y)]
    solid(new T.LatheGeometry(caps, 48), tone, 0, 0, 0)
  } else if (item.photoShape === 'box') {
    box(1, 1, 1, 0, .5, 0)
  } else if (item.profile?.length) {
    const shape = new T.Shape()
    item.profile.forEach(([x, y], idx) =>
      idx ? shape.lineTo(x - 0.5, 1 - y) : shape.moveTo(x - 0.5, 1 - y)
    )
    shape.closePath()
    solid(
      new T.ExtrudeGeometry(shape, {
        depth: 0.92,
        bevelEnabled: true,
        bevelSize: 0.027,
        bevelThickness: 0.035,
        bevelSegments: 2,
      }),
      tone,
      0,
      0,
      -0.46
    )
  } else
    switch (item.type) {
      case 'table':
        if (item.topThickness) {
          const legHeight = 1 - item.topThickness
          for (const x of [-.42, .42]) for (const z of [-.41, .41])
            box(.07, legHeight, .07, x, legHeight / 2, z)
          box(1, item.topThickness, 1, 0, 1 - item.topThickness / 2, 0)
        } else {
          legs(0.44, 0.88)
          box(1, 0.09, 1, 0, 0.95, 0)
        }
        break
      case 'seat':
        legs(0.22, 0.44)
        box(0.95, 0.12, 0.95, 0, 0.48, 0)
        box(0.93, 0.49, 0.11, 0, 0.75, -0.39)
        break
      case 'bench':
        box(0.96, 0.79, 0.95, 0, 0.4, 0)
        box(1, 0.18, 1, 0, 0.9, 0, '#bfae98')
        break
      case 'sofa':
        box(0.97, 0.26, 0.96, 0, 0.22, 0)
        box(0.98, 0.61, 0.18, 0, 0.68, -0.4)
        for (const x of [-0.45, 0.45]) box(0.1, 0.48, 0.84, x, 0.51, 0.04)
        for (const x of [-0.21, 0.21]) box(0.4, 0.15, 0.7, x, 0.43, 0.08)
        break
      case 'bed':
        box(0.99, 0.39, 1, 0, 0.22, 0, '#756d61')
        box(1, 0.26, 0.98, 0, 0.52, 0)
        box(0.99, 0.9, 0.055, 0, 0.54, -0.47, '#827a70')
        break
      case 'cabinet':
        box(1,.97,.03,0,.49,-.45)
        for (const x of [-.48,.48]) box(.04,.97,.90,x,.49,0)
        for (const y of [.035,.49,.96]) box(.94,.04,.88,0,y,0)
        for (const x of [-.25,.25]) {
          const hinge = new T.Group()
          hinge.name = x < 0 ? 'hinge-neg-left' : 'hinge-pos-right'
          hinge.position.set(x * 1.96, 0, .46)
          g.add(hinge)
          const panel = box(.485,.91,.04,x,.5,.48)
          const handle = box(.025,.14,.03,x*.25,.56,.51,'#615e57')
          hinge.attach(panel)
          hinge.attach(handle)
        }
        break
      case 'plant':
        g.add(foliage(item.color || '#527847',!!item.asset||item.catalogPalette===true))
        break
      case 'rug':
        box(1, 0.8, 1, 0, 0.4, 0)
        for (const x of [-0.46, 0.46]) box(0.018, 0.06, 0.96, x, 0.83, 0, '#e2ccae')
        break
      case 'art':
        box(1, 1, 0.75, 0, 0.5, 0, '#765d49')
        box(0.92, 0.92, 0.24, 0, 0.5, 0.435, '#e8dac1')
        ell(0.62, 0.42, 0.05, -0.06, 0.43, 0.575, tone)
        ell(0.25, 0.25, 0.06, 0.14, 0.7, 0.58, '#828f75')
        break
      case 'wallShelf':
        box(1, 0.26, 1, 0, 0.86, 0)
        for (const x of [-0.37, 0.37]) box(0.045, 0.78, 0.36, x, 0.4, -0.28, '#5a5d54')
        break
      case 'mirror':
        box(1, 1, 0.24, 0, 0.5, -0.2, '#ac9070')
        box(0.91, 0.94, 0.1, 0, 0.5, -0.01, '#abb9bc')
        box(0.7, 0.045, 1, 0, 0.025, 0)
        break
      case 'deskLamp':
      case 'floorLamp':
        tube(0.3, 0.36, 0.05, 0, 0.025, 0, '#787772')
        tube(0.032, 0.032, 0.71, 0, 0.38, 0, '#867d70')
        tube(0.25, 0.49, 0.3, 0, 0.85, 0).userData.lampShade=true
        break
      case 'ceilingLamp':
        if (item.fixtureStyle === 'batten') {
          box(1,.54,.98,0,.73,0,'#e1e1dc')
          box(.97,.48,.88,0,.24,0,'#fffdf1').userData.lampShade=true
          break
        }
        tube(0.49, 0.47, 0.82, 0, 0.55, 0)
        tube(0.445, 0.42, 0.17, 0, 0.09, 0, '#fff0cf').userData.lampShade=true
        break
      case 'wallLamp':
        box(0.58, 0.8, 0.18, 0, 0.46, -0.4, '#827562')
        ell(0.85, 0.73, 0.65, 0, 0.6, 0.08, tone).userData.lampShade=true
        break
      default:
        ell(0.93, 0.99, 0.91, 0, 0.5, 0, tone)
    }
  g.updateMatrixWorld(true)
  const b = new T.Box3().setFromObject(g),
    d = b.getSize(new T.Vector3()),
    ctr = b.getCenter(new T.Vector3())
  if (item.type==='plant' && item.foot) {
    // Preserve the declared model base contact position even when replacing the foliage.
    const [ox,oz,fw,fd]=item.foot,plant=g.children[0]
    const dx=ctr.x+ox*d.x,dz=ctr.z+oz*d.z
    const sx=fw*d.x/.38,sz=fd*d.z/.38
    for (const part of plant.children) {
      if (['plant-pot','plant-soil'].includes(part.name)) {
        part.scale.set(sx,1,sz);part.position.x=dx;part.position.z=dz
      } else if (part.name==='plant-stem') {
        const positions=part.geometry.attributes.position
        for(let k=0;k<positions.count;k++){
          const fade=Math.max(0,1-(positions.getY(k)-.31)/.18)
          positions.setX(k,positions.getX(k)+dx*fade);positions.setZ(k,positions.getZ(k)+dz*fade)
        }
        part.geometry.computeVertexNormals()
      }
    }
  }
  const inner = new T.Group()
  inner.add(g)
  g.position.set(-ctr.x, -b.min.y, -ctr.z)
  const outer = new T.Group()
  outer.add(inner)
  inner.scale.set(1 / (d.x || 1), 1 / (d.y || 1), 1 / (d.z || 1))
  return outer
}
