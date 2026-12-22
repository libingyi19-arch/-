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

## Status definitions
- Planned: design not yet implemented.
- Blockout: spatial/functional placeholder.
- Prototype: implemented but not production-approved.
- Art pass pending: exists, but does not yet meet the mandated quality gate.
- Accepted: all required evidence exists and review passes.

No asset is marked Accepted until evidence is linked here.

## Current implementation note (2026-12-22)
The art-foundation branch contains a multi-part workshop construction, a more engineered solar/drill machine family, a pulsing machine core and animated drill rotor. These are **prototype implementations**, not Accepted production assets. Four-angle inspection, visual capture, measured draw-call/triangle/frame-time profile, and in-device review remain open acceptance gates.
