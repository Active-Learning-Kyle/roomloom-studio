# 窩居 · Cozy Room — Home Detail Release (18.5-detail15)

[Open the newest Cozy Room edition](https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/?v=18.5-detail15)

This independent public edition builds on the V18.5 welcome experience. The existing stable app and earlier preview remain available with their original storage namespaces. Only generated model geometry, procedural textures, model-rendered welcome covers and previously published brand and UI illustrations are included. Original reference photographs, videos and personal saved plans are not included.

## Features
- One synchronized preparation bar spans asset loading, continuous furnishing animation and ready-to-use interior resources. The five room reveals share a continuous home scene; the hallway remains furnished but does not have a separate shot.
- Once furnished, the whole-home preview gently rotates until the user chooses to enter. Before the first native model frame, a lightweight, generated furniture diorama, the brand slogan and the live preparation indicator form the startup composition. The cover and live renderer share a generous framed viewport; the same progress indicator continues in the action dock underneath the model, with tips at the top. The layout adapts to desktop, portrait and short landscape screens. Drag or pinch to control it; automatic rotation resumes after a pause (and respects reduced-motion settings). Both entry routes align the overhead view with the front entrance, descend outside the house to the closed, straight-on entrance, open the sliding gate and wooden door in order, and walk inside. Tutorial practice edits remain separate from saved plans.
- Furniture editing, grouped selections, grid and axis snapping, collision checks, lighting, three device layouts, camera movement and local JSON backups remain available.
- The revised bedroom and wardrobe room have aligned window-side walls. The vanity is correctly oriented and scaled; furnishings preserve their relative positions. Structural measurements not independently confirmed remain approximate.
- Tap the projector roller to lower or retract the screen, with clearance checks. The small animated hamster remains in its habitat.
- The kitchen's exposed sink-base cabinet has two equal independently opening leaves with outer hinges, a central seam, a hollow interior and sweep-collision checks. The widened back-wall aperture has two equal side-by-side aluminum-framed lower panes with meeting rails and two handles; the upper exhaust fan remains in place. The three previously corrected upper leaf directions remain unchanged. Window width is a photo-relative estimate.
- The kitchen mat has a quarter-circle outline and original procedural faded tile patterns, including flowers, checks, geometric diamonds and palm motifs.
- Use Settings to import or export a JSON backup. The default layout in this new edition does not overwrite plans from earlier editions.

## Build and test

```sh
npm ci
COZY_MODEL_PREVIEW=1 node tools/build-cozy-preview.mjs
npm test
```

Serve the repository's `docs` folder and open `cozy-model-preview/`. The 146 automated tests include measured shell alignment, unchanged neighboring geometry, vanity clearance, independent cabinet hinges and door sweeps. The published model is for home-layout visualization, not construction surveying.

## Detail 9 · Game lobby and adding furniture

- The selected C lobby uses a unified cream frame, larger borderless tips and a responsive action dock.
- Add items combines scene-surface selection, the stock library, 27 CC0 Kenney models (see [catalog credits](catalog-LICENSE.md)), and photo import. The four-angle silhouette builder reconstructs an approximate exterior locally, not exact photogrammetry.
- Persistent view tabs and controls help, WASD and right-click crouch/sit, explicit group move lesson, material-safe piano recoloring and uniform cream sofa. The current preview uses the same existing browser storage keys.
- Tests: 128 automated tests; desktop and touch-emulated portrait/landscape browser exercises. Real mobile camera permissions and hardware behavior require on-device validation.

## Detail 10 · Guided focus and furniture catalog

- Desktop look and stance coaching displays illustrated left and right mouse buttons; touch uses the hand gesture. A twenty-two-step interactive tutorial with actual shade/door hit regions, eased close-up framing, larger nearby instruction cards, precisely aligned fingers and a pointer-transparent spotlight. Place a plant on the low, rounded cream coffee table (66 cm wide × 32 cm tall), select the table and woven rug, drag them together with the attached plant, then delete only the plant, undo and redo as separate verified actions; practice never modifies the real saved plan.
- 98 rendered catalog thumbnails, including basic and surveyed home items and the 27 CC0 models. New catalog items use the existing neutral home palette; previously saved items keep their finishes.
- Detail 10: 136 automated regression tests, including measured lamp geometry, group movement, the deletion/undo/redo sequence and all 98 thumbnail mappings.
- 24 original wall-art designs and 16 modeled decorative objects can be filtered as Wall art or Decorative art; no outside artwork images are embedded. Interaction bubbles are anchored near the actual mouse or touch point. The hall doorway transom has one continuous translucent glass pane with its original outer frame.

## Detail 12 · Guided tour and brand opening

- Each action leaves the lesson on a readable success state. The highlighted Continue button is the only normal way forward, including every photo substage.
- Bedroom door is framed from the front-left, the night lesson explicitly switches night mode on, turns on the actual living-room lamp via its shade, and returns to daylight. The delete lesson requires selecting the tabletop plant before opening the delete action. The new sample woven rug measures 210 × 242 × 1.6 cm, at room X 259.5 cm / Z 129 cm and 0°; existing saved plans retain their placements.
- The launch illustration is a carefully art-directed interpretation of the existing sample living room (piano, computer, sofa, window air conditioner, walnut console), without tutorial practice stools. It is an optimized transparent WebP, not an old floor-plan screenshot or modified saved home. Once the real model is ready, operation tips are centered and enlarged.

## Detail 13 · Entrance pacing

The front-aligned overview leads directly into a single continuous, eased exterior camera curve, without an intermediate stop. The doorway is reached sooner, with adaptive render resolution and fewer unnecessary shadow updates. The real gate and wooden door still open in order before walking in.

## Detail 14 · Unified scene notifications

The welcome, saved-edit confirmations and other transient scene feedback now share one enlarged, readable card and the same user-configurable notification position. Standard messages hold for three seconds and fade; longer messages receive additional reading time. Repeated collision feedback refreshes the existing notice instead of flashing or stacking. Dialog validation and tutorial instruction cards retain their own appropriate surfaces.
