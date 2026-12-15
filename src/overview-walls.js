import { Color, FrontSide } from 'three'

export const OVERVIEW_WALL_OPACITY = 0.28
const tileOpacity = 0.13
const wallTint = new Color('#a39788')

// These primitives in walls.glb contain the wall cores, tile skins and
// structural beams. Floor slabs, panes, frames and fittings stay separate.
const wallPrimitives = new Map([
  [4, tileOpacity],
  [5, OVERVIEW_WALL_OPACITY],
  [6, OVERVIEW_WALL_OPACITY],
  [12, OVERVIEW_WALL_OPACITY],
  [14, OVERVIEW_WALL_OPACITY],
  [18, OVERVIEW_WALL_OPACITY],
  [66, OVERVIEW_WALL_OPACITY],
  [67, tileOpacity],
  [68, OVERVIEW_WALL_OPACITY],
])

export function markSurveyWalls(shell, associations) {
  shell.traverse(mesh => {
    if (!mesh.isMesh) return
    const opacity = wallPrimitives.get(associations.get(mesh)?.primitives)
    if (opacity !== undefined) mesh.userData.overviewWallOpacity = opacity
  })
}

export function styleOverviewWall(material, opacity = OVERVIEW_WALL_OPACITY) {
  material.color.lerp(wallTint, 0.8)
  material.transparent = true
  material.opacity = opacity
  material.depthWrite = false
  material.side = FrontSide
  return material
}

export function createOverviewWallSwitch(shell, installLighting) {
  const walls = []
  shell.traverse(mesh => {
    if (!mesh.isMesh || mesh.userData.overviewWallOpacity === undefined) return
    const solid = mesh.material
    const transparent = styleOverviewWall(solid.clone(), mesh.userData.overviewWallOpacity)
    installLighting(transparent)
    walls.push({ mesh, solid, transparent, solidShadow: mesh.castShadow })
  })
  return enabled => {
    for (const { mesh, solid, transparent, solidShadow } of walls) {
      mesh.material = enabled ? transparent : solid
      mesh.castShadow = !enabled && solidShadow
    }
  }
}
