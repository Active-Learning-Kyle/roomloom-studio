# Cozy Room — independent public fictional demonstration

This folder holds only original invented scene data, generic procedural models, independent Carnival Village scenery and continuous procedural virtual hamster skins and the independently authored interface. The referenced A2 brand image is the existing approved project identity. No private household GLB, walls, measured layout, photos, recording or user plan is used here.

Build with Node 20+:

```sh
npm ci
npm test
npm run build
```

The build writes the bundled app to `../docs/cozy-room-demo/app-detail26-r2.js`. The static HTML, stylesheet, A2 logo, manifest and service worker are in that sibling directory. Serve `../docs` using a local HTTP server and open `/cozy-room-demo/`.

The demo's browser storage is namespaced as `cozy.fictional-demo.v1.*`. It does not load private or previous-edition plans. Care is a non-realistic game simulation. Version 18.5.26 carries the updated public UI, sleep, wake and farewell animations. The demo streams the existing public original soundtrack by URL; no new audio file is in this folder.
