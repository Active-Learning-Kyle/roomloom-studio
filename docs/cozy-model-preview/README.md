# 窩居 · Cozy Room — public release (18.5-detail23)

[Open the latest Cozy Room edition](https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/?v=18.5-detail23)

This approved public release builds on the V18.5 welcome experience. The existing stable app and earlier preview remain available with their original storage namespaces. Only generated model geometry, procedural textures, model-rendered welcome covers and previously published brand and UI illustrations, and the approved original loop soundtrack are included. Original reference photographs, videos and personal saved plans are not included.

## Features
- One synchronized preparation bar spans asset loading, continuous furnishing animation and ready-to-use interior resources. The five room reveals share a continuous home scene; the hallway remains furnished but does not have a separate shot.
- Once furnished, the whole-home preview gently rotates until the user chooses to enter. Before the first native model frame, a lightweight, generated furniture diorama, the brand slogan and the live preparation indicator form the startup composition. The cover and live renderer share a generous framed viewport; the same progress indicator continues in the action dock underneath the model, with tips at the top. The layout adapts to desktop, portrait and short landscape screens. Drag or pinch to control it; automatic rotation resumes after a pause (and respects reduced-motion settings). Both entry routes align the overhead view with the front entrance, descend outside the house to the closed, straight-on entrance, open the sliding gate and wooden door in order, and walk inside. Tutorial practice edits remain separate from saved plans.
- Furniture editing, grouped selections, grid and axis snapping, collision checks, lighting, three device layouts, camera movement and local JSON backups remain available.
- The revised bedroom and wardrobe room have aligned window-side walls. The vanity is correctly oriented and scaled; furnishings preserve their relative positions. Structural measurements not independently confirmed remain approximate.
- Tap the projector roller to lower or retract the screen, with clearance checks. Two adult virtual pets are initially visible; a bounded later cosmetic family event can add up to two smaller baby models. The habitat position and exterior dimensions are unchanged.
- The kitchen's exposed sink-base cabinet has two equal independently opening leaves with outer hinges, a central seam, a hollow interior and sweep-collision checks. The widened back-wall aperture has two equal side-by-side aluminum-framed lower panes with meeting rails and two handles; the upper exhaust fan remains in place. The three previously corrected upper leaf directions remain unchanged. Window width is a photo-relative estimate.
- The kitchen mat has a quarter-circle outline and original procedural faded tile patterns, including flowers, checks, geometric diamonds and palm motifs.
- Use Settings to import or export a JSON backup. The default layout in this new edition does not overwrite plans from earlier editions.

## Details 17–19 · Immersive experience

- Device proximity prompts, furniture-specific first-person sitting and lying poses, free seated look, stand or jump to exit, and an independent crouch action.
- Switchable white screens, working toilet lid, tap stream, AC wind, extractor rotor and fridge interior light. The toilet width is estimated at 47 cm from the reference, retaining its shower-side edge; this is not a new measurement.
- Existing sample furniture and tutorial are cloned from the user's current plan, and the previous compact responsive controls remain in place.
- The approved A shapes now start as a gray adult father and white adult mother. Up to two future virtual babies appear individually after accumulated habitat activity if a safe spot is available; each is visibly smaller (57% of adult scale), with gray, white, or rare gold coats. No biological or repeated-generation mechanic, and no real animal-care advice. The family is session-local and never changes saved furniture layouts.
- A genuinely open-bore continuous acrylic tunnel has seven connected sections and two access ramps, with a matching inner tread and two floor portals. The shared render/motion geometry gives real 3D climb, turn, roof crossing, descent and bedding return in either direction; the bedding lane links both gates. One animal reserves the route at a time. A few internal accessories are moved only enough for safe virtual access; cage exterior and house placement are unchanged.
- Each actual body pose is a welded 7.8–8.2k triangle skin; geometry clearance tests sample animated adult and baby vertices across both travel directions. Walking morphs, breathing, blink, food, rest, play and wheel behaviors and adaptive/offscreen rendering remain. This release contains no original reference photos.

## Detail 20 · Hamster observation and soundtrack

- Approach the actual cage in immersive view and select Observe hamsters. A collision-tested camera curve lowers to the habitat; an independent full-screen orbit camera lets you inspect the same live mounted mesh by drag, wheel, pinch and zoom/recenter buttons. Exiting restores the exact prior first-person camera, yaw, pitch, stance and movement controls. This read-only view does not alter furniture placement or saved plans.
- Two traversable terraced levels, color-zoned bedding and a hollow little shelter enrich the habitat without changing its outer size or existing connected acrylic loop. Independently randomized activities, pace, dwell times and safe route reservations avoid synchronized playback. The bounded gray/white virtual family and possible smaller gray/white/rare-gold babies remain cosmetic, session-local game events.
- In Detail 20/21, the former original “Quiet Afternoon | 小窩的午後” (72 BPM) played as a prepared 40.0-second native media loop (Detail 21 replaces the previous Web Audio graph). Music starts enabled at 24% volume after a permitted user gesture; if autoplay is blocked, use the music retry control. Settings hold a persistent independent enable switch and volume. Turning music off survives reloads and mode changes; a single source plays across rooms, tutorials and observation. Background playback suspends and resumes according to the existing preference.
- The release's own scoped service worker caches all required models, local UI assets and MP3 after the first successful online load; no change to the public app's service worker or storage namespace. Mobile browser-emulation tests do not certify physical iPhone Safari autoplay, audio interruption or hardware performance.

## Detail 21 · Native audio compatibility
- Native `HTMLMediaElement.play()` executes synchronously inside the trusted entry, enable or retry gesture; no fetch/animation/decoding await occurs before it. Playing state requires actual media-clock progress. Full MP3 bytes are prefetched into a stable Blob source before the gesture when possible (with a normal URL fallback), preventing the reproduced streaming read failure across service-worker takeover. The browser's AudioSession playback category is requested where implemented.
- Apple touch devices use five pre-attenuated copies of the same approved track (12/24/50/75/100% plus zero/mute), because hardware volume is not reliably script-writable. Desktop uses continuous volume. Only one media element is active, and volume steps switch that element at the current position. The default and existing preference key are unchanged.
- The scoped offline worker validates the release shell, revalidates installation assets, serves full media, HEAD and correct byte ranges, and never stores partial responses as complete files. The old worker retires on an online release change. Settings has a persistent retry button and larger touch targets; starting/replaying a lesson clears the arrival notice. Responsive projected overlays are hidden until rotation reprojects them, and touching the movement controller hides nearby actions immediately.
- See [CHANGELOG](../../CHANGELOG.md) for diagnosis, tests, limits and the physical-device confirmation procedure.

## Detail 22 · Unified public branding
- Product name: 窩居 · Cozy Room. English UI: Cozy Room; Chinese UI: 窩居 with Cozy Room wordmark. Current version text is V18.5 · Detail 22. Metadata, fallback chrome, settings and backup filenames use the public identity. Existing plan storage keys, backup format, installed entry URL and media preferences remain unchanged.

## Detail 23 · Garden Breeze and quieter controls

- The approved original “庭院微風 | Garden Breeze” runs at 84 BPM in a 45.714-second gapless native MP3 loop. An inline startup controller tries playback in the initial loading view before the editor or 3D model is ready. When autoplay is blocked, the first permitted gesture immediately retries, with a visible retry button. One shared player; persistent volume and enable switch; original track or optional session-local audio file. See [audio credits](audio-LICENSE.md).
- The toolbar only expands on request, with a discreet amber indicator for unsaved changes. Dragging hides it without losing drafts. Settings and language are directly accessible at top right; settings include lights, room overview, recenter, storage and fullscreen.
- New plans default to a retracted projection screen with gray fabric. Saved screen state is retained. Contextual controls require same-room range, a facing cone and an unobstructed view, with a short dwell. Moving away, walking or turning dismisses prompts; direct clicks still work.
- 176 automated tests passed. Actual Chromium desktop, touch portrait and landscape tested the interface and interactions; the full 22-step lesson was replayed with restoration of an existing plan. Physical iPhone Safari audio output is not yet verified.

## Release and rollback
- Public URL, existing furniture-plan keys and legacy editor routes remain unchanged. Music preferences use a separate local key.
- The previous production snapshot is preserved by Git branch `cozy-room-18.5-detail22`; Detail 20 and Detail 15 rollback branches also remain. Revert the Detail 23 release commit to restore Detail 22 without rewriting history.
- Online entry navigation checks the server instead of pinning an old offline shell. If the server serves another Cozy Room version, the older worker releases its own cache and registration; versioned script URLs do not use a different release's cache. A previously cached version remains usable without a network connection until a fresh online entry.
- No private originals, QA videos, personal saved plans or source photographs are committed.

## Build and test

```sh
npm ci
# Optional: regenerate the deterministic approved hamster skin data
node tools/generate-hamster-sculpt.mjs
COZY_MODEL_PREVIEW=1 node tools/build-cozy-preview.mjs
npm test
```

Serve the repository's `docs` folder and open `cozy-model-preview/`. The automated tests include measured shell alignment, unchanged neighboring geometry, vanity clearance, independent cabinet hinges and door sweeps. The model is for home-layout visualization, not construction surveying.

## Detail 9 · Game lobby and adding furniture

- The selected C lobby uses a unified cream frame, larger borderless tips and a responsive action dock.
- Add items combines scene-surface selection, the stock library, 27 CC0 Kenney models (see [catalog credits](catalog-LICENSE.md)), and photo import. The four-angle silhouette builder reconstructs an approximate exterior locally, not exact photogrammetry.
- Persistent view tabs and controls help, WASD and right-click crouch (sitting/lying uses furniture interactions in the current release), explicit group move lesson, material-safe piano recoloring and uniform cream sofa. The current preview uses the same existing browser storage keys.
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

## Detail 16 · Compact controls and identical practice layouts

- On touch layouts, room/item navigation and the existing right-hand controls stay in the top safe-area row; the persistent overview / plan / interior switch moves to its own bottom dock. Movement, stance, zoom and selection actions are separated from that dock. The desktop header stays unchanged.
- A contextual history/save/discard float appears near the latest accepted edit after release, is hidden during an active gesture, and finds a clear position around the controls and selected furniture. The inspector keeps its independent save/discard footer. During lessons the float only appears for Undo, Redo and Save to avoid introducing unrelated controls at earlier steps.
- Tutorial cards and scene handles avoid visible controls. The lesson starts with a deep copy of the current actual plan, including its adjusted rug, materials and furnishing positions; a missing essential practice target can be restored within the isolated copy. The real plan, draft and history are restored on exit.
- Regression tests cover safe rectangles at portrait, landscape and desktop sizes, current-layout cloning, and independent practice state. Browser touch emulation does not substitute for physical iPhone Safari hardware validation.
