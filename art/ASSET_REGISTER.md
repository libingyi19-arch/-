# Asset Register

| ID | Asset | Tier | State | Acceptance evidence |
|---|---|---:|---|---|
| ENV-GROUND-001 | Mossland terrain and ground kit | A | Blockout / art pass pending | Multi-angle screenshots, collision walk test, mobile profile |
| BLD-WORKSHOP-001 | Frontier workshop hero building | S | Prototype — review pending | 4+ angle review, collision/navigation, lighting and interaction test |
| MACH-SOLAR-001 | Solar production unit | A | Art pass prototype — review pending | Close-up views, idle/active animation, production state test |
| MACH-DRILL-001 | Automated drill | S/A | Art pass prototype — review pending | Multi-part mechanical animation, harvest/output feedback |
| RES-CRYSTAL-001 | Border crystal cluster | A | Prototype | Facet/material review, hit/break/pickup test |
| ENV-ROCK-001 | Rock family | B | Prototype | Silhouette variants, shared materials, LOD |
| ENV-TREE-001 | Frontier tree family | A | Prototype | Branch/canopy structure, multi-angle review, LOD |
| ENV-RUIN-001 | Ancient ruin set | B | Blockout | Structural consistency and collision review |
| PORTAL-ANCIENT-001 | Ancient gate | S | Prototype | Hero silhouette, layered activation animation and VFX |
| FP-ARM-001 | First-person forearm, glove and cuff | A | Procedural prototype | Multi-angle proportions, idle pose and tool grip review |
| TOOL-AXE-001 | First-person stone axe | A | Procedural prototype | Grip alignment, swing arc and impact contact review |
| TOOL-PICK-001 | First-person stone pick | A | Procedural prototype | Grip alignment, swing arc and impact contact review |
| VFX-HARVEST-001 | Material-specific impact debris and pickup motes | B | Procedural prototype | Wood/stone/crystal/ore differentiation, pooling and mobile frame-time |
| VFX-FRACTURE-001 | Tree fall and rock/crystal fracture | A | Procedural prototype | Break silhouette, fragment motion, multi-angle and performance review |
| VFX-HUD-001 | World-to-resource HUD reward flight | B | Procedural prototype | Screen-space tracking, UI scaling and motion accessibility |
| VFX-LEVELUP-001 | Workshop level-up energy burst and ring | B | Procedural prototype | Multi-angle visibility, contrast and reduced-motion review |

## Status definitions
- Planned: design not yet implemented.
- Blockout: spatial/functional placeholder.
- Prototype: implemented but not production-approved.
- Art pass pending: exists, but does not yet meet the mandated quality gate.
- Accepted: all required evidence exists and review passes.

No asset is marked Accepted until evidence is linked here.

## Current implementation note (2026-12-22)
The art-foundation branch contains a multi-part workshop construction, a more engineered solar/drill machine family, a pulsing machine core and animated drill rotor. These are **prototype implementations**, not Accepted production assets. Four-angle inspection, visual capture, measured draw-call/triangle/frame-time profile, and in-device review remain open acceptance gates.

## Action feedback assets (2026-12-22)
The action-feedback branch adds a procedural first-person arm/tool presentation, material-coded impact particles, tree fall and rock/crystal fracture motion, and world-to-HUD reward flight. These are prototype assets and effects; none are marked Accepted. Final authored rigs, tool models, fracture meshes, multi-angle captures, accessibility review and measured mobile performance remain required.
